// เสียงในเกม: เอฟเฟกต์สร้างด้วย Web Audio (ไม่มีไฟล์), เพลงเป็นไฟล์ใน public/music/ (ไม่มีไฟล์ = เงียบเฉย ๆ)
const KEY = 'moodquest.volume'
// เพลงแต่ละฉาก: file = ไฟล์ใน public/music/, vol = ความดังเทียบกับแถบเสียง (ตอนสู้เบา ๆ 15%)
const TRACKS = { lobby: { file: 'lobby', vol: 0.5 }, battle: { file: 'battle', vol: 0.15 } }
let ctx = null
let volume = loadVolume() // 0-1 จากแถบปรับเสียง, 0 = ปิด
let music = null // { name, audio }

function loadVolume() {
  if (typeof localStorage === 'undefined') return 0.7
  const saved = localStorage.getItem(KEY)
  if (saved !== null) return Number(saved)
  return localStorage.getItem('moodquest.muted') === '1' ? 0 : 0.7 // เซฟเก่าที่เคยกดปิดเสียง
}

export const getVolume = () => volume

export function setVolume(value) {
  volume = value
  localStorage.setItem(KEY, String(value))
  if (!music) return
  music.audio.volume = TRACKS[music.name].vol * volume
  if (volume === 0) music.audio.pause()
  else if (music.audio.paused) music.audio.play().catch(() => {})
}

// โน้ตหนึ่งตัว: type = รูปคลื่น, from/to = ความถี่เริ่ม/จบ (Hz), at = เริ่มหลังกี่วินาที
function tone(type, from, to, dur, vol = 0.15, at = 0) {
  vol *= volume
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
  gain.gain.value = vol * volume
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
  // เสียงชนะเป็นไฟล์จริง (public/music/win.mp3) ดังตามแถบเสียง
  win: () => { const a = new Audio('/music/win.mp3'); a.volume = volume; a.play().catch(() => {}) },
  lose: () => notes('triangle', [392, 330, 262, 196], 0.18, 0.15),
  quest: () => notes('square', [784, 1175], 0.07, 0.07),
  levelUp: () => notes('square', [523, 659, 784, 1047, 1319], 0.07, 0.08),
}

export function sfx(name, delayMs = 0) {
  if (volume === 0 || !SFX[name] || typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  if (delayMs) setTimeout(() => sfx(name), delayMs)
  else SFX[name]()
}

// เปลี่ยนเพลงพื้นหลัง: name = 'lobby' | 'battle' (ไฟล์ /music/<name>.mp3)
export function playMusic(name) {
  if (music?.name === name) return
  const track = TRACKS[name]
  // ฉากใหม่ใช้ไฟล์เดิม = แค่ปรับความดัง ไม่เริ่มเพลงใหม่
  if (music && TRACKS[music.name].file === track.file) {
    music = { name, audio: music.audio }
    music.audio.volume = track.vol * volume
    return
  }
  music?.audio.pause()
  const audio = new Audio(`/music/${track.file}.mp3`)
  audio.loop = true
  audio.volume = track.vol * volume
  music = { name, audio }
  if (volume === 0) return
  // browser ไม่ให้เล่นเสียงก่อนผู้เล่นแตะจอ: ถ้าโดนบล็อก รอแตะครั้งแรกแล้วเล่นใหม่
  audio.play().catch(() => {
    const retry = () => { if (music?.audio === audio && volume > 0) audio.play().catch(() => {}) }
    window.addEventListener('pointerdown', retry, { once: true })
  })
}
