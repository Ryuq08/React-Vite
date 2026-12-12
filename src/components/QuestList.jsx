import { useState } from 'react'
import { QUESTS, CATEGORIES, EXP_PER_QUEST } from '../lib/quests.js'

// done = รายการ id เควสที่ทำแล้ววันนี้, onToggle = เรียกตอนกดเช็ค/ยกเลิก
export default function QuestList({ done, onToggle }) {
  const [cat, setCat] = useState(CATEGORIES[0].id)
  const shown = CATEGORIES.find((c) => c.id === cat).quests.map((id) => QUESTS.find((q) => q.id === id))
  return (
    <section className="quests">
      <h2>
        เควสวันนี้ <span className="count">{done.length}/{QUESTS.length}</span>
        <small className="quest-exp">+{EXP_PER_QUEST} EXP ต่อเควส</small>
      </h2>
      <div className="quest-cats" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}>
            <span><img className="ui-icon" src={`/ui/${c.id}.png`} alt="" /> {c.label}</span>
            <small>{c.quests.filter((id) => done.includes(id)).length}/{c.quests.length}</small>
          </button>
        ))}
      </div>
      <ul className="quest-list">
        {shown.map((q) => {
          const isDone = done.includes(q.id)
          return (
            <li key={q.id} className={isDone ? 'quest done' : 'quest'}>
              <label title={`${q.skill.name}: ${q.skill.desc}`}>
                <input type="checkbox" checked={isDone} onChange={() => onToggle(q.id)} />
                <img className="quest-icon" src={`/quests/${q.id}.png`} alt="" />
                <span className="quest-text">{q.text}</span>
                <span className="skill"><strong>{q.skill.name}</strong> {q.skill.tag}</span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
