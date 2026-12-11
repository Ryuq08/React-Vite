import { useEffect, useRef } from 'react'

// เอฟเฟกต์ pixel art จากไลบรารี pixelfx (src/vendor/pixelfx) โหลดเมื่อใช้ครั้งแรก ไม่ถ่วงหน้าแรก
const EFFECTS = {
  hit: () => import('../vendor/pixelfx/fx/impacts/hit-spark.js'),
  slash: () => import('../vendor/pixelfx/fx/melee/double-slash.js'),
  claw: () => import('../vendor/pixelfx/fx/melee/claw-swipe.js'),
  heal: () => import('../vendor/pixelfx/fx/holy/heal.js'),
  shield: () => import('../vendor/pixelfx/fx/holy/divine-shield.js'),
  charge: () => import('../vendor/pixelfx/fx/arcane/spell-charge.js'),
  firework: () => import('../vendor/pixelfx/fx/explosions/firework-burst.js'),
  levelUp: () => import('../vendor/pixelfx/fx/ui/level-up.js'),
  quest: () => import('../vendor/pixelfx/fx/ui/quest-complete.js'),
}
const core = () => import('../vendor/pixelfx/core/index.js')

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// name = ชื่อใน EFFECTS, x/y = จุดกำเนิดบนผืน width x height พิกเซล
// loop = เอฟเฟกต์วนซ้ำ ให้หยุดเองหลัง stopAfter วินาที
export default function PixelFx({ name, x, y, width = 160, height = 120, stopAfter = 1.4, onDone, className = 'pixel-fx' }) {
  const canvas = useRef(null)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })

  useEffect(() => {
    if (reducedMotion()) return done.current?.()
    let raf = 0
    let alive = true
    Promise.all([core(), EFFECTS[name]()]).then(([px, mod]) => {
      if (!alive) return
      // ตัวละครตัวแทนของ pixelfx ทำเป็นโปร่งใส เอาแค่แสง/ประกาย ไม่เอาหุ่นสีเทา
      const stand = px.stockActor(2)
      const actor = { ...stand, pixels: new Uint32Array(stand.pixels.length) }
      const fx = px.createFx(mod, { x, y, actor })
      const frame = px.createFrame(width, height)
      const ctx = canvas.current.getContext('2d')
      const img = new ImageData(width, height)
      let last = performance.now()
      let age = 0
      const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.1)
        last = now
        age += dt
        if (mod.meta.loop && age > stopAfter) fx.stop()
        fx.update(dt)
        px.clearFrame(frame)
        fx.draw(frame, 'back')
        fx.draw(frame, 'front')
        img.data.fill(0)
        px.composite(frame, img.data, null)
        ctx.putImageData(img, 0, 0)
        if (fx.done()) return done.current?.()
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [name, x, y, width, height, stopAfter])

  return <canvas ref={canvas} className={className} width={width} height={height} aria-hidden="true" />
}
