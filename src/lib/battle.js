// ตรรกะการต่อสู้แบบ turn-based (ไม่มี React ในไฟล์นี้ ทดสอบง่าย)
// state = ข้อมูลการต่อสู้ปัจจุบัน ทุกฟังก์ชันคืน state ใหม่ ไม่แก้ของเดิม
import { playerStats } from './quests.js'

export const PUNCH = { id: 'punch', icon: '👊', skill: { name: 'หมัดธรรมดา', type: 'attack', power: 10, desc: 'โจมตี 10 (ใช้ได้ไม่จำกัด)' } }

export function startBattle(boss, level, hasVitalFeast) {
  const { maxHp } = playerStats(level, hasVitalFeast)
  return {
    playerHp: maxHp, playerMax: maxHp,
    bossHp: boss.maxHp,
    clarity: false, // สกิลถัดไปแรง x1.5
    shield: false, // กันการโจมตีครั้งถัดไป
    weaken: false, // บอสตีเบาลงครึ่งหนึ่งครั้งถัดไป
    bossHealed: false,
    log: [`${boss.name} [${boss.rank.name}] ปรากฏตัว!`],
    result: null, // 'win' | 'lose'
  }
}

// ผู้เล่นใช้สกิล 1 ครั้ง แล้วบอสตีกลับ (ถ้ายังไม่ตาย)
export function playerTurn(state, quest, boss, level) {
  const s = { ...state, log: [...state.log] }
  const { skill } = quest
  const mult = playerStats(level).damageMult * (s.clarity ? 1.5 : 1)
  const weak = quest.id === boss.weakTo

  if (skill.type === 'attack' || skill.type === 'weaken') {
    const dmg = Math.round(skill.power * mult * (weak ? 2 : 1))
    s.bossHp = Math.max(0, s.bossHp - dmg)
    s.clarity = false
    s.log.push(`ใช้ ${skill.name} โจมตี ${dmg}${weak ? ' — โดนจุดอ่อน! x2' : ''}`)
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
    s.shield = true
    s.log.push(`ใช้ ${skill.name} กางโล่!`)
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
  let dmg = Math.round(boss.atk * (enraged ? 1.5 : 1) * (s.weaken ? 0.5 : 1))
  s.weaken = false

  if (s.shield) {
    s.shield = false
    s.log.push(`โล่กันการโจมตีของ ${boss.name} ไว้ได้!`)
    return s
  }

  s.playerHp = Math.max(0, s.playerHp - dmg)
  s.log.push(`${boss.name}${enraged ? ' คลั่ง! และ' : ''} โจมตีคุณ ${dmg}`)
  if (s.playerHp === 0) {
    s.result = 'lose'
    s.log.push('คุณพ่ายแพ้... ทำเควสเพิ่มแล้วกลับมาสู้ใหม่')
  }
  return s
}
