// Original pixel landscape. Render once with npm run art, ship as a small static PNG.
import { PNG } from 'pngjs'
import { writeFileSync } from 'node:fs'

const width = 760,
  height = 330,
  sx = 554,
  sy = 143,
  water = 230
const png = new PNG({ width, height })
let seed = 7841
function rand(n = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return (seed / 2 ** 32) * n
}
const int = (n) => Math.floor(rand(n))
const clamp = (x) => Math.max(0, Math.min(x, 1))
const rgb = (hex) => [hex >> 16, (hex >> 8) & 255, hex & 255]
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t)))
function dot(x, y, color, alpha = 1) {
  x = Math.round(x)
  y = Math.round(y)
  if (x < 0 || x >= width || y < 0 || y >= height) return
  const idx = (x + y * width) * 4
  const c = typeof color === 'number' ? rgb(color) : color
  for (let i = 0; i < 3; i++)
    png.data[idx + i] = Math.round(c[i] * alpha + (1 - alpha) * png.data[idx + i])
  png.data[idx + 3] = 255
}
function bar(x, y, w, c, a) {
  for (let i = 0; i < w; i++) dot(x + i, y, c, a)
}
function gradient(stops, v) {
  for (let i = 1; i < stops.length; i++) {
    const [x, a] = stops[i - 1],
      [y, b] = stops[i]
    if (v <= y) return mix(rgb(a), rgb(b), (v - x) / (y - x))
  }
  return rgb(stops.at(-1)[1])
}

// Twilight, then a disk of sunlight with narrow bands of haze.
const sky = [
  [0, 0x0b0d16],
  [54, 0x26243e],
  [102, 0x74425b],
  [136, 0xdb6461],
  [167, 0xff925e],
  [201, 0xffcf7d],
]
for (let y = 0; y < height; y++) {
  const base = gradient(sky, y)
  for (let x = 0; x < width; x++) {
    const d = Math.hypot(x - sx, y - sy)
    const haze = Math.exp((-d * d) / 16300)
    const c = mix(base, rgb(0xff9a49), haze * 0.88)
    const glow = mix(c, rgb(0xffdf75), Math.exp((-d * d) / 2800) * 0.92)
    dot(x, y, d <= 33.5 ? mix(rgb(0xffffd8), rgb(0xffdd82), (y - 127) / 43) : glow)
  }
}
for (let i = 0; i < 230; i++) {
  const x = int(width),
    y = 1 + int(111)
  const a = (0.2 + rand(0.8)) * (1 - y / 133)
  if (i % 15 === 0) {
    bar(x - 1, y, 3, 0xffce9a, a * 0.67)
    dot(x, y - 1, 0xffdcaf, a * 0.75)
    dot(x, y + 1, 0xffdcaf, a * 0.75)
  }
  dot(x, y, 0xfff5dd, a)
}
for (const [x, y, n] of [
  [463, 51, 44],
  [621, 74, 20],
]) {
  for (let i = 0; i < n; i++) dot(x + i, y - Math.floor(i * 0.43), 0xffdbaf, 0.86 * (1 - i / n) ** 2)
}
// Wind-stretched clouds, edged in light.
function cloud(cx, cy, span, depth) {
  const base = gradient(sky, cy)
  for (let k = 0; k < 9; k++) {
    const center = cx + (rand() - 0.5) * span * 0.83,
      r = span * (0.07 + rand(0.25))
    const h = rand(depth),
      bottom = cy + int(3)
    for (let y = 0; y < h; y++) {
      const w = Math.floor(r * (1 - y / h) ** 0.65 + rand(4))
      const color = mix(base, rgb(0x522e4b), 0.22 + (y / h) * 0.27)
      bar(center - w + y * 1.6, bottom - y, w * 2, color, 0.75)
      if (y === 0) bar(center - w - 5, bottom + 1, w * 1.9, 0xff9960, 0.5)
    }
  }
  for (let i = 0; i < 11; i++)
    bar(cx - span * 0.74 + rand(span * 1.35), cy + 2 + int(5), rand(span * 0.2), 0xffb071, rand(0.58))
}
for (const args of [
  [384, 94, 144, 12],
  [688, 86, 114, 11],
  [648, 114, 78, 6],
  [449, 122, 110, 9],
  [367, 148, 216, 9],
  [690, 147, 175, 11],
])
  cloud(...args)
for (let i = 0; i < 36; i++) bar(440 + int(188), 142 + int(36), int(49), 0xffb358, rand(0.65))

// Subdivide each ridge and light the slopes that face the sun.
function ridge(points, roughness) {
  const path = []
  function split(x, y, u, v) {
    if (u - x <= 1) {
      path[x] = Math.round(y)
      return
    }
    const m = (x + u) >> 1
    const h = (y + v) * 0.5 + (rand() - 0.5) * Math.pow(u - x, 0.78) * roughness
    split(x, y, m, h)
    split(m, h, u, v)
  }
  for (let i = 1; i < points.length; i++) split(...points[i - 1], ...points[i])
  return path
}
function mountains(points, dark, light, edge, base) {
  const r = ridge(points, 1.43)
  for (let x = 0; x < width; x++) {
    const facing = x < sx ? 1 : -1
    const glow = Math.exp(-(((x - sx) / 122) ** 2))
    const rock = mix(rgb(dark), rgb(light), glow)
    for (let y = r[x]; y < water; y++) {
      const depth = y - r[x]
      const j = Math.round(x - facing * depth * 0.64)
      const lit = (r[j + facing * 5] - r[j - facing * 3]) * 0.13
      const shade = clamp(lit + rand(0.26) - depth * 0.017)
      const c = mix(rock, rgb(edge), shade * (0.66 + 0.3 * glow))
      dot(x, y, mix(c, rgb(base), 0.78 * clamp((y - r[x]) / (water - r[x]))))
    }
  }
}
mountains(
  [
    [0, 160],
    [290, 117],
    [408, 159],
    [467, 135],
    [520, 181],
    [559, 190],
    [613, 154],
    [638, 132],
    [669, 151],
    [760, 100],
  ],
  0x663b57,
  0xfa8355,
  0xffbd72,
  0xff9864,
)
mountains(
  [
    [0, 80],
    [300, 119],
    [373, 163],
    [410, 131],
    [502, 188],
    [545, 211],
    [567, 207],
    [604, 190],
    [654, 155],
    [677, 141],
    [697, 154],
    [760, 103],
  ],
  0x392d4a,
  0xd45b54,
  0xf27a56,
  0xeb7059,
)
mountains(
  [
    [0, 105],
    [282, 131],
    [363, 158],
    [416, 184],
    [462, 181],
    [532, 218],
    [586, 225],
    [659, 183],
    [703, 172],
    [760, 133],
  ],
  0x211e37,
  0x883951,
  0xb85456,
  0xb55256,
)

// Lake and broken reflection.
for (let y = water; y < height; y++) {
  const t = (y - water) / 90
  for (let x = 0; x < width; x++) {
    const dist = Math.abs(x - sx)
    const c = mix(rgb(0x2b2240), rgb(0xf16a51), clamp(1 - dist / 116 - t * 0.64))
    dot(x, y, mix(c, rgb(0xffb359), clamp(1 - dist / 39 - t * 0.75)))
  }
  for (let i = 0; i < 66; i++) {
    bar(331 + rand(412), y, 1 + rand(7 + t * 20), i % 3 ? 0x241f3c : 0xff8c61, rand(0.46))
  }
  for (let k = 0; k < 6; k++) {
    const w = rand(18) + 1
    bar(sx - w * 0.5 + (rand() - 0.5) * (29 + t * 51), y, w, 0xffde78, rand() * (1.3 - t))
  }
}
function pine(x, y, h, c) {
  const crown = y - h
  for (let j = 0; j < h; j++) {
    const r = Math.floor(0.011 * h)
    bar(x - r, crown + j, 1 + r * 2, c)
    if (j > h * 0.88 || (j > 3 && rand() < 0.16)) continue
    const w = j * (0.11 + rand(0.15))
    for (let s = -1; s <= 1; s += 2) {
      const n = w * (0.62 + rand(0.57))
      for (let k = 0; k < n; k++) {
        const b = crown + j + Math.floor(0.67 * k + rand(2))
        dot(x + s * k, b, c)
        dot(x + s * k, b + 1, c)
        if (rand() < 0.44) dot(x + s * k, b + 2, c)
      }
    }
  }
}
function woodland(points, c, h, floor) {
  const path = ridge(points, 0.59)
  for (let x = 0; x < width; x++) {
    const y = path[x]
    const bottom = typeof floor === 'function' ? floor(x) : floor
    if (y >= bottom) continue
    // Keep the channel through the middle of the lake open.
    if (floor === 231 && x > 531 && x < 575) continue
    if (floor === 236 && x > 507 && x < 607) continue
    if (typeof floor === 'function' && x > 454 && x < 633) continue
    for (let j = y; j < bottom; j++) dot(x, j, c)
    if (rand() < 0.52)
      pine(x, Math.min(y + 2, bottom - 1), Math.min(bottom - y + 3, (0.2 + rand(0.9)) * h), c)
  }
}
woodland(
  [
    [0, 116],
    [340, 160],
    [448, 198],
    [532, 233],
    [570, 235],
    [623, 217],
    [760, 163],
  ],
  0x492440,
  9,
  231,
)
woodland(
  [
    [0, 166],
    [337, 175],
    [435, 221],
    [489, 228],
    [521, 242],
    [616, 240],
    [705, 201],
    [760, 178],
  ],
  0x291b33,
  16,
  236,
)
woodland(
  [
    [0, 130],
    [262, 158],
    [346, 208],
    [419, 236],
    [492, 260],
    [621, 261],
    [680, 235],
    [760, 183],
  ],
  0x171427,
  31,
  (x) => 246 + Math.floor(Math.sin(x * 0.1) * 1.5),
)
woodland(
  [
    [0, 150],
    [301, 189],
    [375, 244],
    [486, 283],
    [531, 325],
    [610, 307],
    [690, 247],
    [760, 200],
  ],
  0x100f1b,
  46,
  height,
)
for (const p of [
  [339, 264, 93],
  [365, 263, 61],
  [394, 262, 43],
  [691, 257, 89],
  [735, 247, 153],
  [759, 241, 113],
  [712, 251, 70],
])
  pine(...p, 0x0e0d16)
// Foreground rocky ledge.
const land = ridge(
  [
    [0, 212],
    [345, 260],
    [439, 280],
    [523, 323],
    [571, 307],
    [603, 271],
    [618, 257],
    [665, 255],
    [733, 233],
    [760, 239],
  ],
  0.74,
)
for (let x = 0; x < width; x++) {
  const y = land[x]
  for (let j = y; j < height; j++) dot(x, j, 0x0a0b11)
  if (x > 590 && x < 696) {
    bar(x, y, 1, 0xff7846, rand(0.59))
    if (rand() < 0.4) for (let i = 0; i < rand(7); i++) dot(x - Math.floor(i * 0.5), y - i, 0x100d18)
  }
}
for (const p of [
  [291, 284, 101],
  [317, 290, 126],
  [356, 293, 85],
  [400, 294, 65],
  [432, 304, 39],
  [699, 264, 113],
  [739, 272, 196],
  [760, 270, 99],
])
  pine(...p, 0x0a0b11)
for (let i = 0; i < 122; i++) {
  const x = int(width),
    y = height - int(52)
  bar(x, y, int(21), 0x44304a, rand(0.35))
}
// A little cat watching the sunset.
const cat = [
  '..o...........o',
  '..os.........ss',
  '..oos.......sss',
  '..ossssssssssss',
  '..ossssssssssss',
  '.osssssssssssss',
  '.osssssssssssss',
  '.osssssssssssss',
  '..osssssssssss',
  '...osssssssss',
  '....rrrrrrrrr',
  '...rrroooorrrs',
  '..rr.osssssssss',
  '.rr..ossssssssss',
  '....osssssssssss',
  '...osssssssssssss',
  '...ossssssssssssss',
  '..osssssssssssssss',
  '..osssssssssssssss',
  '..osssssssssssssss....sssss',
  '.ossssssssssssssss...sssssss',
  '.osssssssssssssssssssss...ss',
  '.ossssssssssssssssssss...sss',
  'sssssssssssssssssssss....ss',
  'ssssssssssssssssssss',
  'ssssssssssssssssssss',
]
cat.forEach((row, y) =>
  [...row].forEach((c, x) => {
    if (c !== '.') dot(x + 632, y + land[640] - 24, { o: 0xffb251, s: 0x0a0b11, r: 0xe74d30 }[c])
  }),
)
for (const [x, y, n] of [
  [594, 123, 1],
  [605, 119, 2],
  [614, 132, 1],
  [480, 154, 1],
]) {
  for (let j = -3 * n; j <= 3 * n; j++) dot(x + j, y + Math.floor((3 * n - Math.abs(j)) * 0.5), 0x472138)
}
writeFileSync('scripts/art/dusk.png', PNG.sync.write(png))
