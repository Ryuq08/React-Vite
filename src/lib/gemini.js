// ส่งบันทึกไปให้ server (/api/analyze) ซึ่งจะถาม Gemini ต่อ แล้วได้ผลอารมณ์กลับมา
// เบราว์เซอร์ไม่ถือ key เลย เลยเอาขึ้นเว็บจริงได้อย่างปลอดภัย
import { accessToken } from './supabase.js'

export async function analyzeMood(text) {
  const token = await accessToken() // ล็อกอินอยู่ = แนบ token ให้ server เช็คว่าเป็นผู้เล่นจริง
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ text }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `server ตอบกลับ error ${res.status}`)
  return data
}
