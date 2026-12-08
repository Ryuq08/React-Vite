import { useEffect, useState } from 'react'
import { loadEntries, saveEntries } from '../lib/storage.js'
import { analyzeMood } from '../lib/gemini.js'
import BossCard from './BossCard.jsx'

const MAX = 500

export default function Journal() {
  // โหลดจาก localStorage แค่ครั้งแรกที่เปิดหน้า
  // ถ้าปิดหน้าไประหว่าง AI วิเคราะห์ ให้ขึ้นปุ่ม "ลองใหม่" แทนที่จะค้าง
  const [entries, setEntries] = useState(() =>
    loadEntries().map((e) => (e.analyzing ? { ...e, analyzing: false, error: 'ถูกขัดจังหวะ' } : e)),
  )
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
    analyze(entry)
  }

  // แก้ข้อมูลของ entry เดียว (ใช้ prev เพราะตอน AI ตอบกลับ entries อาจเปลี่ยนไปแล้ว)
  function updateEntry(id, changes) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...changes } : e)))
  }

  // ส่งไปให้ Gemini วิเคราะห์ บันทึกถูกเก็บไปแล้ว ถึง AI พังข้อความก็ไม่หาย
  async function analyze(entry) {
    updateEntry(entry.id, { analyzing: true, error: null })
    try {
      const mood = await analyzeMood(entry.text)
      updateEntry(entry.id, { mood, analyzing: false })
    } catch (err) {
      updateEntry(entry.id, { analyzing: false, error: err.message })
    }
  }

  function handleDelete(id) {
    setEntries(entries.filter((entry) => entry.id !== id))
  }

  return (
    <section className="journal">
      <BossCard entries={entries} />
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
              {entry.analyzing && <p className="mood-status">AI กำลังวิเคราะห์...</p>}
              {entry.mood && (
                <div className="mood">
                  <span className="mood-emotion">{entry.mood.emotion}</span>
                  <div className="stress" title={`ความเครียด ${entry.mood.stress}/100`}>
                    <div className="stress-fill" style={{ width: `${entry.mood.stress}%` }} />
                  </div>
                  <span className="stress-num">{entry.mood.stress}</span>
                  <p className="mood-summary">{entry.mood.summary}</p>
                </div>
              )}
              {entry.error && (
                <p className="mood-status error">
                  วิเคราะห์ไม่สำเร็จ: {entry.error}{' '}
                  <button className="retry" onClick={() => analyze(entry)}>ลองใหม่</button>
                </p>
              )}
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
