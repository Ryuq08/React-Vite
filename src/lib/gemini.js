// ส่งบันทึกไปให้ Gemini วิเคราะห์อารมณ์ แล้วได้ผลกลับมาเป็น object
// key อ่านจากไฟล์ .env (ห้ามเขียน key ลงในโค้ดตรง ๆ)
// shortcut: key อยู่ฝั่งเบราว์เซอร์ ใช้ได้แค่ทดสอบในเครื่อง ถ้าขึ้นเว็บจริงต้องย้ายไป server
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash'
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

// อารมณ์ที่แอปรู้จัก (ขั้นต่อไปแต่ละอันจะกลายเป็นบอส)
export const EMOTIONS = ['ดีใจ', 'สงบ', 'เศร้า', 'โกรธ', 'เครียด', 'กังวล', 'เหนื่อย', 'เหงา', 'กลัว']

function buildPrompt(text) {
  return `คุณคือผู้ช่วยวิเคราะห์อารมณ์จากบันทึกประจำวัน
อ่านบันทึกนี้แล้วตอบเป็น JSON อย่างเดียว ห้ามมีข้อความอื่น รูปแบบ:
{"emotion": "<หนึ่งใน ${EMOTIONS.join(', ')}>", "stress": <ตัวเลข 0-100>, "summary": "<สรุปความรู้สึกสั้น ๆ 1 ประโยค ภาษาไทย>"}

บันทึก:
"""${text}"""`
}

// AI บางทีตอบมาพร้อม ```json ... ``` เลยตัดเอาเฉพาะส่วน { ... }
export function parseMood(raw) {
  const json = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)
  const data = JSON.parse(json)
  if (!EMOTIONS.includes(data.emotion)) throw new Error(`อารมณ์ไม่รู้จัก: ${data.emotion}`)
  const stress = Math.min(100, Math.max(0, Math.round(Number(data.stress) || 0)))
  return { emotion: data.emotion, stress, summary: String(data.summary ?? '') }
}

export async function analyzeMood(text) {
  if (!API_KEY) throw new Error('ยังไม่ได้ใส่ VITE_GEMINI_API_KEY ในไฟล์ .env')

  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(text) }] }] }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error?.message || `Gemini ตอบกลับ error ${res.status}`)
  }

  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  return parseMood(raw)
}
