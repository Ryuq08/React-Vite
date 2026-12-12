import { useEffect, useState } from 'react'

const SHOW_MS = 1000 // โชว์ใบที่มีแว่นขยายก่อนคว่ำ
const SWAP_MS = 420 // สลับที่ทีละคู่
const SWAPS = 5
const REVEAL_MS = 1100 // เปิดการ์ดทุกใบให้ดูผลก่อนไปต่อ

// สแกนจุดอ่อน: การ์ด 3 ใบ ใบไหนมีแว่นขยาย จำไว้ แล้วตามให้ทันตอนสลับ
// slots[i] = ช่องที่การ์ดใบ i อยู่ตอนนี้, การ์ดใบ 0 = ใบที่มีแว่นขยาย
export default function ScanCards({ onHit, onMiss }) {
  const [slots, setSlots] = useState([0, 1, 2])
  const [phase, setPhase] = useState('show') // show -> shuffle -> pick -> done
  const [swaps, setSwaps] = useState(0)
  const [picked, setPicked] = useState(null)

  useEffect(() => {
    if (phase === 'show') {
      const t = setTimeout(() => setPhase('shuffle'), SHOW_MS)
      return () => clearTimeout(t)
    }
    if (phase !== 'shuffle') return
    // สลับครบแล้ว รอให้การ์ดใบสุดท้ายเลื่อนเสร็จก่อนค่อยให้เลือก
    if (swaps === SWAPS) {
      const t = setTimeout(() => setPhase('pick'), SWAP_MS)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      const a = Math.floor(Math.random() * 3)
      const b = (a + 1 + Math.floor(Math.random() * 2)) % 3
      setSlots((s) => s.map((x) => (x === a ? b : x === b ? a : x)))
      setSwaps(swaps + 1)
    }, SWAP_MS)
    return () => clearTimeout(t)
  }, [phase, swaps])

  useEffect(() => {
    if (phase !== 'done') return
    const t = setTimeout(() => (picked === 0 ? onHit() : onMiss()), REVEAL_MS)
    return () => clearTimeout(t)
  }, [phase, picked, onHit, onMiss])

  function pick(card) {
    if (phase !== 'pick') return
    setPicked(card)
    setPhase('done')
  }

  const faceUp = phase === 'show' || phase === 'done'
  const cls = (card) => {
    if (phase !== 'done') return 'scan-card'
    if (card === 0) return 'scan-card good'
    return card === picked ? 'scan-card bad' : 'scan-card'
  }
  const hint = {
    show: 'จำใบที่มีแว่นขยายไว้!',
    shuffle: 'ตามให้ทัน...',
    pick: 'แว่นขยายอยู่ใบไหน?',
    done: picked === 0 ? 'เจอจุดอ่อนแล้ว!' : 'ผิดใบ! ลองใหม่เทิร์นหน้า',
  }[phase]

  return (
    <div className="mg scan-cards">
      <p className={phase === 'done' ? `box-hint ${picked === 0 ? 'good' : 'bad'}` : 'box-hint'} role="status">* {hint}</p>
      <div className="scan-table">
        {[0, 1, 2].map((card) => (
          <button
            key={card}
            className={cls(card)}
            style={{ left: `${slots[card] * 33.33}%` }}
            disabled={phase !== 'pick'}
            aria-label={`การ์ดช่อง ${slots[card] + 1}`}
            onClick={() => pick(card)}
          >
            {faceUp ? <img className="scan-icon" src={card === 0 ? '/ui/scan.png' : '/ui/wrong.png'} alt={card === 0 ? 'ถูก' : 'ผิด'} /> : '?'}
          </button>
        ))}
      </div>
    </div>
  )
}
