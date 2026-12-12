import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { BOSSES, pickBoss, getTodayBoss, customBoss, bossStats } from './bosses.js'
import { EMOTIONS } from './mood.js'

test('ทุกอารมณ์ (ยกเว้นวันพัก) มีบอส 2 ตัว และรูปที่อ้างถึงมีไฟล์จริง', () => {
  for (const e of EMOTIONS.filter((x) => x !== 'ดีใจ' && x !== 'สงบ')) {
    assert.equal(BOSSES[e]?.length, 2, e)
    for (const b of BOSSES[e]) {
      assert.ok(b.name && b.icon && b.color && b.desc, b.name)
      if (b.sprite) assert.ok(existsSync(new URL(`../../public${b.sprite}`, import.meta.url)), b.sprite)
    }
  }
  assert.equal(Object.keys(BOSSES).length, EMOTIONS.length - 2)
})

test('บอสของวัน: ผลเดิมเมื่อรีเฟรช และสลับกันได้ทั้ง 2 ตัว', () => {
  const days = Array.from({ length: 60 }, (_, i) => new Date(2026, 0, 1 + i).toDateString())
  assert.equal(pickBoss(days[0], 'หมดไฟ'), pickBoss(days[0], 'หมดไฟ'))
  const seen = new Set(days.map((d) => pickBoss(d, 'หมดไฟ').name))
  assert.equal(seen.size, 2)
  assert.equal(pickBoss(days[0], 'ดีใจ'), undefined)
})

test('อารมณ์ใหม่สร้างบอสได้ (มีจุดอ่อนแล้ว)', () => {
  const now = new Date(2026, 11, 12, 10)
  const boss = getTodayBoss([{ createdAt: now.toISOString(), mood: { emotion: 'อับอาย', stress: 60 } }], 1, now)
  assert.ok(BOSSES['อับอาย'].some((b) => b.name === boss.name))
  assert.ok(boss.weakTo)
  assert.ok(boss.maxHp > 0 && boss.atk > 0)
})

test('customBoss builds the chosen boss with admin difficulty', () => {
  const b = customBoss({ name: 'Rain Wraith', stress: 80, streak: 3, elite: true }, 5)
  assert.equal(b.emotion, 'เศร้า')
  assert.equal(b.elite, true)
  assert.deepEqual({ maxHp: b.maxHp, atk: b.atk }, (({ maxHp, atk }) => ({ maxHp, atk }))(bossStats(80, 5, 3, true)))
  assert.ok(b.maxHp > customBoss({ name: 'Rain Wraith', stress: 80 }, 5).maxHp)
  assert.equal(customBoss({ name: 'Nobody' }), null)
})
