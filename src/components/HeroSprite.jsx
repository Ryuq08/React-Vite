import BossSprite from './BossSprite.jsx'
import { heroSprite } from '../lib/heroes.js'

// ฮีโร่ขยับ 4 เฟรมด้วยระบบ sprite เดียวกับบอส
export default function HeroSprite({ hero, className = 'hero' }) {
  return <BossSprite boss={{ sprite: heroSprite(hero) }} className={className} />
}
