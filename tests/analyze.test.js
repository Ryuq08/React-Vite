// อยู่นอกโฟลเดอร์ api/ เพราะ Vercel ถือว่าทุกไฟล์ในนั้นเป็น server function
import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeText } from '../api/analyze.js'

const ok = { candidates: [{ content: { parts: [{ text: '{"emotion":"หมดไฟ","stress":60,"summary":"ล้า"}' }] } }] }

test('ขอให้ Gemini คิดน้อย (low) และถ้าโมเดลไม่รองรับ (400) ลองใหม่แบบไม่ตั้ง', async (t) => {
  const bodies = []
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body)
    bodies.push(body)
    if (body.generationConfig) return new Response('{"error":{"message":"bad field"}}', { status: 400 })
    return Response.json(ok)
  })
  const res = await analyzeText('เบื่อทุกอย่าง', { GEMINI_API_KEY: 'k' })
  assert.equal(res.status, 200)
  assert.equal(res.body.emotion, 'หมดไฟ')
  assert.equal(bodies[0].generationConfig.thinkingConfig.thinkingLevel, 'low')
  assert.equal(bodies.length, 2)
})

test('400 ครั้งที่สอง (ไม่ได้มาจาก thinking) ส่ง error กลับตามเดิม', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{"error":{"message":"bad"}}', { status: 400 }))
  const res = await analyzeText('x', { GEMINI_API_KEY: 'k' })
  assert.equal(res.status, 502)
})
