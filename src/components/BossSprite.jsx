// รูปบอส: มีไฟล์ sprite (4 เฟรมเรียงแนวนอน) = ขยับแบบ pixel art, ไม่มี = ใช้ emoji เดิม
export default function BossSprite({ boss, className }) {
  if (!boss.sprite) return <span className={className} aria-hidden="true">{boss.icon}</span>
  return (
    <span className={className} aria-hidden="true">
      <span className="sprite" style={{ backgroundImage: `url(${boss.sprite})` }} />
    </span>
  )
}
