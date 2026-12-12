import { useState } from 'react'
import BossSprite from './BossSprite.jsx'

// สไลด์สอนเล่น: เปิดหลังสร้างฮีโร่ (ถามก่อน) หรือจากปุ่ม "วิธีเล่น" ในโปรไฟล์
const SLIDES = [
  { img: '/quests/gratitude.png', title: 'เขียนบันทึกอารมณ์', text: 'เล่าเรื่องวันนี้สั้น ๆ ในแท็บบันทึก แล้ว AI จะอ่านว่าวันนี้คุณรู้สึกยังไง' },
  { boss: { sprite: '/bosses/rain-wraith.png' }, title: 'อารมณ์กลายเป็นบอส', text: 'อารมณ์ที่หนักใจจะกลายเป็นบอสประจำวัน เช่น เศร้า = Rain Wraith ถ้าวันไหนอารมณ์ดีจะเป็นวันพัก' },
  { img: '/ui/body.png', title: 'ทำเควสในชีวิตจริง', text: 'ไปออกกำลังกาย ดื่มน้ำ อ่านหนังสือ ฯลฯ แล้วติ๊กเควส ได้ 10 EXP และสกิลไว้ใช้ตีบอส' },
  { img: '/ui/sword.png', title: 'ตีบอส', text: 'SKILL ใช้สกิลจากเควส · PUNCH กดตอนเข็มอยู่ตรงกลาง · SCAN เปิดการ์ดหาจุดอ่อน ตีจุดอ่อนแรง x2 · INFO ดูข้อมูลบอส' },
  { img: '/ui/sparkle.png', title: 'ชนะแล้วเลเวลอัป', text: 'ชนะบอสได้ EXP เก็บไปเลเวลอัป แพ้ก็ลองใหม่ได้ บอสจะรีเซ็ตตอนเที่ยงคืน' },
  { img: '/quests/plan.png', title: 'ดูสถิติและอันดับ', text: 'แท็บสถิติดูอารมณ์ทั้งสัปดาห์ แท็บอันดับดูคะแนนเทียบกับเพื่อน' },
]

export default function Tutorial({ ask = false, onClose }) {
  const [step, setStep] = useState(ask ? -1 : 0)
  const s = SLIDES[step]

  return (
    <div className="tutorial-backdrop">
      <div className="tutorial" role="dialog" aria-modal="true" aria-label="วิธีเล่น">
        {step === -1 ? (
          <>
            <img className="tutorial-img" src="/ui/sparkle.png" alt="" />
            <h2>ยินดีต้อนรับสู่ MoodQuest!</h2>
            <p>อยากให้สอนวิธีเล่นก่อนไหม? ดูทีหลังได้ที่ปุ่ม "วิธีเล่น" ในโปรไฟล์</p>
            <div className="tutorial-actions">
              <button className="ghost" onClick={onClose}>เล่นเองเลย</button>
              <button onClick={() => setStep(0)}>สอนเล่น</button>
            </div>
          </>
        ) : (
          <>
            {s.boss ? <BossSprite boss={s.boss} className="tutorial-img" /> : <img className="tutorial-img" src={s.img} alt="" />}
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            <div className="tutorial-dots" aria-hidden="true">
              {SLIDES.map((_, i) => <span key={i} className={i === step ? 'on' : ''} />)}
            </div>
            <div className="tutorial-actions">
              {step > 0 ? <button className="ghost" onClick={() => setStep(step - 1)}>ย้อนกลับ</button> : <button className="ghost" onClick={onClose}>ข้าม</button>}
              {step < SLIDES.length - 1
                ? <button onClick={() => setStep(step + 1)}>ถัดไป ({step + 1}/{SLIDES.length})</button>
                : <button onClick={onClose}>เริ่มเล่น!</button>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
