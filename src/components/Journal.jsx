import { useEffect, useState } from 'react'
import { loadEntries, saveEntries } from '../lib/storage.js'

const MAX = 500

export default function Journal() {
  // useState(loadEntries) = โหลดจาก localStorage แค่ครั้งแรกที่เปิดหน้า
  const [entries, setEntries] = useState(loadEntries)
  const [text, setText] = useState('')

  // ทุกครั้งที่ entries เปลี่ยน ให้บันทึกลง localStorage
  useEffect(() => saveEntries(entries), [entries])

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    const entry = { id: crypto.randomUUID(), text: trimmed, createdAt: new Date().toISOString() }
    setEntries([entry, ...entries]) // ใหม่สุดอยู่บน
    setText('')
  }

  function handleDelete(id) {
    setEntries(entries.filter((entry) => entry.id !== id))
  }

  return (
    <section className="journal">
      <form className="journal-form" onSubmit={handleSubmit}>
        <label htmlFor="mood-text">วันนี้รู้สึกยังไงบ้าง?</label>
        <textarea
          id="mood-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX}
          rows={4}
          placeholder="เล่าสั้น ๆ ก็ได้ เช่น การบ้านเยอะ เครียดนิดหน่อย แต่ได้เล่นเกมกับเพื่อน"
        />
        <div className="journal-actions">
          <span className="counter">{text.length}/{MAX}</span>
          <button type="submit" disabled={!text.trim()}>บันทึก</button>
        </div>
      </form>

      <h2>บันทึกที่ผ่านมา <span className="count">{entries.length}</span></h2>
      {entries.length === 0 ? (
        <p className="empty">ยังไม่มีบันทึก เริ่มเขียนอันแรกได้เลย</p>
      ) : (
        <ul className="entries">
          {entries.map((entry) => (
            <li key={entry.id} className="entry">
              <time dateTime={entry.createdAt}>
                {new Date(entry.createdAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
              <p>{entry.text}</p>
              <button className="delete" onClick={() => handleDelete(entry.id)} aria-label="ลบบันทึกนี้">
                ลบ
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
