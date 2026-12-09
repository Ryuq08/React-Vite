// ส่งบันทึกไปให้ server (/api/analyze) ซึ่งจะถาม Gemini ต่อ แล้วได้ผลอารมณ์กลับมา
// เบราว์เซอร์ไม่ถือ key เลย เลยเอาขึ้นเว็บจริงได้อย่างปลอดภัย
export async function analyzeMood(text) {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `server ตอบกลับ error ${res.status}`)
  return data
}
