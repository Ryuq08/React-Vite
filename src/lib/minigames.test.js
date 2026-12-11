import test from 'node:test'
import assert from 'node:assert/strict'
import { BAR_MS, barPos, punchDamage } from './minigames.js'

test('หลอดต่อย: กลางสุด 25, ขอบ 5, ยิ่งใกล้กลางยิ่งแรง', () => {
  assert.equal(punchDamage(0.5), 25)
  assert.equal(punchDamage(0), 5)
  assert.equal(punchDamage(1), 5)
  assert.ok(punchDamage(0.3) < punchDamage(0.4) && punchDamage(0.4) < punchDamage(0.5))
  assert.equal(punchDamage(0.3), punchDamage(0.7))
})

test('เข็มวิ่งไปกลับ', () => {
  assert.equal(barPos(0), 0)
  assert.equal(barPos(BAR_MS), 1)
  assert.equal(barPos(BAR_MS / 2), 0.5)
  assert.equal(barPos(2 * BAR_MS), 0)
})
