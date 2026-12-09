// Server function (Vercel): รับบันทึกจากเว็บ ส่งต่อให้ Gemini แล้วคืนผลอารมณ์
// key อยู่ที่ server เท่านั้น (ตั้งใน Vercel > Settings > Environment Variables) เบราว์เซอร์ไม่เห็น
// ตอน npm run dev ไฟล์ vite.config.js เรียกฟังก์ชันเดียวกันนี้ โดยอ่าน key จาก .env
import { buildPrompt, parseMood } from '../src/lib/mood.js'

const MAX_TEXT = 2000 // กันคนส่งข้อความยาว ๆ มาเปลือง quota

// คืน { status, body } เพื่อให้ใช้ได้ทั้งบน Vercel และใน dev server
export async function analyzeText(text, env) {
  const key = env.GEMINI_API_KEY
  if (!key) return { status: 500, body: { error: 'server ยังไม่ได้ตั้ง GEMINI_API_KEY' } }
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) {
    return { status: 400, body: { error: `บันทึกต้องมี 1–${MAX_TEXT} ตัวอักษร` } }
  }

  const model = env.GEMINI_MODEL || 'gemini-3.5-flash'
  let res
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(text) }] }] }),
    })
  } catch {
    return { status: 502, body: { error: 'ติดต่อ Gemini ไม่ได้ ลองใหม่อีกครั้ง' } }
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    return { status: 502, body: { error: err.error?.message || `Gemini ตอบกลับ error ${res.status}` } }
  }

  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  try {
    return { status: 200, body: parseMood(raw) }
  } catch (e) {
    return { status: 502, body: { error: e.message } }
  }
}

export async function POST(request) {
  const { text } = await request.json().catch(() => ({}))
  const { status, body } = await analyzeText(text, process.env)
  return Response.json(body, { status })
}
