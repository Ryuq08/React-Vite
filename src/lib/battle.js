// ตรรกะการต่อสู้แบบ turn-based (ไม่มี React ในไฟล์นี้ ทดสอบง่าย)
// state = ข้อมูลการต่อสู้ปัจจุบัน ทุกฟังก์ชันคืน state ใหม่ ไม่แก้ของเดิม
import { playerStats } from './quests.js'

export const PUNCH = { id: 'punch', icon: '👊', skill: { name: 'หมัดธรรมดา', type: 'attack', power: 15, desc: 'โจมตี 5-25 ตามความแม่น (ใช้ได้ไม่จำกัด)' } }

export function startBattle(boss, level, hasVitalFeast) {
  const { maxHp } = playerStats(level, hasVitalFeast)
  return {
    playerHp: maxHp, playerMax: maxHp,
    bossHp: boss.maxHp,
    clarity: false, // สกิลถัดไปแรง x1.5
    shieldTurns: 0, // จำนวนเทิร์นที่ยังลดดาเมจที่รับอยู่
    shieldCut: 0, // ลดดาเมจกี่ % (0.1 = 10%)
    weaken: false, // บอสตีเบาลงครึ่งหนึ่งครั้งถัดไป
    bossHealed: false,
    used: [], // สกิลที่ใช้ไปแล้วในรอบสู้นี้ (แพ้แล้วสู้ใหม่ = ได้คืนครบ)
    log: [`${boss.name} [${boss.rank.name}] ปรากฏตัว!`],
    result: null, // 'win' | 'lose'
  }
}

// ผู้เล่นใช้สกิล 1 ครั้ง แล้วบอสตีกลับ (ถ้ายังไม่ตาย)
// bonus = ตัวคูณจากมินิเกม (1.5 คริติคอล / 1 ปกติ / 0.8 พลาด)
export function playerTurn(state, quest, boss, level, bonus = 1) {
  const s = { ...state, log: [...state.log], used: quest.id === PUNCH.id ? state.used : [...state.used, quest.id] }
  const { skill } = quest
  const mult = playerStats(level).damageMult * (s.clarity ? 1.5 : 1)
  const weak = quest.id === boss.weakTo

  if (skill.type === 'attack' || skill.type === 'weaken') {
    const dmg = Math.round(skill.power * mult * (weak ? 2 : 1) * bonus)
    s.bossHp = Math.max(0, s.bossHp - dmg)
    s.clarity = false
    const note = bonus > 1 ? ' คริติคอล!' : bonus < 1 ? ' (พลาดนิดหน่อย)' : ''
    s.log.push(`ใช้ ${skill.name} โจมตี ${dmg}${note}${weak ? ' — โดนจุดอ่อน! x2' : ''}`)
    if (skill.heal) {
      s.playerHp = Math.min(s.playerMax, s.playerHp + skill.heal)
      s.log.push(`ฟื้นเลือด ${skill.heal}`)
    }
    if (skill.type === 'weaken') {
      s.weaken = true
      s.log.push(`${boss.name} อ่อนแรงลง`)
    }
  } else if (skill.type === 'heal') {
    s.playerHp = Math.min(s.playerMax, s.playerHp + skill.power)
    s.log.push(`ใช้ ${skill.name} ฟื้นเลือด ${skill.power}`)
  } else if (skill.type === 'shield') {
    s.shieldTurns = skill.turns
    s.shieldCut = skill.power
    s.log.push(`ใช้ ${skill.name} รับดาเมจลดลง ${skill.power * 100}% เป็นเวลา ${skill.turns} เทิร์น`)
  } else if (skill.type === 'buff') {
    s.clarity = true
    s.log.push(`ใช้ ${skill.name} สกิลถัดไปแรง x1.5`)
  }

  if (s.bossHp === 0) {
    s.result = 'win'
    s.log.push(`ปราบ ${boss.name} สำเร็จ! 🏆`)
    return s
  }
  return bossTurn(s, boss)
}

function bossTurn(s, boss) {
  const { rank } = boss

  // Growing ขึ้นไป: เลือดเหลือครึ่ง ฟื้นเลือด 25% (ครั้งเดียว) แทนการโจมตี
  if (rank.canHeal && !s.bossHealed && s.bossHp <= boss.maxHp / 2) {
    const heal = Math.round(boss.maxHp * 0.25)
    s.bossHp = Math.min(boss.maxHp, s.bossHp + heal)
    s.bossHealed = true
    s.log.push(`${boss.name} ฟื้นเลือด ${heal}!`)
    return s
  }

  // Mature ขึ้นไป: เลือดต่ำกว่า 30% คลั่ง ตีแรง x1.5
  const enraged = rank.canEnrage && s.bossHp < boss.maxHp * 0.3
  const shielded = s.shieldTurns > 0
  const dmg = Math.round(boss.atk * (enraged ? 1.5 : 1) * (s.weaken ? 0.5 : 1) * (shielded ? 1 - s.shieldCut : 1))
  s.weaken = false
  if (shielded) s.shieldTurns--

  s.playerHp = Math.max(0, s.playerHp - dmg)
  s.log.push(`${boss.name}${enraged ? ' คลั่ง! และ' : ''} โจมตีคุณ ${dmg}${shielded ? ' (โล่ลดดาเมจ)' : ''}`)
  if (s.playerHp === 0) {
    s.result = 'lose'
    s.log.push('คุณพ่ายแพ้... ทำเควสเพิ่มแล้วกลับมาสู้ใหม่')
  }
  return s
}
