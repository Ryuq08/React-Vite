// ฮีโร่สำเร็จรูป 5 คลาส × 2 เพศ: เลือกครั้งเดียวตอนสร้างตัวละคร (เปลี่ยนทีหลังไม่ได้)
// รูปอยู่ใน public/heroes/<คลาส>-<m|f>.png แบบ 4 เฟรมเรียงแนวนอนเหมือนบอส
export const CLASSES = [
  { id: 'swordsman', name: 'นักดาบผู้กล้า' },
  { id: 'mage', name: 'จอมเวท' },
  { id: 'knight', name: 'อัศวินชุดเกราะ' },
  { id: 'archer', name: 'นักธนู' },
  { id: 'priest', name: 'นักบวช' },
]
export const GENDERS = [
  { id: 'm', name: 'ชาย' },
  { id: 'f', name: 'หญิง' },
]
export const NAME_MAX = 20

export const heroSprite = (hero) => `/heroes/${hero.cls}-${hero.gender}.png`
export const heroClassName = (hero) => CLASSES.find((c) => c.id === hero.cls)?.name ?? ''
// เซฟที่ข้อมูลไม่ครบ/คลาสไม่รู้จัก = ถือว่ายังไม่มีฮีโร่ ให้เลือกใหม่
export const isHero = (hero) =>
  CLASSES.some((c) => c.id === hero?.cls) && GENDERS.some((g) => g.id === hero?.gender)
