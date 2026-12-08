import { useEffect, useState } from 'react'
import Journal from './components/Journal.jsx'
import BossCard from './components/BossCard.jsx'
import QuestList from './components/QuestList.jsx'
import { loadEntries, saveEntries, loadPlayer, savePlayer } from './lib/storage.js'
import { todayProgress, levelFromExp, EXP_PER_QUEST, EXP_PER_LEVEL } from './lib/quests.js'

export default function App() {
  // ข้อมูลหลักเก็บที่ App เพราะหลาย component ใช้ร่วมกัน (บอส, เควส, บันทึก และขั้น 6 ต่อสู้)
  // ถ้าปิดหน้าไประหว่าง AI วิเคราะห์ ให้ขึ้นปุ่ม "ลองใหม่" แทนที่จะค้าง
  const [entries, setEntries] = useState(() =>
    loadEntries().map((e) => (e.analyzing ? { ...e, analyzing: false, error: 'ถูกขัดจังหวะ' } : e)),
  )
  const [player, setPlayer] = useState(loadPlayer)

  useEffect(() => saveEntries(entries), [entries])
  useEffect(() => savePlayer(player), [player])

  const quests = todayProgress(player.quests)
  const level = levelFromExp(player.exp)

  // กดเช็ค = +EXP, กดยกเลิก (กดผิด) = คืน EXP
  function toggleQuest(id) {
    setPlayer((p) => {
      const q = todayProgress(p.quests)
      const isDone = q.done.includes(id)
      return {
        exp: Math.max(0, p.exp + (isDone ? -EXP_PER_QUEST : EXP_PER_QUEST)),
        quests: { ...q, done: isDone ? q.done.filter((d) => d !== id) : [...q.done, id] },
      }
    })
  }

  return (
    <main className="app">
      <header className="app-header">
        <p className="tag">
          LV.{level} · EXP {player.exp % EXP_PER_LEVEL}/{EXP_PER_LEVEL}
        </p>
        <h1>MoodQuest</h1>
        <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
      </header>
      <BossCard entries={entries} />
      <QuestList done={quests.done} onToggle={toggleQuest} />
      <Journal entries={entries} setEntries={setEntries} />
    </main>
  )
}
