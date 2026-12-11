import test from 'node:test'
import assert from 'node:assert/strict'
import { QUESTS } from './quests.js'
import { BOSSES } from './bosses.js'
import { startBattle, playerTurn } from './battle.js'

const q = (id) => QUESTS.find((x) => x.id === id)
const boss = { name: 'บอส', maxHp: 1000, atk: 20, rank: { name: 'Seed' } }
const never = () => 0.99 // rng ที่ไม่ปัดป้อง
const fresh = (done = []) => startBattle(boss, 1, done)

test('บอสทุกตัวมีจุดอ่อนเป็นเควสที่มีจริง และสกิลที่กดได้มี tag', () => {
  for (const b of Object.values(BOSSES).flat()) assert.ok(q(b.weakTo), b.name)
  for (const x of QUESTS.filter((x) => x.skill.type !== 'passive')) assert.ok(x.skill.tag, x.id)
})

test('Wild Card สุ่ม 20-100, Rhythm Combo ตี 3 ครั้ง', () => {
  assert.equal(fresh().bossHp - playerTurn(fresh(), q('newthing'), boss, 1, 1, () => 0).bossHp, 20)
  assert.equal(fresh().bossHp - playerTurn(fresh(), q('newthing'), boss, 1, 1, () => 0.999).bossHp, 100)
  assert.equal(fresh().bossHp - playerTurn(fresh(), q('hobby'), boss, 1, 1, never).bossHp, 60)
})

test('Calm Breath ฟื้น 20 สองเทิร์น และตีครั้งถัดไป +10 ครั้งเดียว', () => {
  let s = { ...fresh(), playerHp: 50 }
  s = playerTurn(s, q('breathe'), boss, 1, 1, never) // +20 -20
  assert.equal(s.playerHp, 50)
  s = playerTurn(s, q('study'), boss, 1, 1, never) // ตี 60+10, +20 -20
  assert.equal(boss.maxHp - s.bossHp, 70)
  assert.equal(s.playerHp, 50)
  s = playerTurn(s, q('social'), boss, 1, 1, never) // ไม่มีฟื้นแล้ว
  assert.equal(boss.maxHp - s.bossHp, 120)
  assert.equal(s.playerHp, 30)
})

test('Kind Echo บอสตีเบา 2 เทิร์น', () => {
  let s = playerTurn(fresh(), q('kind'), boss, 1, 1, never)
  assert.equal(s.playerHp, 90)
  s = playerTurn(s, q('study'), boss, 1, 1, never)
  assert.equal(s.playerHp, 80)
  s = playerTurn(s, q('social'), boss, 1, 1, never)
  assert.equal(s.playerHp, 60)
})

test('Counter Stance สะท้อนครึ่งหนึ่ง ครั้งเดียว', () => {
  const s = playerTurn(fresh(), q('stretch'), boss, 1, 1, never)
  assert.equal(boss.maxHp - s.bossHp, 10)
  assert.equal(s.counter, 0)
})

test('Purge ทำให้บอสฟื้นเลือดไม่ได้', () => {
  const healer = { ...boss, rank: { name: 'Growing', canHeal: true } }
  const s = playerTurn({ ...startBattle(healer, 1), bossHp: 520 }, q('declutter'), healer, 1, 1, never)
  assert.equal(s.bossHp, 485)
  assert.equal(s.bossHealed, false)
})

test('Dawn Rush ปัดป้องได้แค่ 2 เทิร์นแรก', () => {
  let s = fresh(['earlybird'])
  for (let i = 0; i < 3; i++) s = playerTurn(s, q('study'), boss, 1, 1, () => 0)
  assert.equal(s.playerHp, 80)
})

test('Battle Plan เปิดจุดอ่อน', () => {
  assert.equal(playerTurn(fresh(), q('plan'), boss, 1, 1, never).revealed, true)
})
