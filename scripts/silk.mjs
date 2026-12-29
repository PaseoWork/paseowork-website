// Continuous folded surfaces behind the devices, sampled at 2x. No runtime canvas.
import sharp from 'sharp'
const width = 2880,
  height = 1536
const { sin, cos, exp, abs, pow } = Math
const raw = { width, height, channels: 3 }
const clamp = (t) => Math.max(0, Math.min(1, t))
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const bell = (a, s) => exp(-((a / s) ** 2))
const themes = [
  {
    name: 'graphite',
    stops: [
      [26, 25, 24],
      [46, 34, 31],
      [95, 49, 35],
      [170, 75, 38],
      [246, 127, 72],
      [255, 193, 141],
      [255, 235, 207],
    ],
  },
  {
    name: 'daylight',
    stops: [
      [245, 246, 250],
      [225, 235, 251],
      [194, 217, 255],
      [150, 187, 249],
      [119, 164, 250],
      [190, 221, 255],
      [255, 255, 255],
    ],
  },
]
const data = themes.map(() => Buffer.alloc(width * height * 3))
let seed = 12
function write(i, v, amount) {
  const step = Math.min(5, Math.floor(v))
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  const noise = (seed / 4294967296 - 0.5) * 5
  for (let k = 0; k < 2; k++) {
    const scale = themes[k].stops,
      buf = data[k]
    for (let c = 0; c < 3; c++) {
      const a = scale[step][c],
        b = scale[step + 1][c]
      buf[i + c] = Math.max(
        0,
        Math.min(
          255,
          Math.round(scale[0][c] * (1 - amount) + (a + (b - a) * (v - step) + noise) * amount),
        ),
      )
    }
  }
}
for (let col = 0; col < width; col++) {
  const x = col / width
  // Height, thickness and lighting of each fold along the horizontal axis
  const folds = [
    [0.36 + 0.19 * cos(6 * x - 2.9) - 0.64 * (x - 0.65), 0.19, 1.9 * bell(x - 0.8, 0.27)],
    [0.46 + 0.22 * cos(7 * x - 3.6) - 0.52 * (x - 0.68), 0.13, 3.9 * bell(x - 0.68, 0.29)],
    [0.56 + 0.27 * cos(6 * x - 2.45) - 0.3 * (x - 0.68), 0.27, 3.6 * bell(x - 0.95, 0.3)],
    [0.58 + 0.145 * sin(8 * x - 1.2) - 0.52 * (x - 0.61), 0.17, 4.2 * bell(x - 0.84, 0.24)],
    [0.74 + 0.13 * sin(8 * x - 4.6) - 0.57 * (x - 0.71), 0.27, 5.5 * bell(x - 0.62, 0.38)],
    [0.76 + 0.115 * sin(7 * x - 4.8) - 0.82 * (x - 0.7), 0.18, 4.5 * bell(x - 0.83, 0.27)],
    [0.89 + 0.09 * cos(9 * x - 6.65) - 0.38 * (x - 0.68), 0.31, 3.4 * bell(x - 0.41, 0.3)],
  ]
  for (let row = 0; row < height; row++) {
    const y = row / height
    let light = 2.8 * bell(x - 0.76, 0.29) * bell(y - 0.48, 0.39)
    for (const [center, spread, power] of folds) {
      const d = (y - center) / spread
      if (d < -0.9) continue
      const a = abs(d)
      const rim = bell(d, 0.006) * 0.42 + bell(d, 0.057) * 0.13
      const bands = (0.024 * sin(244 * pow(1 + a, 0.64)) + 0.013 * cos(357 * a)) * exp(-1.8 * a)
      const reflected =
        power * (0.63 * exp(-4.5 * a) + 0.14 * bell(d - 0.32, 0.25) + 0.16 * exp(-1.3 * a) + rim + bands)
      light = light * (1 - smooth((d + 0.005) * 92) * 0.95) + reflected * (d < 0 ? exp(18 * d) : 1)
    }
    const amount = smooth((x - 0.16 + Math.max(0, y - 0.65) * 1.63) / 0.48) * smooth((1 - y) / 0.24)
    write((row * width + col) * 3, 6 * clamp(light / 6), amount)
  }
}
for (const [i, t] of themes.entries())
  await sharp(data[i], { raw })
    .webp({ quality: 93 })
    .toFile('scripts/art/' + t.name + '.webp')
