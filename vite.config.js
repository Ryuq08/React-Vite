import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { analyzeText } from './api/analyze.js'

// ตอน npm run dev ให้ /api/analyze ทำงานเหมือนบน Vercel (อ่าน key จาก .env ฝั่ง server)
function devApi(env) {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/analyze', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        let text
        try { text = JSON.parse(raw).text } catch { /* ไม่ใช่ JSON ให้ analyzeText ตอบ 400 */ }
        const { status, body } = await analyzeText(text, env, req.headers.authorization)
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(body))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // prefix '' = โหลดทุกตัวแปรใน .env (ไม่ใช่แค่ VITE_) แต่ใช้ฝั่ง server เท่านั้น ไม่ถูกส่งไปเบราว์เซอร์
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react(), devApi(env)] }
})
