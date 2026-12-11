import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CRIT, MISS, BREATH_MS, breathScore, GOOD_WORDS, BAD_WORDS, CATCH_MS, catchScore,
  MEMORY_ICONS, memoryLength, memoryScore, sample, BAR_MS, PUNCH_MIN, PUNCH_MAX, barPos, punchDamage,
} from '../lib/minigames.js'
import { riddleLevel, riddleTime, riddleScore, pickRiddle } from '../lib/riddles.js'
import { loadSeenRiddles, saveSeenRiddles } from '../lib/storage.js'

export const RESULT_MS = 1100 // โชว์ผลค้างไว้ก่อนตีบอส ให้เห็นว่าถูก/ผิด

const RESULT = {
  [CRIT]: { cls: 'crit', text: 'CRITICAL! ดาเมจ x1.5' },
  [MISS]: { cls: 'miss', text: 'พลาด... ดาเมจ x0.8' },
}

// มินิเกมในกล่องกลางตอนใช้สกิลโจมตี: จบแล้วโชว์ผลแป๊บนึง แล้วเรียก onDone(ตัวคูณดาเมจ) ครั้งเดียว
export default function MiniGame({ game, level, streak, onDone }) {
  const [result, setResult] = useState(null)
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone })
  // finish ไม่เปลี่ยนทุก render ตัวจับเวลาในเกมจะได้ไม่เริ่มนับใหม่
  const finish = useCallback((mult) => setResult((r) => r ?? mult), [])
  useEffect(() => {
    if (result === null) return
    const timer = setTimeout(() => onDoneRef.current(result), RESULT_MS)
    return () => clearTimeout(timer)
  }, [result])

  const props = { finish, locked: result !== null }
  const { cls, text } = game === 'bar' ? barResult(result) : RESULT[result] ?? { cls: 'normal', text: 'ดี! ดาเมจ x1' }
  return (
    <div className="mg-wrap">
      {game === 'bar' && <Bar {...props} />}
      {game === 'breath' && <Breath {...props} />}
      {game === 'catch' && <Catch {...props} />}
      {game === 'riddle' && <Riddle {...props} lvl={riddleLevel(streak, level)} />}
      {game === 'memory' && <Memory {...props} length={memoryLength(level)} />}
      {result !== null && <p className={`mg-result ${cls}`} role="status">{text}</p>}
    </div>
  )
}

// หลอดต่อย: ผลเป็นดาเมจ (5-25) ไม่ใช่ตัวคูณ
function barResult(dmg) {
  if (dmg >= PUNCH_MAX - 1) return { cls: 'crit', text: `ตรงเป๊ะ! ต่อย ${dmg}` }
  return { cls: dmg <= 8 ? 'miss' : 'normal', text: `ต่อย ${dmg}` }
}

// หลอดต่อย: เข็มวิ่งไปกลับ กดให้ตรงกลาง (ไม่กดภายใน 2 รอบ = ต่อยเบาสุด)
function Bar({ finish, locked }) {
  const [pos, setPos] = useState(0)
  const posRef = useRef(0)
  useEffect(() => {
    if (locked) return
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const ms = now - start
      if (ms >= BAR_MS * 4) return finish(PUNCH_MIN)
      posRef.current = barPos(ms)
      setPos(posRef.current)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [finish, locked])
  return (
    <div className="mg mg-bar">
      <p className="box-hint">* กดตอนเข็มอยู่ตรงกลาง!</p>
      <div className="bar-track">
        <div className="bar-sweet" />
        <div className="bar-needle" style={{ left: `${pos * 100}%` }} />
      </div>
      <button className="mg-btn" disabled={locked} onClick={() => finish(punchDamage(posRef.current))}>ต่อย!</button>
    </div>
  )
}

// หายใจ: วงขยาย 4 วิ หด 4 วิ กดตอนใหญ่สุด (ไม่กดภายใน 1 รอบ = พลาด)
function Breath({ finish, locked }) {
  const start = useRef(0)
  useEffect(() => {
    start.current = performance.now()
    const timer = setTimeout(() => finish(MISS), BREATH_MS * 2 + 500)
    return () => clearTimeout(timer)
  }, [finish])
  return (
    <div className="mg mg-breath">
      <p className="box-hint">* หายใจเข้า... ออก... กดตอนวงใหญ่สุด!</p>
      <div className={locked ? 'breath-circle stopped' : 'breath-circle'} style={{ animationDuration: `${BREATH_MS * 2}ms` }} />
      <button className="mg-btn" disabled={locked} onClick={() => finish(breathScore(performance.now() - start.current))}>กด!</button>
    </div>
  )
}

// จับความคิดดี: คำลอยอยู่ 3 วิ คลิกเฉพาะคำบวก
function Catch({ finish, locked }) {
  const [words] = useState(() =>
    sample([...sample(GOOD_WORDS, 3).map((w) => ({ w, good: true })), ...sample(BAD_WORDS, 3).map((w) => ({ w, good: false }))], 6)
      // วางในช่อง 2x3 ไม่ให้คำทับกัน (จอมือถือแคบ) แล้วขยับสุ่มเล็กน้อย
      .map((x, i) => ({ ...x, left: 27 + (i % 2) * 46 + Math.random() * 4, top: 30 + Math.floor(i / 2) * 27 + Math.random() * 4 })),
  )
  const [caught, setCaught] = useState([])
  const [wrong, setWrong] = useState(null) // คำลบที่กดพลาด
  const caughtRef = useRef(0)
  useEffect(() => {
    const timer = setTimeout(() => finish(catchScore(caughtRef.current, 3, false)), CATCH_MS)
    return () => clearTimeout(timer)
  }, [finish])
  function click(i) {
    if (locked || caught.includes(i)) return
    if (!words[i].good) {
      setWrong(i)
      return finish(catchScore(caughtRef.current, 3, true))
    }
    caughtRef.current = caught.length + 1
    setCaught([...caught, i])
    if (caughtRef.current === 3) finish(catchScore(3, 3, false))
  }
  return (
    <div className="mg mg-catch">
      <p className="box-hint">* คลิกเฉพาะความคิดดี! ({caught.length}/3)</p>
      {words.map((x, i) => (
        <button
          key={x.w}
          className={caught.includes(i) ? 'word good' : wrong === i ? 'word bad' : 'word'}
          style={{ left: `${x.left}%`, top: `${x.top}%` }}
          onClick={() => click(i)}
        >
          {caught.includes(i) && '✓ '}{wrong === i && '✗ '}{x.w}
        </button>
      ))}
    </div>
  )
}

// จำลำดับ: ไอคอนกะพริบทีละตัว แล้วกดตามลำดับ (มีเวลา 8 วิ)
const FLASH_MS = 450
function Memory({ finish, locked, length }) {
  const [seq] = useState(() => Array.from({ length }, () => MEMORY_ICONS[Math.floor(Math.random() * MEMORY_ICONS.length)]))
  const [tick, setTick] = useState(0) // คู่ = ไอคอนติด, คี่ = ช่วงว่าง (ให้ไอคอนซ้ำกันยังเห็นว่ากะพริบ 2 ครั้ง)
  const [pos, setPos] = useState(0)
  const [flash, setFlash] = useState(null) // { icon, ok, n } ปุ่มที่เพิ่งกด ให้กะพริบเขียว/แดง
  const showing = tick < length * 2
  const lit = showing && tick % 2 === 0 ? seq[tick / 2] : null

  useEffect(() => {
    if (!showing) return
    const timer = setTimeout(() => setTick((t) => t + 1), FLASH_MS)
    return () => clearTimeout(timer)
  }, [tick, showing])
  useEffect(() => {
    if (showing) return
    const timer = setTimeout(() => finish(memoryScore(pos, length)), 8000)
    return () => clearTimeout(timer)
  }, [showing, pos, finish, length])

  function click(icon) {
    if (showing || locked) return
    const ok = icon === seq[pos]
    setFlash({ icon, ok, n: pos })
    if (!ok) return finish(memoryScore(pos, length))
    setPos(pos + 1)
    if (pos + 1 === length) finish(memoryScore(length, length))
  }
  const cls = (icon) => (lit === icon ? 'mem-btn lit' : flash?.icon === icon ? `mem-btn ${flash.ok ? 'good' : 'bad'}` : 'mem-btn')
  return (
    <div className="mg">
      <p className="box-hint">* {showing ? 'จำลำดับไว้...' : 'กดตามลำดับ'}</p>
      <div className="mem-dots" aria-label={`ถูก ${pos} จาก ${length}`}>
        {seq.map((_, i) => <span key={i} className={i < pos ? 'good' : flash && !flash.ok && i === flash.n ? 'bad' : ''} />)}
      </div>
      <div className="memory-row">
        {MEMORY_ICONS.map((icon) => (
          <button key={`${icon}-${flash?.n ?? ''}`} className={cls(icon)} disabled={showing} onClick={() => click(icon)}>
            {icon}
          </button>
        ))}
      </div>
    </div>
  )
}

// ปัญหาเชาว์: เลือกตอบ 3 ข้อ ตอบถูกในครึ่งเวลาแรก = คริติคอล
function Riddle({ finish, locked, lvl }) {
  const limit = riddleTime(lvl)
  const [r] = useState(() => {
    const picked = pickRiddle(lvl, loadSeenRiddles())
    saveSeenRiddles(picked.seen)
    return picked
  })
  const start = useRef(0)
  const [picked, setPicked] = useState(null)
  useEffect(() => {
    start.current = performance.now()
    const timer = setTimeout(() => finish(MISS), limit)
    return () => clearTimeout(timer)
  }, [finish, limit])
  return (
    <div className="mg">
      <p className="box-hint">* ปัญหาเชาว์ ระดับ {lvl} · {limit / 1000} วิ</p>
      <div className={locked ? 'riddle-timer stopped' : 'riddle-timer'} style={{ animationDuration: `${limit}ms` }} />
      <p className="riddle-q">{r.q}</p>
      <div className="riddle-choices">
        {r.choices.map((c) => (
          <button
            key={c}
            // ตอบแล้ว: ข้อถูกเป็นสีเขียวเสมอ ข้อที่เลือกผิดเป็นสีแดง
            className={locked && c === r.answer ? 'mg-btn good' : picked === c ? 'mg-btn bad' : 'mg-btn'}
            disabled={locked}
            onClick={() => {
              setPicked(c)
              finish(riddleScore(c === r.answer, performance.now() - start.current, limit))
            }}
          >
            {locked && c === r.answer && '✓ '}{picked === c && c !== r.answer && '✗ '}{c}
          </button>
        ))}
      </div>
    </div>
  )
}
