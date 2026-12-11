// ตัวละคร pixel art 16x16: วาดจากตาราง ตัวอักษร 1 ตัว = 1 พิกเซล ('.' = โปร่งใส)
// วาดซ้อนกัน: ตัว -> ชุด -> หน้า -> ผม (ชั้นหลังทับชั้นก่อน)

const BODY = [
  '................',
  '................',
  '....oooooooo....',
  '...ossssssssso..',
  '..osssssssssso..',
  '..osssssssssso..',
  '..osssssssssso..',
  '..osssssssssso..',
  '..osssssssssso..',
  '...oSssssssSo...',
  '....oooooooo....',
  '......oSSo......',
  '..occccsscccco..',
  '..oCccccccccCo..',
  '..oCccccccccCo..',
  '..oooooooooooo..',
]

export const HAIRS = [
  {
    id: 'short', name: 'สั้น', grid: [
      '................',
      '....oo.oo.oo....',
      '...ohhohhohho...',
      '..ohhhhhhhhhho..',
      '..ohhhhhhhHhho..',
      '..ohh......hho..',
      '..oh........ho..',
    ],
  },
  {
    id: 'spiky', name: 'ชี้ฟู', grid: [
      '...o..o..o..o...',
      '..ohoohoohooho..',
      '.ohhhhhhhhhhhho.',
      '.ohhhhhhhhhhhho.',
      '..ohhhhHhhhhho..',
      '..ohh.h..h.hho..',
      '..oh........ho..',
    ],
  },
  {
    id: 'bob', name: 'บ๊อบ', grid: [
      '................',
      '....oooooooo....',
      '...ohhhhhhhho...',
      '..ohhhhhhhhhho..',
      '.ohhhhhhhhhhhho.',
      '.ohhh......hhho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohH........Hho.',
      '.ohH........Hho.',
      '.oooo......oooo.',
    ],
  },
  {
    id: 'long', name: 'ยาว', grid: [
      '................',
      '....oooooooo....',
      '...ohhhhhhhho...',
      '..ohhhhhhhhhho..',
      '.ohhhhhhhhhhhho.',
      '.ohhh......hhho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohh........hho.',
      '.ohH........Hho.',
      '.ohH........Hho.',
      '.oo..........oo.',
    ],
  },
]

// หน้า: [x, y, กว้าง, สูง, สี]
export const FACES = [
  { id: 'calm', name: 'ใจเย็น', px: [[5, 6, 1, 2, 'e'], [10, 6, 1, 2, 'e'], [7, 8, 2, 1, 'm'], [4, 8, 1, 1, 'p'], [11, 8, 1, 1, 'p']] },
  { id: 'happy', name: 'ยิ้ม', px: [[4, 7, 2, 1, 'e'], [10, 7, 2, 1, 'e'], [6, 8, 4, 1, 'm'], [7, 9, 2, 1, 'm'], [3, 8, 1, 1, 'p'], [12, 8, 1, 1, 'p']] },
  { id: 'brave', name: 'มุ่งมั่น', px: [[4, 5, 2, 1, 'o'], [10, 5, 2, 1, 'o'], [5, 6, 1, 2, 'e'], [10, 6, 1, 2, 'e'], [7, 8, 2, 1, 'm']] },
  { id: 'cool', name: 'แว่นดำ', px: [[4, 6, 3, 2, 'e'], [9, 6, 3, 2, 'e'], [7, 6, 2, 1, 'e'], [4, 6, 1, 1, 'w'], [9, 6, 1, 1, 'w'], [8, 8, 2, 1, 'm']] },
]

export const OUTFITS = [
  { id: 'tee', name: 'เสื้อยืด', px: [] },
  { id: 'hoodie', name: 'ฮู้ดดี้', px: [[3, 11, 3, 1, 'c'], [10, 11, 3, 1, 'c'], [3, 11, 1, 1, 'o'], [12, 11, 1, 1, 'o'], [6, 13, 1, 2, 'w'], [9, 13, 1, 2, 'w']] },
  { id: 'armor', name: 'เกราะ', px: [[1, 11, 4, 1, 'o'], [0, 12, 1, 2, 'o'], [1, 12, 4, 2, 'a'], [1, 14, 4, 1, 'o'], [11, 11, 4, 1, 'o'], [15, 12, 1, 2, 'o'], [11, 12, 4, 2, 'a'], [11, 14, 4, 1, 'o'], [7, 13, 2, 1, 'y']] },
  { id: 'robe', name: 'ชุดเวท', px: [[6, 12, 1, 1, 'y'], [9, 12, 1, 1, 'y'], [7, 13, 2, 2, 'y']] },
]

// [สีหลัก, สีเงา]
export const SKINS = [['#FFE0C2', '#EFC0A0'], ['#F2C394', '#D9A271'], ['#C68B5C', '#A56E45'], ['#8A573A', '#6B3F27']]
export const HAIR_COLORS = [['#2B2B3A', '#16161F'], ['#7A4A2A', '#583218'], ['#F2C94C', '#CFA22A'], ['#4C7DFF', '#2E57D1'], ['#FF7AB6', '#D9558E'], ['#EDEDF5', '#BFC0D4']]
export const OUTFIT_COLORS = [['#4C7DFF', '#2E57D1'], ['#E5484D', '#B8343A'], ['#30A46C', '#21794E'], ['#8B5CF6', '#6A3FD4'], ['#2B2B3A', '#16161F']]

export const DEFAULT_AVATAR = { hair: 'short', face: 'calm', outfit: 'tee', skin: 0, hairColor: 0, outfitColor: 0 }

const pick = (list, id) => list.find((x) => x.id === id) ?? list[0]
const color = (list, i) => list[i] ?? list[0]

// คืนพิกเซลที่ต้องวาด: [{ x, y, fill }]
export function avatarPixels(avatar) {
  const a = { ...DEFAULT_AVATAR, ...avatar }
  const [skin, skinShade] = color(SKINS, a.skin)
  const [hair, hairShade] = color(HAIR_COLORS, a.hairColor)
  const [cloth, clothShade] = color(OUTFIT_COLORS, a.outfitColor)
  const fills = {
    o: '#1E1B2E', e: '#1E1B2E', s: skin, S: skinShade, h: hair, H: hairShade, c: cloth, C: clothShade,
    m: '#B4434B', p: '#FF9AA8', w: '#FFFFFF', y: '#F2C94C', a: '#B8C0D0',
  }
  const grid = BODY.map((row) => [...row])
  const paint = (x, y, k) => { if (grid[y]?.[x] !== undefined) grid[y][x] = k }
  for (const layer of [pick(OUTFITS, a.outfit).px, pick(FACES, a.face).px]) {
    for (const [x, y, w, h, k] of layer) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) paint(x + i, y + j, k)
  }
  pick(HAIRS, a.hair).grid.forEach((row, y) => [...row].forEach((k, x) => k !== '.' && paint(x, y, k)))
  const out = []
  grid.forEach((row, y) => row.forEach((k, x) => fills[k] && out.push({ x, y, fill: fills[k] })))
  return out
}

export function randomAvatar() {
  const r = (n) => Math.floor(Math.random() * n)
  return {
    hair: HAIRS[r(HAIRS.length)].id, face: FACES[r(FACES.length)].id, outfit: OUTFITS[r(OUTFITS.length)].id,
    skin: r(SKINS.length), hairColor: r(HAIR_COLORS.length), outfitColor: r(OUTFIT_COLORS.length),
  }
}
