// จำลองการต่อสู้แบบ "เล่นปกติ" (ไม่มีคริติคอล ไม่โดนจุดอ่อน) เพื่อล็อกความยาก:
// วันธรรมดา 2 เควส ชนะเหลือเลือด ≥ 40%, วันบอสดุ 3 เควส ชนะเหลือ ≤ 50%, ต่อยอย่างเดียวแพ้
import test from 'node:test'
import assert from 'node:assert/strict'
import { isElite, bossStats } from './bosses.js'
import { QUESTS } from './quests.js'
import { PUNCH, startBattle, playerTurn } from './battle.js'

const AVG_PUNCH = 15

// เล่นแบบคนทั่วไป: ฟื้นเลือดตอนต่ำกว่า 40%, ใช้บัฟก่อนท่าแรงสุด, ใช้สกิลแรงก่อน, หมดสกิลค่อยต่อย
function simulate(stress, level, questIds, elite) {
  const boss = { name: 'บอส', weakTo: 'none', ...bossStats(stress, level, 1, elite) }
  const done = QUESTS.filter((q) => questIds.includes(q.id))
  let s = startBattle(boss, level, questIds.includes('meal'))
  const punch = { ...PUNCH, skill: { ...PUNCH.skill, power: AVG_PUNCH } }
  while (!s.result) {
    const left = done.filter((q) => !s.used.includes(q.id) && q.skill.type !== 'passive')
    const heal = left.find((q) => q.skill.type === 'heal')
    const shield = left.find((q) => q.skill.type === 'shield')
    const buff = left.find((q) => q.skill.type === 'buff')
    const attacks = left.filter((q) => q.skill.type === 'attack' || q.skill.type === 'weaken')
      .sort((a, b) => b.skill.power - a.skill.power)
    const pick = (heal && s.playerHp < s.playerMax * 0.4 && heal) || shield || (buff && attacks.length && buff) || attacks[0] || punch
    s = playerTurn(s, pick, boss, level)
  }
  return { win: s.result === 'win', hpLeft: s.playerHp / s.playerMax }
}

test('บอสดุออก ~20% และผลเดิมทุกครั้ง', () => {
  const days = Array.from({ length: 2000 }, (_, i) => new Date(2026, 0, 1 + i).toDateString())
  const rate = days.filter((d) => isElite(d, 'เครียด')).length / days.length
  assert.ok(rate > 0.15 && rate < 0.25, `rate ${rate}`)
  assert.equal(isElite(days[7], 'เศร้า'), isElite(days[7], 'เศร้า'))
})

for (const level of [1, 5, 10, 15]) {
  for (const stress of [50, 80]) {
    test(`LV${level} เครียด ${stress}`, () => {
      const normal = simulate(stress, level, ['study', 'exercise'], false)
      assert.ok(normal.win && normal.hpLeft >= 0.4, `วันธรรมดา 2 เควส ${JSON.stringify(normal)}`)
      const elite = simulate(stress, level, ['study', 'exercise', 'social'], true)
      assert.ok(elite.win && elite.hpLeft <= 0.5, `วันดุ 3 เควส ${JSON.stringify(elite)}`)
      const punchOnly = simulate(stress, level, [], false)
      assert.ok(!punchOnly.win, `ต่อยอย่างเดียว ${JSON.stringify(punchOnly)}`)
    })
  }
}
