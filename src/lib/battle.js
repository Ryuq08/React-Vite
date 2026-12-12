// ตรรกะการต่อสู้แบบ turn-based (ไม่มี React ในไฟล์นี้ ทดสอบง่าย)
// state = ข้อมูลการต่อสู้ปัจจุบัน ทุกฟังก์ชันคืน state ใหม่ ไม่แก้ของเดิม
import { playerStats, QUESTS } from './quests.js'

export const PUNCH = { id: 'punch', icon: '👊', skill: { name: 'หมัดธรรมดา', type: 'attack', power: 15, desc: 'โจมตี 5-25 ตามความแม่น (ใช้ได้ไม่จำกัด)' } }

const DAWN = QUESTS.find((q) => q.id === 'earlybird').skill

// done = id เควสที่ทำวันนี้ (ใช้หาสกิลแบบทำงานเอง)
export function startBattle(boss, level, done = []) {
  const { maxHp } = playerStats(level, done.includes('meal'))
  const dawn = done.includes('earlybird')
  return {
    playerHp: maxHp, playerMax: maxHp,
    bossHp: boss.maxHp,
    clarity: false, // สกิลถัดไปแรง x1.5
    boost: 0, // ดาเมจบวกเพิ่มในการโจมตีครั้งถัดไป
    shieldTurns: 0, // จำนวนเทิร์นที่ยังลดดาเมจที่รับอยู่
    shieldCut: 0, // ลดดาเมจกี่ % (0.1 = 10%)
    weakenTurns: 0, // บอสตีเบาลงครึ่งหนึ่งอีกกี่เทิร์น
    regenTurns: 0, regenAmt: 0, // ฟื้นเลือดทุกเทิร์น
    counter: 0, // สะท้อนดาเมจกี่ % ในการโดนตีครั้งถัดไป
    parryTurns: dawn ? DAWN.turns : 0, // มีโอกาสปัดป้องอีกกี่เทิร์น
    noHeal: false, // บอสฟื้นเลือดไม่ได้
    revealed: false, // เห็นจุดอ่อนแล้ว (จาก Battle Plan)
    bossHealed: false,
    used: [], // สกิลที่ใช้ไปแล้วในรอบสู้นี้ (แพ้แล้วสู้ใหม่ = ได้คืนครบ)
    log: [`${boss.name} [${boss.rank.name}] ปรากฏตัว!`],
    result: null, // 'win' | 'lose'
  }
}

// ผู้เล่นใช้สกิล 1 ครั้ง แล้วบอสตีกลับ (ถ้ายังไม่ตาย)
// bonus = ตัวคูณจากมินิเกม (1.5 คริติคอล / 1 ปกติ / 0.8 พลาด), rng = ตัวสุ่ม (ส่งค่าเองตอนเทสต์)
export function playerTurn(state, quest, boss, level, bonus = 1, rng = Math.random) {
  const s = { ...state, bossHit: 0, log: [...state.log], used: quest.id === PUNCH.id ? state.used : [...state.used, quest.id] }
  const { skill } = quest
  const mult = playerStats(level).damageMult * (s.clarity ? 1.5 : 1)
  const weak = quest.id === boss.weakTo

  if (skill.type === 'attack' || skill.type === 'weaken') {
    const base = skill.maxPower ? skill.power + Math.floor(rng() * (skill.maxPower - skill.power + 1)) : skill.power
    const hits = skill.hits || 1
    const dmg = Math.round(base * mult * (weak ? 2 : 1) * bonus * hits + s.boost)
    s.bossHp = Math.max(0, s.bossHp - dmg)
    s.clarity = false
    s.boost = 0
    const note = bonus > 1 ? ' คริติคอล!' : bonus < 1 ? ' (พลาดนิดหน่อย)' : ''
    s.log.push(`ใช้ ${skill.name} โจมตี${hits > 1 ? ` ${hits} ครั้ง รวม` : ''} ${dmg}${note}${weak ? ' — โดนจุดอ่อน! x2' : ''}`)
    if (skill.heal) {
      s.playerHp = Math.min(s.playerMax, s.playerHp + skill.heal)
      s.log.push(`ฟื้นเลือด ${skill.heal}`)
    }
    if (skill.type === 'weaken') {
      s.weakenTurns = skill.turns
      s.log.push(`${boss.name} อ่อนแรงลง ${skill.turns} เทิร์น`)
    }
    if (skill.reveal) {
      s.revealed = true
      s.log.push('เห็นจุดอ่อนบอสแล้ว ดูได้ที่ SCAN')
    }
    if (skill.noHeal) {
      s.noHeal = true
      s.log.push(`${boss.name} ฟื้นเลือดไม่ได้อีกแล้ว`)
    }
  } else if (skill.type === 'heal') {
    s.playerHp = Math.min(s.playerMax, s.playerHp + skill.power)
    s.log.push(`ใช้ ${skill.name} ฟื้นเลือด ${skill.power}`)
  } else if (skill.type === 'regen') {
    s.regenTurns = skill.turns
    s.regenAmt = skill.power
    s.boost += skill.boost || 0
    s.log.push(`ใช้ ${skill.name} ฟื้นเลือด ${skill.power} ทุกเทิร์น ${skill.turns} เทิร์น${skill.boost ? ` + ตีครั้งหน้า +${skill.boost}` : ''}`)
  } else if (skill.type === 'shield') {
    s.shieldTurns = skill.turns
    s.shieldCut = skill.power
    s.log.push(`ใช้ ${skill.name} รับดาเมจลดลง ${skill.power * 100}% เป็นเวลา ${skill.turns} เทิร์น`)
  } else if (skill.type === 'buff') {
    s.clarity = true
    s.log.push(`ใช้ ${skill.name} สกิลถัดไปแรง x1.5`)
  } else if (skill.type === 'counter') {
    s.counter = skill.power
    s.log.push(`ใช้ ${skill.name} ตั้งท่ารอสะท้อนดาเมจ`)
  }

  if (s.bossHp === 0) return win(s, boss)
  return bossTurn(s, boss, rng)
}

function win(s, boss) {
  s.result = 'win'
  s.log.push(`ปราบ ${boss.name} สำเร็จ! 🏆`)
  return s
}

function bossTurn(s, boss, rng) {
  const { rank } = boss

  if (s.regenTurns > 0) {
    s.playerHp = Math.min(s.playerMax, s.playerHp + s.regenAmt)
    s.regenTurns--
    s.log.push(`ฟื้นเลือด ${s.regenAmt}`)
  }

  // Growing ขึ้นไป: เลือดเหลือครึ่ง ฟื้นเลือด 25% (ครั้งเดียว) แทนการโจมตี
  if (rank.canHeal && !s.noHeal && !s.bossHealed && s.bossHp <= boss.maxHp / 2) {
    const heal = Math.round(boss.maxHp * 0.25)
    s.bossHp = Math.min(boss.maxHp, s.bossHp + heal)
    s.bossHealed = true
    s.log.push(`${boss.name} ฟื้นเลือด ${heal}!`)
    return s
  }

  // Dawn Rush: ช่วงเทิร์นแรก ๆ มีโอกาสปัดป้องการโจมตีทั้งหมด
  if (s.parryTurns > 0) {
    s.parryTurns--
    if (rng() < DAWN.power) {
      s.log.push(`ปัดป้องการโจมตีของ ${boss.name} ได้!`)
      return s
    }
  }

  // Mature ขึ้นไป: เลือดต่ำกว่า 30% คลั่ง ตีแรง x1.5
  const enraged = rank.canEnrage && s.bossHp < boss.maxHp * 0.3
  const shielded = s.shieldTurns > 0
  const weakened = s.weakenTurns > 0
  const dmg = Math.round(boss.atk * (enraged ? 1.5 : 1) * (weakened ? 0.5 : 1) * (shielded ? 1 - s.shieldCut : 1))
  if (weakened) s.weakenTurns--
  if (shielded) s.shieldTurns--

  s.playerHp = Math.max(0, s.playerHp - dmg)
  s.bossHit = dmg // ไว้เล่นเสียงโดนตี
  s.log.push(`${boss.name}${enraged ? ' คลั่ง! และ' : ''} โจมตีคุณ ${dmg}${shielded ? ' (โล่ลดดาเมจ)' : ''}`)

  if (s.counter) {
    const back = Math.round(dmg * s.counter)
    s.bossHp = Math.max(0, s.bossHp - back)
    s.counter = 0
    s.log.push(`สะท้อนดาเมจกลับ ${back}!`)
    if (s.bossHp === 0) return win(s, boss)
  }

  if (s.playerHp === 0) {
    s.result = 'lose'
    s.log.push('คุณพ่ายแพ้... ทำเควสเพิ่มแล้วกลับมาสู้ใหม่')
  }
  return s
}
