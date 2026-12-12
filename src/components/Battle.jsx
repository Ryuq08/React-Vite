import { useEffect, useRef, useState } from 'react'
import BossSprite from './BossSprite.jsx'
import HeroSprite from './HeroSprite.jsx'
import { stageImage } from '../lib/bosses.js'
import { QUESTS, EXP_PER_WIN, EXP_PER_ELITE_WIN } from '../lib/quests.js'
import { PUNCH, startBattle, playerTurn } from '../lib/battle.js'
import { pickGame } from '../lib/minigames.js'
import MiniGame from './MiniGame.jsx'
import PixelFx from './PixelFx.jsx'
import ScanCards from './ScanCards.jsx'
import { sfx } from '../lib/sound.js'

// เอฟเฟกต์ของแต่ละสกิล: ชื่อใน PixelFx + จุดกำเนิดบนผืน 160x120 (บอสอยู่กลางผืน)
const FX = {
  punch: { name: 'hit', x: 72, y: 66 },
  attack: { name: 'slash', x: 52, y: 96 },
  weaken: { name: 'claw', x: 56, y: 96 },
  heal: { name: 'heal', x: 80, y: 112 },
  shield: { name: 'shield', x: 80, y: 104 },
  buff: { name: 'charge', x: 80, y: 100 },
  regen: { name: 'heal', x: 80, y: 112 },
  counter: { name: 'shield', x: 80, y: 104 },
  win: { name: 'firework', x: 80, y: 116 },
}

// หน้าต่อสู้สไตล์ retro: done = เควสที่ทำวันนี้ (สกิลที่ใช้แล้วนับใน state.used แพ้แล้วเปิดใหม่ = ได้คืนครบ)
export default function Battle({ boss, hero, name, level, done, onWin, onClose }) {
  const [state, setState] = useState(() => startBattle(boss, level, done))
  // box = สิ่งที่แสดงในกล่องกลาง: 'log' ข้อความต่อสู้, 'skills' รายการสกิล, 'scan' มินิเกม, 'info' ข้อมูลบอส
  const [box, setBox] = useState('log')
  const [scanHitOk, setScanned] = useState(false) // สแกนสำเร็จแล้ว = เห็นจุดอ่อน
  const scanned = scanHitOk || state.revealed // Battle Plan ก็เปิดจุดอ่อนได้
  const [tab, setTab] = useState('attack') // แท็บสกิล: 'attack' โจมตี / 'support' ช่วยเหลือ
  const [scanLocked, setScanLocked] = useState(false) // สแกนพลาด = ล็อกจนกว่าจะผ่าน 1 เทิร์น
  const [game, setGame] = useState(null) // มินิเกมที่กำลังเล่น { name, quest }
  const lastGame = useRef(null) // กันสุ่มได้เกมเดิมติดกัน
  const [fx, setFx] = useState([]) // คิวเอฟเฟกต์ที่จะเล่นบนบอส
  const fxCount = useRef(0)

  const skills = QUESTS.filter((q) => done.includes(q.id) && !state.used.includes(q.id) && q.skill.type !== 'passive')
  const isAttack = (q) => q.skill.type === 'attack' || q.skill.type === 'weaken'
  const tabs = { attack: skills.filter(isAttack), support: skills.filter((q) => !isAttack(q)) }

  // ต่อย = หลอดกดให้ตรง (ผลเป็นดาเมจ), สกิลที่ทำดาเมจ = มินิเกมสุ่ม (ผลเป็นตัวคูณดาเมจ)
  function act(quest) {
    if (state.result) return
    const t = quest.skill.type
    if (quest.id === PUNCH.id) {
      setGame({ name: 'bar', quest })
      setBox('game')
      return
    }
    if (t === 'attack' || t === 'weaken') {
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
    if (next.result === 'win') onWin()
    const kind = quest.id === PUNCH.id ? 'punch' : quest.skill.type
    playSounds(quest, kind, bonus, next)
    const queue = [FX[kind], next.result === 'win' && FX.win].filter(Boolean)
    setFx(queue.map((f) => ({ key: ++fxCount.current, fx: f })))
  }

  function playSounds(quest, kind, bonus, next) {
    if (kind === 'punch' || kind === 'attack' || kind === 'weaken') {
      // ต่อย: power = ผลหลอด (คริ >= 24, พลาด <= 8), สกิล: bonus จากมินิเกม
      const p = quest.skill.power
      const crit = kind === 'punch' ? p >= 24 : bonus > 1
      const miss = kind === 'punch' ? p <= 8 : bonus < 1
      sfx(crit ? 'crit' : miss ? 'miss' : 'hit')
    } else sfx(kind === 'heal' || kind === 'regen' ? 'heal' : 'buff')
    if (next.bossHit) sfx('hurt', 350)
    if (next.result) sfx(next.result, 600)
  }

  function scanHit() {
    setScanned(true)
    setBox('info')
  }

  function scanMiss() {
    setScanLocked(true)
    setState((s) => ({ ...s, log: [...s.log, 'สแกนพลาด! ลองใหม่เทิร์นหน้า'] }))
    setBox('log')
  }

  // จบไฟต์แล้วกลับหน้าหลักเองหลังโชว์ผลสักครู่
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose })
  useEffect(() => {
    if (!state.result) return
    const t = setTimeout(() => closeRef.current(), 2500)
    return () => clearTimeout(t)
  }, [state.result])

  const pct = (hp, max) => `${(hp / max) * 100}%`
  const isWeak = (q) => scanned && q.id === boss.weakTo
  const weakQuest = QUESTS.find((q) => q.id === boss.weakTo)

  return (
    <section className="battle-screen" style={{ '--boss-color': boss.color }}>
      <div className="arena" style={{ '--stage': `url(${stageImage(boss.emotion)})` }}>
        <div className="arena-info foe">
          <p className="arena-name">{boss.name} <span className="rank">[{boss.rank.name}]</span>{boss.elite && <span className="elite-badge">ดุ</span>}</p>
          <div className="hp-bar"><div className="hp-fill" style={{ width: pct(state.bossHp, boss.maxHp) }} /></div>
        </div>
        <div className="arena-foe">
          <BossSprite boss={boss} className="arena-boss" />
          {fx[0] && <PixelFx key={fx[0].key} {...fx[0].fx} onDone={() => setFx((q) => q.slice(1))} />}
        </div>
        <HeroSprite hero={hero} className="hero arena-hero" />
        <div className="arena-info me">
          <p className="arena-name">{name} <span className="rank">LV {level}</span></p>
          <div className="hp-bar"><div className="hp-fill player" style={{ width: pct(state.playerHp, state.playerMax) }} /></div>
          <p className="arena-status">
            <span className="hp-num">HP {state.playerHp}/{state.playerMax}</span>
            {state.shieldTurns > 0 && <span>🛡️x{state.shieldTurns}</span>}
            {state.clarity && <span>✨x1.5</span>}
            {state.boost > 0 && <span>⚔+{state.boost}</span>}
            {state.regenTurns > 0 && <span>💚x{state.regenTurns}</span>}
            {state.counter > 0 && <span>↩️</span>}
            {state.parryTurns > 0 && <span>🌅x{state.parryTurns}</span>}
          </p>
        </div>
      </div>

      <div className={box === 'log' ? 'battle-bottom split' : 'battle-bottom'}>
      <div className="battle-box">
        {box === 'log' && (
          <ol className="box-log" aria-live="polite">
            {state.log.slice(-2).map((line, i) => <li key={state.log.length - 2 + i}>* {line}</li>)}
          </ol>
        )}

        {box === 'skills' && (
          <div>
            <div className="skill-tabs" role="tablist">
              <button role="tab" aria-selected={tab === 'attack'} onClick={() => setTab('attack')}><img className="ui-icon" src="/ui/sword.png" alt="" /> โจมตี {tabs.attack.length}</button>
              <button role="tab" aria-selected={tab === 'support'} onClick={() => setTab('support')}><img className="ui-icon" src="/ui/sparkle.png" alt="" /> ช่วยเหลือ {tabs.support.length}</button>
            </div>
            <div className="box-skills">
              {tabs[tab].length === 0 && <p className="box-empty">* ยังไม่มีสกิล ไปทำเควสก่อน</p>}
              {[...tabs[tab]].sort((a, b) => isWeak(b) - isWeak(a)).map((q) => (
                <button key={q.id} className={isWeak(q) ? 'skill-btn weak' : 'skill-btn'} title={q.skill.desc} onClick={() => act(q)}>
                  <img className="skill-icon" src={`/quests/${q.id}.png`} alt="" />
                  <b>{q.skill.name}</b>
                  <small>{q.skill.tag}{isWeak(q) && ' · x2'}</small>
                </button>
              ))}
            </div>
            <button className="box-back" onClick={() => setBox('log')}>‹ กลับ</button>
          </div>
        )}

        {box === 'game' && (
          <MiniGame key={state.log.length} game={game.name} level={level} streak={boss.streak} onDone={(value) => game.name === 'bar'
            ? applyTurn({ ...PUNCH, skill: { ...PUNCH.skill, power: value } })
            : applyTurn(game.quest, value)} />
        )}

        {box === 'scan' && <ScanCards onHit={scanHit} onMiss={scanMiss} />}

        {box === 'info' && (
          <div className="box-log">
            <p>* {boss.name} [{boss.rank.name}]</p>
            <p>* HP {state.bossHp}/{boss.maxHp} · ATK {boss.atk}{boss.streak > 1 && ` · ติดกัน ${boss.streak} วัน`}</p>
            <p>* จุดอ่อน: {!scanned ? '??? (ใช้ SCAN เพื่อหาจุดอ่อน)' : weakQuest ? `${weakQuest.skill.name} (${weakQuest.text})` : 'ไม่มี ต้องสู้กันตรง ๆ'}</p>
            <button className="box-back" onClick={() => setBox('log')}>‹ ตกลง</button>
          </div>
        )}

        {state.result && (
          <div className="box-end">
            <p className={state.result}>{state.result === 'win' ? `* ชนะ! +${boss.elite ? EXP_PER_ELITE_WIN : EXP_PER_WIN} EXP 🏆` : '* แพ้... ลองใหม่ได้ สกิลกลับมาครบ'}</p>
          </div>
        )}
      </div>

      {box === 'log' && <div className="battle-menu">
        <button className="m-skill" disabled={!!state.result || box === 'scan' || box === 'game'} onClick={() => setBox('skills')}><img className="ui-icon" src="/ui/sword.png" alt="" /> SKILL</button>
        <button className="m-punch" disabled={!!state.result || box === 'scan' || box === 'game'} onClick={() => act(PUNCH)}><img className="ui-icon" src="/ui/punch.png" alt="" /> PUNCH</button>
        <button className="m-scan" disabled={!!state.result || box === 'scan' || box === 'game' || scanLocked || scanned} onClick={() => setBox('scan')}>
          <img className="ui-icon" src="/ui/scan.png" alt="" /> SCAN{scanned ? ' ✓' : ''}
        </button>
        <button className="m-info" disabled={!!state.result} onClick={() => setBox('info')}>INFO</button>
      </div>}
      </div>
    </section>
  )
}
