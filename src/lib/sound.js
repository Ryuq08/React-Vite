// เสียงในเกม: เอฟเฟกต์สร้างด้วย Web Audio (ไม่มีไฟล์), เพลงเป็นไฟล์ใน public/music/ (ไม่มีไฟล์ = เงียบเฉย ๆ)
const KEY = 'moodquest.muted'
let ctx = null
let muted = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1'
let music = null // { name, audio }

export const isMuted = () => muted

export function setMuted(value) {
  muted = value
  localStorage.setItem(KEY, value ? '1' : '0')
  if (!music) return
  if (muted) music.audio.pause()
  else music.audio.play().catch(() => {})
}

// โน้ตหนึ่งตัว: type = รูปคลื่น, from/to = ความถี่เริ่ม/จบ (Hz), at = เริ่มหลังกี่วินาที
function tone(type, from, to, dur, vol = 0.15, at = 0) {
  const t = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + dur)
}

// เสียงซ่า ๆ สั้น ๆ (ตอนตีโดน)
function noise(dur, vol = 0.2) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const src = ctx.createBufferSource()
  const gain = ctx.createGain()
  gain.gain.value = vol
  src.buffer = buf
  src.connect(gain).connect(ctx.destination)
  src.start()
}

const notes = (type, freqs, step, vol) => freqs.forEach((f, i) => tone(type, f, f, step * 1.2, vol, i * step))

const SFX = {
  hit: () => { noise(0.08); tone('square', 220, 80, 0.12, 0.12) },
  crit: () => { noise(0.12, 0.25); tone('square', 220, 70, 0.15, 0.14); tone('square', 880, 1320, 0.12, 0.08, 0.05) },
  miss: () => tone('triangle', 300, 150, 0.15, 0.12),
  heal: () => notes('sine', [523, 659, 784], 0.08, 0.15),
  buff: () => tone('square', 440, 880, 0.2, 0.08),
  hurt: () => tone('sawtooth', 160, 60, 0.18, 0.12),
  win: () => notes('square', [523, 659, 784, 1047], 0.1, 0.08),
  lose: () => notes('triangle', [392, 330, 262, 196], 0.18, 0.15),
  quest: () => notes('square', [784, 1175], 0.07, 0.07),
  levelUp: () => notes('square', [523, 659, 784, 1047, 1319], 0.07, 0.08),
}

export function sfx(name, delayMs = 0) {
  if (muted || !SFX[name] || typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  if (delayMs) setTimeout(() => sfx(name), delayMs)
  else SFX[name]()
}

// เปลี่ยนเพลงพื้นหลัง: name = 'lobby' | 'battle' (ไฟล์ /music/<name>.mp3)
export function playMusic(name) {
  if (music?.name === name) return
  music?.audio.pause()
  const audio = new Audio(`/music/${name}.mp3`)
  audio.loop = true
  audio.volume = 0.35
  music = { name, audio }
  if (muted) return
  // browser ไม่ให้เล่นเสียงก่อนผู้เล่นแตะจอ: ถ้าโดนบล็อก รอแตะครั้งแรกแล้วเล่นใหม่
  audio.play().catch(() => {
    const retry = () => { if (music?.audio === audio && !muted) audio.play().catch(() => {}) }
    window.addEventListener('pointerdown', retry, { once: true })
  })
}
