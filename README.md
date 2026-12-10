# MoodQuest

แอปบันทึกอารมณ์ประจำวัน + เกม RPG (โปรเจกต์จบ)
เขียนความรู้สึก → AI วิเคราะห์อารมณ์ → อารมณ์กลายเป็นบอส → ทำเควสในชีวิตจริงเพื่อเอาชนะ

## วิธีรันในเครื่อง (Windows)

ต้องมี [Node.js](https://nodejs.org) (เวอร์ชัน LTS) และ Git

```bash
git clone https://github.com/Ryuq08/React-Vite.git
cd React-Vite
npm install
npm run dev
```

แล้วเปิด http://localhost:5173

### ตั้งค่า Gemini API key

1. ขอ key ฟรีที่ https://aistudio.google.com/apikey
2. สร้างไฟล์ `.env` (ดูตัวอย่างใน `.env.example`) ใส่ `GEMINI_API_KEY=key ของเรา`
3. ห้าม commit ไฟล์ `.env` (อยู่ใน `.gitignore` แล้ว)

key อยู่ฝั่ง server เท่านั้น: เว็บเรียก `/api/analyze` แล้ว server ถาม Gemini ต่อ (ตอน dev คือ `vite.config.js`, บนเว็บจริงคือ Vercel)

### ตั้งค่าล็อกอิน (Supabase)

ไม่ตั้งก็ได้ แอปจะเก็บข้อมูลในเครื่องเหมือนเดิม

1. สร้าง project ที่ https://supabase.com แล้วกด **Connect** ก๊อป Project URL กับ publishable key
2. ใส่ใน `.env` และใน Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
3. **SQL Editor** → วางไฟล์ `supabase/schema.sql` → Run (สร้างตาราง `saves` + สิทธิ์ให้เห็นแค่ของตัวเอง)
4. **Authentication → URL Configuration**: Site URL = ลิงก์ Vercel, เพิ่ม `http://localhost:5173` ใน Redirect URLs

ตั้งแล้ว `/api/analyze` จะรับเฉพาะคนที่ล็อกอิน (กันคนนอกใช้ quota Gemini)

### เอาขึ้นเว็บ (Vercel)

1. สมัคร https://vercel.com ด้วยบัญชี GitHub แล้วกด **Add New → Project** เลือก repo นี้
2. ใน **Environment Variables** ใส่ `GEMINI_API_KEY` = key ของเรา แล้วกด **Deploy**
3. ทุกครั้งที่ merge เข้า `main` เว็บจะอัปเดตเอง

## โครงสร้าง

- `src/App.jsx` — หน้าหลัก
- `src/components/Journal.jsx` — หน้าเขียนบันทึก
- `src/lib/storage.js` — บันทึก/อ่านข้อมูล (บันทึก, EXP, เควส) จาก localStorage
- `src/lib/gemini.js` — ส่งบันทึกไปที่ `/api/analyze`
- `src/lib/mood.js` — รายชื่ออารมณ์, prompt, อ่านผลจาก AI (ใช้ทั้งเว็บและ server)
- `api/analyze.js` — server function ที่ถือ key แล้วเรียก Gemini (เช็คล็อกอินก่อน)
- `src/Root.jsx` — เช็คล็อกอิน โหลด/บันทึกเซฟขึ้น Supabase
- `src/components/Auth.jsx` — หน้าสมัคร / เข้าสู่ระบบ / ลืมรหัส
- `src/lib/supabase.js` — เชื่อม Supabase
- `supabase/schema.sql` — ตาราง + สิทธิ์ (รันใน SQL Editor)
- `src/lib/bosses.js` — ข้อมูลบอสและวิธีคำนวณบอสของวันนี้
- `src/components/BossCard.jsx` — การ์ดบอสบนสุดของหน้า
- `src/lib/quests.js` — เควส 9 อัน + สกิล + EXP/เลเวล
- `src/components/QuestList.jsx` — รายการเควสพร้อมปุ่มเช็ค
- `src/lib/battle.js` — ตรรกะการต่อสู้ turn-based
- `src/components/Battle.jsx` — หน้าต่อสู้
- `src/lib/stats.js` — คำนวณสถิติ 7 วัน
- `src/components/Stats.jsx` — หน้าสถิติ (แท็บ "สถิติ")
- `src/index.css` — สีและสไตล์ทั้งหมด

## แผน

1. [x] ตั้งโปรเจกต์ React + Vite
2. [x] หน้า Journal บันทึกลง localStorage
3. [x] เชื่อม Gemini API วิเคราะห์อารมณ์
4. [x] ระบบบอส
5. [x] เควส / สกิล
6. [x] ต่อสู้แบบ turn-based
7. [ ] สถิติรายสัปดาห์ (เสร็จแล้ว) + ตกแต่งดีไซน์

## กติกาเกม

- เลเวลสูงสุด 20: ทุกเลเวล เลือด +20, ดาเมจ +5%, ได้ฉายาใหม่ที่ LV.1, 3, 5, 10, 15, 20
- บอสโตตามเลเวลเรา: HP +10%, พลังโจมตี +2 ต่อเลเวล
- Rank บอส: Normal (LV.1–4), Growing (5–9, ฟื้นเลือดได้ 1 ครั้ง), Mature (10–14, + คลั่งตอนเลือดต่ำ), Nightmare (15–20, + ตีแรงขึ้น 20%)
- อารมณ์เดิมติดกันหลายวัน บอส HP +15% ต่อวัน
- ชนะ = +50 EXP, แพ้ = สู้ใหม่ได้ แต่สกิลที่ใช้ไปแล้วหายไป
