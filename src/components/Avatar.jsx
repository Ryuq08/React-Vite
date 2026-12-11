import { avatarPixels } from '../lib/avatar.js'

// ตัวละคร pixel art ของผู้เล่น (SVG คมชัดทุกขนาด)
export default function Avatar({ avatar, size = 48, className = 'avatar' }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
      {avatarPixels(avatar).map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.fill} />
      ))}
    </svg>
  )
}
