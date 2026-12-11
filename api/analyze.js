// Server function (Vercel): รับบันทึกจากเว็บ ส่งต่อให้ Gemini แล้วคืนผลอารมณ์
// key อยู่ที่ server เท่านั้น (ตั้งใน Vercel > Settings > Environment Variables) เบราว์เซอร์ไม่เห็น
// ตอน npm run dev ไฟล์ vite.config.js เรียกฟังก์ชันเดียวกันนี้ โดยอ่าน key จาก .env
import { buildPrompt, parseMood } from '../src/lib/mood.js'

const MAX_TEXT = 2000 // กันคนส่งข้อความยาว ๆ มาเปลือง quota
export const RETRY_WAIT = [1000, 3000] // ms ที่รอก่อนลองใหม่ตอน Gemini ตอบ 503

// ตั้ง Supabase แล้ว = ต้องล็อกอินก่อนถึงใช้ AI ได้ (กันคนนอกมาใช้ quota Gemini ของเรา)
export async function isLoggedIn(authHeader, env) {
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return true // ยังไม่ได้ตั้ง Supabase ปล่อยผ่านเหมือนเดิม
  if (!authHeader?.startsWith('Bearer ')) return false
  try {
    const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: authHeader } })
    return res.ok
  } catch {
    return false
  }
}

// คืน { status, body } เพื่อให้ใช้ได้ทั้งบน Vercel และใน dev server
export async function analyzeText(text, env, authHeader) {
  if (!(await isLoggedIn(authHeader, env))) return { status: 401, body: { error: 'ต้องเข้าสู่ระบบก่อน' } }
  const key = env.GEMINI_API_KEY
  if (!key) return { status: 500, body: { error: 'server ยังไม่ได้ตั้ง GEMINI_API_KEY' } }
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) {
    return { status: 400, body: { error: `บันทึกต้องมี 1–${MAX_TEXT} ตัวอักษร` } }
  }

  const model = env.GEMINI_MODEL || 'gemini-3.5-flash'
  let res
  let fast = true
  for (let i = 0; ; i++) {
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        // คิดน้อยลง = ตอบเร็วขึ้น (เลือกอารมณ์ 1 คำไม่ต้องคิดลึก) ถ้าโมเดลไม่รองรับ (400) ลองใหม่แบบไม่ตั้ง
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(text) }] }],
          ...(fast && { generationConfig: { thinkingConfig: { thinkingLevel: 'low' } } }),
        }),
      })
    } catch {
      return { status: 502, body: { error: 'ติดต่อ Gemini ไม่ได้ ลองใหม่อีกครั้ง' } }
    }
    if (res.status === 400 && fast) {
      fast = false
      i--
      continue
    }
    // 503 = Gemini คนใช้เยอะชั่วคราว รอแป๊บแล้วลองใหม่เอง
    if (res.status !== 503 || i >= RETRY_WAIT.length) break
    await new Promise((r) => setTimeout(r, RETRY_WAIT[i]))
  }
  if (res.status === 503) return { status: 503, body: { error: 'ตอนนี้ AI คนใช้เยอะมาก รอสักครู่แล้วกดลองใหม่' } }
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
  const { status, body } = await analyzeText(text, process.env, request.headers.get('authorization'))
  return Response.json(body, { status })
}
