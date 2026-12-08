import { QUESTS, EXP_PER_QUEST } from '../lib/quests.js'

// done = รายการ id เควสที่ทำแล้ววันนี้, used = สกิลที่ใช้สู้ไปแล้ว, onToggle = เรียกตอนกดเช็ค/ยกเลิก
export default function QuestList({ done, used = [], onToggle }) {
  return (
    <section className="quests">
      <h2>
        เควสวันนี้ <span className="count">{done.length}/{QUESTS.length}</span>
      </h2>
      <ul className="quest-list">
        {QUESTS.map((q) => {
          const isDone = done.includes(q.id)
          return (
            <li key={q.id} className={isDone ? 'quest done' : 'quest'}>
              <label>
                <input type="checkbox" checked={isDone} onChange={() => onToggle(q.id)} />
                <span className="quest-icon" aria-hidden="true">{q.icon}</span>
                <span className="quest-text">{q.text}</span>
                <span className="quest-exp">+{EXP_PER_QUEST} EXP</span>
              </label>
              <p className="skill">
                <strong>{q.skill.name}</strong> · {q.skill.desc}
                {used.includes(q.id) && <em className="used"> · ใช้แล้ววันนี้</em>}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
