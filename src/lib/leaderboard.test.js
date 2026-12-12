import test from 'node:test'
import assert from 'node:assert/strict'
import { weekStart, weekPoints, rank } from './leaderboard.js'

const now = new Date(2026, 11, 12, 21) // เสาร์ 12 ธ.ค.
const day = (d) => new Date(2026, 11, d).toDateString()

test('สัปดาห์เริ่มวันจันทร์', () => {
  assert.equal(weekStart(now).toDateString(), day(7))
  assert.equal(weekStart(new Date(2026, 11, 13)).toDateString(), day(7)) // อาทิตย์ยังเป็นสัปดาห์เดิม
  assert.equal(weekStart(new Date(2026, 11, 14)).toDateString(), day(14))
})

test('แต้มสัปดาห์นับเฉพาะตั้งแต่วันจันทร์', () => {
  const history = {
    [day(6)]: { quests: 9, won: true }, // อาทิตย์ก่อน ไม่นับ
    [day(7)]: { quests: 3, won: true }, // 30 + 50
    [day(12)]: { quests: 2, won: true, elite: true }, // 20 + 100
  }
  assert.equal(weekPoints(history, now), 200)
  assert.equal(weekPoints(undefined, now), 0)
})

test('เรียงอันดับ แต้มเท่ากันได้อันดับเท่ากัน', () => {
  const rows = [
    { name: 'a', exp: 50, history: { [day(8)]: { quests: 1 } } },
    { name: 'b', exp: 300, history: {} },
    { name: 'c', exp: 120, history: { [day(8)]: { quests: 1 } } },
  ]
  assert.deepEqual(rank(rows, 'week', now).map((r) => [r.name, r.rank]), [['a', 1], ['c', 1], ['b', 3]])
  const all = rank(rows, 'all', now)
  assert.deepEqual(all.map((r) => r.name), ['b', 'c', 'a'])
  assert.equal(all[0].level, 4)
})
