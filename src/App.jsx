import { useEffect, useState } from 'react'
import Journal from './components/Journal.jsx'
import BossCard from './components/BossCard.jsx'
import QuestList from './components/QuestList.jsx'
import Battle from './components/Battle.jsx'
import Stats from './components/Stats.jsx'
import { loadEntries, saveEntries, loadPlayer, savePlayer, THEMES, loadTheme, saveTheme } from './lib/storage.js'
import { getTodayBoss } from './lib/bosses.js'
import {
  todayProgress, levelFromExp, titleForLevel,
  EXP_PER_QUEST, EXP_PER_WIN, EXP_PER_LEVEL, MAX_LEVEL,
} from './lib/quests.js'

// การต่อสู้ของวันนี้: used = สกิลที่ใช้ไปแล้ว, won = ปราบบอสแล้ว (รีเซ็ตทุกวัน)
function todayBattle(saved, now = new Date()) {
  const date = now.toDateString()
  return saved?.date === date ? saved : { date, used: [], won: false }
}

// ประวัติรายวันไว้ทำสถิติ: history[วันที่] = { quests, won }
function withHistory(p, changes) {
  const key = new Date().toDateString()
  return { ...p, history: { ...p.history, [key]: { quests: 0, won: false, ...p.history?.[key], ...changes } } }
}

// user/onSync/onSignOut/syncStatus มาจาก Root ตอนล็อกอิน (ไม่ได้ตั้ง Supabase = ไม่มี)
export default function App({ user, onSync, onSignOut, syncStatus }) {
  // ข้อมูลหลักเก็บที่ App เพราะหลาย component ใช้ร่วมกัน (บอส, เควส, บันทึก และขั้น 6 ต่อสู้)
  // ถ้าปิดหน้าไประหว่าง AI วิเคราะห์ ให้ขึ้นปุ่ม "ลองใหม่" แทนที่จะค้าง
  const [entries, setEntries] = useState(() =>
    loadEntries().map((e) => (e.analyzing ? { ...e, analyzing: false, error: 'ถูกขัดจังหวะ' } : e)),
  )
  const [player, setPlayer] = useState(loadPlayer)
  const [fighting, setFighting] = useState(false)
  const [tab, setTab] = useState('today')
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => saveEntries(entries), [entries])
  useEffect(() => savePlayer(player), [player])
  useEffect(() => onSync?.({ entries, player }), [entries, player, onSync])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  const quests = todayProgress(player.quests)
  const battle = todayBattle(player.battle)
  const level = levelFromExp(player.exp)
  const boss = getTodayBoss(entries, level)

  // กดเช็ค = +EXP, กดยกเลิก (กดผิด) = คืน EXP
  function toggleQuest(id) {
    setPlayer((p) => {
      const q = todayProgress(p.quests)
      const isDone = q.done.includes(id)
      const done = isDone ? q.done.filter((d) => d !== id) : [...q.done, id]
      return withHistory(
        { ...p, exp: Math.max(0, p.exp + (isDone ? -EXP_PER_QUEST : EXP_PER_QUEST)), quests: { ...q, done } },
        { quests: done.length },
      )
    })
  }

  function markSkillUsed(id) {
    setPlayer((p) => {
      const b = todayBattle(p.battle)
      return { ...p, battle: { ...b, used: [...b.used, id] } }
    })
  }

  function winBattle() {
    setPlayer((p) =>
      withHistory({ ...p, exp: p.exp + EXP_PER_WIN, battle: { ...todayBattle(p.battle), won: true } }, { won: true }),
    )
  }

  // ปุ่มทดสอบ (เฉพาะ npm run dev): ล้างเควส/บอสวันนี้ และคืน EXP ที่ได้วันนี้
  function resetToday() {
    setFighting(false)
    setPlayer((p) => {
      const today = new Date().toDateString()
      const gained = todayProgress(p.quests).done.length * EXP_PER_QUEST + (todayBattle(p.battle).won ? EXP_PER_WIN : 0)
      const history = { ...p.history }
      delete history[today]
      return { ...p, exp: Math.max(0, p.exp - gained), quests: null, battle: null, history }
    })
  }

  return (
    <main className="app">
      <header className="app-header">
        <p className="tag">
          LV.{level} · {titleForLevel(level)} ·{' '}
          {level === MAX_LEVEL ? 'MAX' : `EXP ${player.exp % EXP_PER_LEVEL}/${EXP_PER_LEVEL}`}
        </p>
        <div
          className="exp-bar"
          role="progressbar"
          aria-label="EXP"
          aria-valuemin={0}
          aria-valuemax={EXP_PER_LEVEL}
          aria-valuenow={level === MAX_LEVEL ? EXP_PER_LEVEL : player.exp % EXP_PER_LEVEL}
        >
          <div style={{ width: `${level === MAX_LEVEL ? 100 : ((player.exp % EXP_PER_LEVEL) / EXP_PER_LEVEL) * 100}%` }} />
        </div>
        <h1>MoodQuest</h1>
        <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
        {user && (
          <div className="account">
            <span>{user.user_metadata?.name || user.email}</span>
            <span className={`sync ${syncStatus}`} role="status">
              {{ saving: 'กำลังบันทึก...', saved: 'บันทึกแล้ว', error: 'บันทึกไม่สำเร็จ' }[syncStatus]}
            </span>
            <button className="signout" onClick={onSignOut}>ออกจากระบบ</button>
          </div>
        )}
        <div className="theme-picker" role="group" aria-label="ธีมสี">
          <span>ธีม</span>
          {THEMES.map((t) => (
            <button
              key={t.id}
              className="theme-dot"
              style={{ '--swatch': t.swatch }}
              aria-label={t.name}
              aria-pressed={theme === t.id}
              title={t.name}
              onClick={() => setTheme(t.id)}
            />
          ))}
        </div>
        {import.meta.env.DEV && (
          <button className="dev-reset" onClick={resetToday}>🛠 รีเซ็ตวันนี้ (dev)</button>
        )}
      </header>
      <nav className="tabs" aria-label="เมนู">
        <button className={tab === 'today' ? 'active' : ''} onClick={() => setTab('today')}>วันนี้</button>
        <button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}>สถิติ</button>
      </nav>
      {tab === 'stats' ? (
        <Stats entries={entries} history={player.history} />
      ) : fighting && boss && !boss.rest ? (
        <Battle
          boss={boss}
          level={level}
          done={quests.done}
          used={battle.used}
          onUse={markSkillUsed}
          onWin={winBattle}
          onClose={() => setFighting(false)}
        />
      ) : (
        <BossCard boss={boss} defeated={battle.won} onFight={() => setFighting(true)} />
      )}
      {tab === 'today' && (
        <>
          <QuestList done={quests.done} used={battle.used} onToggle={toggleQuest} />
          <Journal entries={entries} setEntries={setEntries} />
        </>
      )}
    </main>
  )
}
