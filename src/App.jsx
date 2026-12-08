import { useEffect, useState } from 'react'
import Journal from './components/Journal.jsx'
import BossCard from './components/BossCard.jsx'
import QuestList from './components/QuestList.jsx'
import Battle from './components/Battle.jsx'
import { loadEntries, saveEntries, loadPlayer, savePlayer } from './lib/storage.js'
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

export default function App() {
  // ข้อมูลหลักเก็บที่ App เพราะหลาย component ใช้ร่วมกัน (บอส, เควส, บันทึก และขั้น 6 ต่อสู้)
  // ถ้าปิดหน้าไประหว่าง AI วิเคราะห์ ให้ขึ้นปุ่ม "ลองใหม่" แทนที่จะค้าง
  const [entries, setEntries] = useState(() =>
    loadEntries().map((e) => (e.analyzing ? { ...e, analyzing: false, error: 'ถูกขัดจังหวะ' } : e)),
  )
  const [player, setPlayer] = useState(loadPlayer)
  const [fighting, setFighting] = useState(false)

  useEffect(() => saveEntries(entries), [entries])
  useEffect(() => savePlayer(player), [player])

  const quests = todayProgress(player.quests)
  const battle = todayBattle(player.battle)
  const level = levelFromExp(player.exp)
  const boss = getTodayBoss(entries, level)

  // กดเช็ค = +EXP, กดยกเลิก (กดผิด) = คืน EXP
  function toggleQuest(id) {
    setPlayer((p) => {
      const q = todayProgress(p.quests)
      const isDone = q.done.includes(id)
      return {
        ...p,
        exp: Math.max(0, p.exp + (isDone ? -EXP_PER_QUEST : EXP_PER_QUEST)),
        quests: { ...q, done: isDone ? q.done.filter((d) => d !== id) : [...q.done, id] },
      }
    })
  }

  function markSkillUsed(id) {
    setPlayer((p) => {
      const b = todayBattle(p.battle)
      return { ...p, battle: { ...b, used: [...b.used, id] } }
    })
  }

  function winBattle() {
    setPlayer((p) => ({ ...p, exp: p.exp + EXP_PER_WIN, battle: { ...todayBattle(p.battle), won: true } }))
  }

  return (
    <main className="app">
      <header className="app-header">
        <p className="tag">
          LV.{level} · {titleForLevel(level)} ·{' '}
          {level === MAX_LEVEL ? 'MAX' : `EXP ${player.exp % EXP_PER_LEVEL}/${EXP_PER_LEVEL}`}
        </p>
        <h1>MoodQuest</h1>
        <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
      </header>
      {fighting && boss && !boss.rest ? (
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
      <QuestList done={quests.done} used={battle.used} onToggle={toggleQuest} />
      <Journal entries={entries} setEntries={setEntries} />
    </main>
  )
}
