import { useState } from 'react'
import { QUESTS } from '../lib/quests.js'
import { PUNCH, startBattle, playerTurn } from '../lib/battle.js'

// หน้าต่อสู้: done = เควสที่ทำวันนี้, used = สกิลที่ใช้ไปแล้ววันนี้
// onUse = บันทึกว่าใช้สกิลไปแล้ว (แพ้แล้วสู้ใหม่ สกิลนั้นก็หายไป), onEnd = จบการต่อสู้
export default function Battle({ boss, level, done, used, onUse, onWin, onClose }) {
  const hasVitalFeast = done.includes('meal')
  const [state, setState] = useState(() => startBattle(boss, level, hasVitalFeast))

  const skills = QUESTS.filter((q) => done.includes(q.id) && !used.includes(q.id) && q.skill.type !== 'passive')

  function act(quest) {
    if (state.result) return
    const next = playerTurn(state, quest, boss, level)
    setState(next)
    if (quest.id !== PUNCH.id) onUse(quest.id)
    if (next.result === 'win') onWin()
  }

  const pct = (hp, max) => `${(hp / max) * 100}%`

  return (
    <section className="battle boss-card" style={{ '--boss-color': boss.color }}>
      <p className="boss-label">ต่อสู้ · {boss.rank.name}</p>

      <div className="fighter">
        <span className="boss-icon" aria-hidden="true">{boss.icon}</span>
        <div className="fighter-bars">
          <strong>{boss.name}</strong>
          <div className="hp">
            <div className="hp-bar"><div className="hp-fill" style={{ width: pct(state.bossHp, boss.maxHp) }} /></div>
            <span className="hp-num">{state.bossHp}/{boss.maxHp}</span>
          </div>
        </div>
      </div>

      <div className="fighter">
        <span className="boss-icon" aria-hidden="true">🧑‍🎤</span>
        <div className="fighter-bars">
          <strong>
            คุณ LV.{level}
            {state.shieldTurns > 0 && ` 🛡️x${state.shieldTurns}`}
            {state.clarity && ' ✨x1.5'}
          </strong>
          <div className="hp">
            <div className="hp-bar"><div className="hp-fill player" style={{ width: pct(state.playerHp, state.playerMax) }} /></div>
            <span className="hp-num">{state.playerHp}/{state.playerMax}</span>
          </div>
        </div>
      </div>

      <ol className="battle-log" aria-live="polite">
        {state.log.slice(-5).map((line, i) => <li key={state.log.length - 5 + i}>{line}</li>)}
      </ol>

      {state.result ? (
        <div className="battle-end">
          <p className={state.result}>{state.result === 'win' ? 'ชนะ! +50 EXP 🏆' : 'แพ้... สกิลที่ใช้ไปแล้วหายไป'}</p>
          <button onClick={onClose}>กลับ</button>
        </div>
      ) : (
        <div className="skills">
          {[...skills, PUNCH].map((q) => (
            <button key={q.id} className={q.id === boss.weakTo ? 'skill-btn weak' : 'skill-btn'} onClick={() => act(q)}>
              <span>{q.icon} {q.skill.name}</span>
              <small>{q.skill.desc}{q.id === boss.weakTo && ' · จุดอ่อน x2'}</small>
            </button>
          ))}
          <button className="flee" onClick={onClose}>หนี</button>
        </div>
      )}
    </section>
  )
}
