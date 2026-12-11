import { useEffect, useRef, useState } from 'react'
import BossSprite from './BossSprite.jsx'
import { QUESTS } from '../lib/quests.js'
import { PUNCH, startBattle, playerTurn } from '../lib/battle.js'
import { pickGame } from '../lib/minigames.js'
import MiniGame from './MiniGame.jsx'
import PixelFx from './PixelFx.jsx'

const SCAN_MS = 1500 // วงกลม SCAN อยู่นานเท่านี้ ถ้าไม่คลิกถือว่าพลาด

// เอฟเฟกต์ของแต่ละสกิล: ชื่อใน PixelFx + จุดกำเนิดบนผืน 160x120 (บอสอยู่กลางผืน)
const FX = {
  punch: { name: 'hit', x: 72, y: 66 },
  attack: { name: 'slash', x: 52, y: 96 },
  weaken: { name: 'claw', x: 56, y: 96 },
  heal: { name: 'heal', x: 80, y: 112 },
  shield: { name: 'shield', x: 80, y: 104 },
  buff: { name: 'charge', x: 80, y: 100 },
  win: { name: 'firework', x: 80, y: 116 },
}

// หน้าต่อสู้สไตล์ retro: done = เควสที่ทำวันนี้, used = สกิลที่ใช้ไปแล้ววันนี้
// onUse = บันทึกว่าใช้สกิลไปแล้ว (แพ้แล้วสู้ใหม่ สกิลนั้นก็หายไป)
export default function Battle({ boss, level, done, used, onUse, onWin, onClose }) {
  const hasVitalFeast = done.includes('meal')
  const [state, setState] = useState(() => startBattle(boss, level, hasVitalFeast))
  // box = สิ่งที่แสดงในกล่องกลาง: 'log' ข้อความต่อสู้, 'skills' รายการสกิล, 'scan' มินิเกม, 'info' ข้อมูลบอส
  const [box, setBox] = useState('log')
  const [scanned, setScanned] = useState(false) // สแกนสำเร็จแล้ว = เห็นจุดอ่อน
  const [scanLocked, setScanLocked] = useState(false) // สแกนพลาด = ล็อกจนกว่าจะผ่าน 1 เทิร์น
  const [target, setTarget] = useState(null) // ตำแหน่งวงกลม SCAN (%)
  const [game, setGame] = useState(null) // มินิเกมที่กำลังเล่น { name, quest }
  const lastGame = useRef(null) // กันสุ่มได้เกมเดิมติดกัน
  const [fx, setFx] = useState([]) // คิวเอฟเฟกต์ที่จะเล่นบนบอส
  const fxCount = useRef(0)

  const skills = QUESTS.filter((q) => done.includes(q.id) && !used.includes(q.id) && q.skill.type !== 'passive')

  // วงกลม SCAN หายไปเองถ้าไม่คลิกทัน
  useEffect(() => {
    if (box !== 'scan') return
    const timer = setTimeout(() => scanMiss(), SCAN_MS)
    return () => clearTimeout(timer)
  }, [box])

  // สกิลที่ทำดาเมจ (ยกเว้น PUNCH) ต้องเล่นมินิเกมก่อน ผลเป็นตัวคูณดาเมจ
  function act(quest) {
    if (state.result) return
    const t = quest.skill.type
    if (quest.id !== PUNCH.id && (t === 'attack' || t === 'weaken')) {
      lastGame.current = pickGame(lastGame.current)
      setGame({ name: lastGame.current, quest })
      setBox('game')
      return
    }
    applyTurn(quest)
  }

  function applyTurn(quest, bonus = 1) {
    const next = playerTurn(state, quest, boss, level, bonus)
    setState(next)
    setGame(null)
    setBox('log')
    setScanLocked(false) // ผ่านไป 1 เทิร์นแล้ว สแกนใหม่ได้
    if (quest.id !== PUNCH.id) onUse(quest.id)
    if (next.result === 'win') onWin()
    const kind = quest.id === PUNCH.id ? 'punch' : quest.skill.type
    const queue = [FX[kind], next.result === 'win' && FX.win].filter(Boolean)
    setFx(queue.map((f) => ({ key: ++fxCount.current, fx: f })))
  }

  function startScan() {
    setTarget({ left: 10 + Math.random() * 75, top: 15 + Math.random() * 60 })
    setBox('scan')
  }

  function scanHit(e) {
    e.stopPropagation() // ไม่ให้นับเป็นคลิกพลาดที่กล่อง
    setScanned(true)
    setBox('info')
  }

  function scanMiss() {
    setScanLocked(true)
    setState((s) => ({ ...s, log: [...s.log, 'สแกนพลาด! ลองใหม่เทิร์นหน้า'] }))
    setBox('log')
  }

  const pct = (hp, max) => `${(hp / max) * 100}%`
  const isWeak = (q) => scanned && q.id === boss.weakTo
  const weakQuest = QUESTS.find((q) => q.id === boss.weakTo)

  return (
    <section className="battle-screen" style={{ '--boss-color': boss.color }}>
      <div className="arena">
        <BossSprite boss={boss} className="arena-boss" />
        {fx[0] && <PixelFx key={fx[0].key} {...fx[0].fx} onDone={() => setFx((q) => q.slice(1))} />}
        <p className="arena-name">{boss.name} <span className="rank">[{boss.rank.name}]</span></p>
        <div className="hp-bar arena-hp"><div className="hp-fill" style={{ width: pct(state.bossHp, boss.maxHp) }} /></div>
      </div>

      <div className="battle-box" onClick={box === 'scan' ? scanMiss : undefined}>
        {box === 'log' && (
          <ol className="box-log" aria-live="polite">
            {state.log.slice(-3).map((line, i) => <li key={state.log.length - 3 + i}>* {line}</li>)}
          </ol>
        )}

        {box === 'skills' && (
          <div className="box-skills">
            {skills.length === 0 && <p className="box-empty">* ยังไม่มีสกิล ไปทำเควสก่อน</p>}
            {skills.map((q) => (
              <button key={q.id} className={isWeak(q) ? 'skill-btn weak' : 'skill-btn'} onClick={() => act(q)}>
                <span>{q.icon} {q.skill.name}</span>
                <small>{q.skill.desc}{isWeak(q) && ' · จุดอ่อน x2'}</small>
              </button>
            ))}
            <button className="box-back" onClick={() => setBox('log')}>‹ กลับ</button>
          </div>
        )}

        {box === 'game' && (
          <MiniGame key={state.log.length} game={game.name} level={level} streak={boss.streak} onDone={(mult) => applyTurn(game.quest, mult)} />
        )}

        {box === 'scan' && (
          <>
            <p className="box-hint">* คลิกวงกลมให้ทัน!</p>
            <button
              className="scan-target"
              style={{ left: `${target.left}%`, top: `${target.top}%` }}
              onClick={scanHit}
              aria-label="เป้าสแกน"
            />
          </>
        )}

        {box === 'info' && (
          <div className="box-log">
            <p>* {boss.name} [{boss.rank.name}]</p>
            <p>* HP {state.bossHp}/{boss.maxHp} · ATK {boss.atk}{boss.streak > 1 && ` · ติดกัน ${boss.streak} วัน`}</p>
            <p>* จุดอ่อน: {weakQuest.skill.name} ({weakQuest.text})</p>
            <button className="box-back" onClick={() => setBox('log')}>‹ ตกลง</button>
          </div>
        )}

        {state.result && (
          <div className="box-end">
            <p className={state.result}>{state.result === 'win' ? '* ชนะ! +50 EXP 🏆' : '* แพ้... สกิลที่ใช้ไปแล้วหายไป'}</p>
            <button onClick={onClose}>กลับ</button>
          </div>
        )}
      </div>

      <div className="battle-status">
        <span>คุณ</span>
        <span>LV {level}</span>
        <span>HP</span>
        <div className="hp-bar"><div className="hp-fill player" style={{ width: pct(state.playerHp, state.playerMax) }} /></div>
        <span className="hp-num">{state.playerHp}/{state.playerMax}</span>
        {state.shieldTurns > 0 && <span>🛡️x{state.shieldTurns}</span>}
        {state.clarity && <span>✨x1.5</span>}
      </div>

      <div className="battle-menu">
        <button disabled={!!state.result || box === 'scan' || box === 'game'} onClick={() => setBox('skills')}>⚔️ SKILL</button>
        <button disabled={!!state.result || box === 'scan' || box === 'game'} onClick={() => act(PUNCH)}>👊 PUNCH</button>
        <button disabled={!!state.result || box === 'scan' || box === 'game' || scanLocked || scanned} onClick={startScan}>
          🔍 SCAN{scanned ? ' ✓' : ''}
        </button>
      </div>
    </section>
  )
}
