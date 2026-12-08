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

## โครงสร้าง

- `src/App.jsx` — หน้าหลัก
- `src/components/Journal.jsx` — หน้าเขียนบันทึก
- `src/lib/storage.js` — บันทึก/อ่านข้อมูลจาก localStorage
- `src/index.css` — สีและสไตล์ทั้งหมด

## แผน

1. [x] ตั้งโปรเจกต์ React + Vite
2. [x] หน้า Journal บันทึกลง localStorage
3. [ ] เชื่อม Gemini API วิเคราะห์อารมณ์
4. [ ] ระบบบอส
5. [ ] เควส / สกิล
6. [ ] ต่อสู้แบบ turn-based
7. [ ] สถิติรายสัปดาห์ + ตกแต่งดีไซน์
