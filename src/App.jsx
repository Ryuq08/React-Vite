import { useEffect, useState } from 'react'
import Journal from './components/Journal.jsx'
import BossCard from './components/BossCard.jsx'
import QuestList from './components/QuestList.jsx'
import Battle from './components/Battle.jsx'
import { sfx, playMusic, getVolume, setVolume } from './lib/sound.js'
import Stats from './components/Stats.jsx'
import Leaderboard from './components/Leaderboard.jsx'
import Icon from './components/Icon.jsx'
import HeroSprite from './components/HeroSprite.jsx'
import Onboarding from './components/Onboarding.jsx'
import Tutorial from './components/Tutorial.jsx'
import PixelFx from './components/PixelFx.jsx'
import { loadEntries, saveEntries, loadPlayer, savePlayer, THEMES, loadTheme, saveTheme } from './lib/storage.js'
import { getTodayBoss, customBoss } from './lib/bosses.js'
import AdminPanel from './components/AdminPanel.jsx'
import { isHero, heroClassName, NAME_MAX } from './lib/heroes.js'
import {
  todayProgress, levelFromExp, titleForLevel,
  EXP_PER_QUEST, EXP_PER_WIN, EXP_PER_ELITE_WIN, EXP_PER_LEVEL, MAX_LEVEL,
} from './lib/quests.js'

const TABS = [
  { id: 'today', icon: 'sword', label: 'วันนี้' },
  { id: 'journal', icon: 'book', label: 'บันทึก' },
  { id: 'stats', icon: 'chart', label: 'สถิติ' },
  { id: 'rank', icon: 'trophy', label: 'อันดับ' },
  { id: 'profile', icon: 'user', label: 'โปรไฟล์' },
]

// เอฟเฟกต์ฉลองกลางจอ (ขนาดผืนและจุดกำเนิดตามไฟล์ของ pixelfx)
const CELEBRATE = {
  levelUp: { name: 'levelUp', width: 176, height: 138, x: 88, y: 114 },
  quest: { name: 'quest', width: 204, height: 92, x: 102, y: 46 },
}

const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()

// การต่อสู้ของวันนี้: won = ปราบบอสแล้ว (รีเซ็ตทุกวัน) สกิลที่ใช้นับแค่ในรอบสู้ แพ้แล้วได้คืน
function todayBattle(saved, now = new Date()) {
  const date = now.toDateString()
  return saved?.date === date ? saved : { date, won: false }
}

// ประวัติรายวันไว้ทำสถิติ + แต้มอันดับ: history[วันที่] = { quests, won, elite }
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
  const [guide, setGuide] = useState(false) // เปิดสไลด์วิธีเล่นจากโปรไฟล์
  const [fighting, setFighting] = useState(false)
  const [volume, setVolumeState] = useState(getVolume)
  const [soundOpen, setSoundOpen] = useState(false)
  const [tab, setTab] = useState('today')
  const [theme, setTheme] = useState(loadTheme)
  const [celebrate, setCelebrate] = useState(null)

  useEffect(() => saveEntries(entries), [entries])
  useEffect(() => savePlayer(player), [player])
  useEffect(() => playMusic(fighting ? 'battle' : 'lobby'), [fighting])
  useEffect(() => onSync?.({ entries, player }), [entries, player, onSync])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  const quests = todayProgress(player.quests)
  const battle = todayBattle(player.battle)
  const level = levelFromExp(player.exp)
  const isAdmin = import.meta.env.DEV || user?.app_metadata?.role === 'admin'
  const boss = (isAdmin && player.adminBoss && customBoss(player.adminBoss, level)) || getTodayBoss(entries, level)

  // ได้ EXP แล้วเลเวลขึ้น = ฉลองเลเวลอัพ (สำคัญกว่าเควสสำเร็จ)
  function celebrateGain(gain, fallback) {
    const kind = levelFromExp(player.exp + gain) > level ? 'levelUp' : fallback
    if (kind) setCelebrate({ key: Date.now(), fx: CELEBRATE[kind] })
    if (kind === 'levelUp' || kind === 'quest') sfx(kind)
  }

  // กดเช็ค = +EXP, กดยกเลิก (กดผิด) = คืน EXP
  function toggleQuest(id) {
    if (!quests.done.includes(id)) celebrateGain(EXP_PER_QUEST, 'quest')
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

  function winBattle() {
    const gain = boss.elite ? EXP_PER_ELITE_WIN : EXP_PER_WIN
    celebrateGain(gain, null)
    setPlayer((p) =>
      withHistory({ ...p, exp: p.exp + gain, battle: { ...todayBattle(p.battle), won: true } }, { won: true, elite: !!boss.elite }),
    )
  }

  // ปุ่มทดสอบ: เห็นตอน npm run dev หรือบัญชีที่ตั้ง role = admin ใน Supabase (ดู supabase/admin.sql)
  // ล้างเควส/บอสวันนี้ของบัญชีตัวเอง และคืน EXP ที่ได้วันนี้
  function resetToday() {
    setFighting(false)
    setPlayer((p) => {
      const today = new Date().toDateString()
      const gained = todayProgress(p.quests).done.length * EXP_PER_QUEST + (todayBattle(p.battle).won ? (boss?.elite ? EXP_PER_ELITE_WIN : EXP_PER_WIN) : 0)
      const history = { ...p.history }
      delete history[today]
      return { ...p, exp: Math.max(0, p.exp - gained), quests: null, battle: null, history }
    })
  }

  const expNow = level === MAX_LEVEL ? EXP_PER_LEVEL : player.exp % EXP_PER_LEVEL
  // ชื่อเก็บใน player (ตั้งตอนสร้างตัวละคร) บัญชีเก่าที่ตั้งชื่อตอนสมัครยังใช้ชื่อเดิมได้
  const oldName = user?.user_metadata?.name ?? ''
  const name = player.name?.trim() || oldName || user?.email || 'ผู้กล้า'
  const wroteToday = entries.filter((e) => isToday(e.createdAt)).length

  // ยังไม่มีฮีโร่ (เข้าครั้งแรก หรือเซฟเก่าที่ใช้ตัวละครแบบแต่งเอง) = เลือกฮีโร่ก่อน EXP/เควสเดิมยังอยู่
  if (!isHero(player.hero)) {
    return (
      <Onboarding
        defaultName={player.name?.trim() || oldName}
        onDone={({ name, hero }) => setPlayer(({ avatar: _old, ...p }) => ({ ...p, name, hero, askTutorial: true }))}
      />
    )
  }

  return (
    <main className="app">
      {(player.askTutorial || guide) && (
        <Tutorial ask={!!player.askTutorial} onClose={() => { setGuide(false); setPlayer(({ askTutorial: _a, ...p }) => p) }} />
      )}
      <header className="app-header">
        <button className="header-avatar" onClick={() => setTab('profile')} aria-label="โปรไฟล์">
          <HeroSprite hero={player.hero} className="hero hero-head" />
        </button>
        <div className="header-info">
          <p className="tag">
            {name} · LV.{level} · {titleForLevel(level)} · {level === MAX_LEVEL ? 'MAX' : `EXP ${expNow}/${EXP_PER_LEVEL}`}
          </p>
          <div
            className="exp-bar"
            role="progressbar"
            aria-label="EXP"
            aria-valuemin={0}
            aria-valuemax={EXP_PER_LEVEL}
            aria-valuenow={expNow}
          >
            <div style={{ width: `${(expNow / EXP_PER_LEVEL) * 100}%` }} />
          </div>
        </div>
        <div className="sound">
          <button className="sound-toggle" aria-label="ระดับเสียง" aria-expanded={soundOpen} onClick={() => setSoundOpen(!soundOpen)}>
            {volume === 0 ? '🔇' : '🔊'}
          </button>
          {soundOpen && (
            <label className="sound-panel">
              <span>เสียง {Math.round(volume * 100)}%</span>
              <input type="range" min="0" max="100" value={Math.round(volume * 100)}
                onChange={(e) => { const v = Number(e.target.value) / 100; setVolume(v); setVolumeState(v) }} />
            </label>
          )}
        </div>
      </header>

      {tab === 'today' && (
        <>
          {fighting && boss && !boss.rest ? (
            <Battle
              boss={boss}
              hero={player.hero}
              name={name}
              level={level}
              done={quests.done}
              onWin={winBattle}
              onClose={() => setFighting(false)}
            />
          ) : (
            <BossCard boss={boss} defeated={battle.won} onFight={() => setFighting(true)} />
          )}
          <button className="journal-shortcut" onClick={() => setTab('journal')}>
            <strong>วันนี้รู้สึกยังไง?</strong>
            <span>{wroteToday ? `เขียนแล้ว ${wroteToday} บันทึก · แตะเพื่อเขียนเพิ่ม` : 'แตะเพื่อเขียนบันทึก'}</span>
          </button>
          <QuestList done={quests.done} onToggle={toggleQuest} />
        </>
      )}
      {tab === 'journal' && <Journal entries={entries} setEntries={setEntries} />}
      {tab === 'stats' && <Stats entries={entries} history={player.history} />}
      {tab === 'rank' && <Leaderboard cloud={!!user} hidden={!!player.hideRank} />}
      {tab === 'profile' && (
        <section className="profile">
          <div className="creator">
            <div className="creator-stage">
              <HeroSprite hero={player.hero} className="hero hero-big" />
              <strong>{heroClassName(player.hero)}</strong>
            </div>
            <label className="creator-name">
              ชื่อผู้กล้า
              <input
                value={player.name ?? oldName}
                onChange={(e) => setPlayer((p) => ({ ...p, name: e.target.value }))}
                maxLength={NAME_MAX}
                autoComplete="nickname"
              />
            </label>
          </div>
          <h2>{name}</h2>
          {user && <p className="sub">{user.email}</p>}
          <p className="tag">LV.{level} · {titleForLevel(level)} · EXP รวม {player.exp}</p>
          {user && (
            <p className={`sync ${syncStatus}`} role="status">
              {{ saving: 'กำลังบันทึก...', saved: 'บันทึกขึ้นคลาวด์แล้ว', error: 'บันทึกไม่สำเร็จ' }[syncStatus]}
            </p>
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
          {user && (
            <label className="hide-rank">
              <input type="checkbox" checked={!!player.hideRank} onChange={(e) => setPlayer((p) => ({ ...p, hideRank: e.target.checked }))} />
              ซ่อนชื่อจากตารางอันดับ
            </label>
          )}
          <button className="guide-btn" onClick={() => setGuide(true)}>วิธีเล่น</button>
          {user && <button className="signout" onClick={onSignOut}>ออกจากระบบ</button>}
          {isAdmin && <AdminPanel player={player} setPlayer={setPlayer} level={level} onResetToday={resetToday} />}
        </section>
      )}

      {celebrate && (
        <div className={`fx-toast ${celebrate.fx.name}`}>
          <PixelFx key={celebrate.key} {...celebrate.fx} onDone={() => setCelebrate(null)} />
          {/* ฮีโร่ของผู้เล่นยืนกลางลำแสง แทนหุ่นโปร่งใสของ pixelfx */}
          {celebrate.fx.name === 'levelUp' && <HeroSprite hero={player.hero} className="hero levelup-hero" />}
        </div>
      )}

      <nav className="bottom-nav" aria-label="เมนู">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'active' : ''}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} />
            {t.label}
          </button>
        ))}
      </nav>
    </main>
  )
}
