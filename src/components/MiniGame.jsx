import { useCallback, useEffect, useRef, useState } from 'react'
import {
  MISS, BREATH_MS, breathScore, GOOD_WORDS, BAD_WORDS, CATCH_MS, catchScore,
  MEMORY_ICONS, memoryLength, memoryScore, sample,
} from '../lib/minigames.js'
import { riddleLevel, riddleTime, riddleScore, pickRiddle } from '../lib/riddles.js'
import { loadSeenRiddles, saveSeenRiddles } from '../lib/storage.js'

// มินิเกมในกล่องกลางตอนใช้สกิลโจมตี: จบแล้วเรียก onDone(ตัวคูณดาเมจ) ครั้งเดียว
export default function MiniGame({ game, level, streak, onDone }) {
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone })
  // finish ไม่เปลี่ยนทุก render ตัวจับเวลาในเกมจะได้ไม่เริ่มนับใหม่
  const finish = useCallback((mult) => {
    if (doneRef.current) return
    doneRef.current = true
    onDoneRef.current(mult)
  }, [])
  if (game === 'breath') return <Breath finish={finish} />
  if (game === 'catch') return <Catch finish={finish} />
  if (game === 'riddle') return <Riddle finish={finish} lvl={riddleLevel(streak, level)} />
  return <Memory finish={finish} length={memoryLength(level)} />
}

// หายใจ: วงขยาย 4 วิ หด 4 วิ กดตอนใหญ่สุด (ไม่กดภายใน 1 รอบ = พลาด)
function Breath({ finish }) {
  const start = useRef(0)
  useEffect(() => {
    start.current = performance.now()
    const timer = setTimeout(() => finish(MISS), BREATH_MS * 2 + 500)
    return () => clearTimeout(timer)
  }, [finish])
  return (
    <div className="mg mg-breath">
      <p className="box-hint">* หายใจเข้า... ออก... กดตอนวงใหญ่สุด!</p>
      <div className="breath-circle" style={{ animationDuration: `${BREATH_MS * 2}ms` }} />
      <button className="mg-btn" onClick={() => finish(breathScore(performance.now() - start.current))}>กด!</button>
    </div>
  )
}

// จับความคิดดี: คำลอยอยู่ 3 วิ คลิกเฉพาะคำบวก
function Catch({ finish }) {
  const [words] = useState(() =>
    sample([...sample(GOOD_WORDS, 3).map((w) => ({ w, good: true })), ...sample(BAD_WORDS, 3).map((w) => ({ w, good: false }))], 6)
      // วางในช่อง 3x2 ไม่ให้คำทับกัน แล้วขยับสุ่มเล็กน้อย
      .map((x, i) => ({ ...x, left: 18 + (i % 3) * 32 + Math.random() * 6, top: 40 + Math.floor(i / 3) * 35 + Math.random() * 8 })),
  )
  const [caught, setCaught] = useState([])
  const caughtRef = useRef(0)
  useEffect(() => {
    const timer = setTimeout(() => finish(catchScore(caughtRef.current, 3, false)), CATCH_MS)
    return () => clearTimeout(timer)
  }, [finish])
  function click(i) {
    if (!words[i].good) return finish(catchScore(caughtRef.current, 3, true))
    if (caught.includes(i)) return
    caughtRef.current = caught.length + 1
    setCaught([...caught, i])
    if (caughtRef.current === 3) finish(catchScore(3, 3, false))
  }
  return (
    <div className="mg mg-catch">
      <p className="box-hint">* คลิกเฉพาะความคิดดี!</p>
      {words.map((x, i) => (
        <button
          key={x.w}
          className={caught.includes(i) ? 'word caught' : 'word'}
          style={{ left: `${x.left}%`, top: `${x.top}%` }}
          onClick={() => click(i)}
        >
          {x.w}
        </button>
      ))}
    </div>
  )
}

// จำลำดับ: ไอคอนกะพริบทีละตัว แล้วกดตามลำดับ (มีเวลา 8 วิ)
const FLASH_MS = 450
function Memory({ finish, length }) {
  const [seq] = useState(() => Array.from({ length }, () => MEMORY_ICONS[Math.floor(Math.random() * MEMORY_ICONS.length)]))
  const [tick, setTick] = useState(0) // คู่ = ไอคอนติด, คี่ = ช่วงว่าง (ให้ไอคอนซ้ำกันยังเห็นว่ากะพริบ 2 ครั้ง)
  const [pos, setPos] = useState(0)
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
    if (showing) return
    if (icon !== seq[pos]) return finish(memoryScore(pos, length))
    if (pos + 1 === length) return finish(memoryScore(length, length))
    setPos(pos + 1)
  }
  return (
    <div className="mg">
      <p className="box-hint">* {showing ? 'จำลำดับไว้...' : `กดตามลำดับ (${pos}/${length})`}</p>
      <div className="memory-row">
        {MEMORY_ICONS.map((icon) => (
          <button key={icon} className={lit === icon ? 'mem-btn lit' : 'mem-btn'} disabled={showing} onClick={() => click(icon)}>
            {icon}
          </button>
        ))}
      </div>
    </div>
  )
}

// ปัญหาเชาว์: เลือกตอบ 3 ข้อ ตอบถูกในครึ่งเวลาแรก = คริติคอล
function Riddle({ finish, lvl }) {
  const limit = riddleTime(lvl)
  const [r] = useState(() => {
    const picked = pickRiddle(lvl, loadSeenRiddles())
    saveSeenRiddles(picked.seen)
    return picked
  })
  const start = useRef(0)
  useEffect(() => {
    start.current = performance.now()
    const timer = setTimeout(() => finish(MISS), limit)
    return () => clearTimeout(timer)
  }, [finish, limit])
  return (
    <div className="mg">
      <p className="box-hint">* ปัญหาเชาว์ ระดับ {lvl} · {limit / 1000} วิ</p>
      <div className="riddle-timer" style={{ animationDuration: `${limit}ms` }} />
      <p className="riddle-q">{r.q}</p>
      <div className="riddle-choices">
        {r.choices.map((c) => (
          <button key={c} className="mg-btn" onClick={() => finish(riddleScore(c === r.answer, performance.now() - start.current, limit))}>
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
