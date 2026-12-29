// Render the character landscape offline to keep terrain sampling off the main thread.
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

function landscape({ w, h, r }) {
  const { sin, exp, floor, min, max, abs } = Math
  function hash(x, y) {
    const s = sin(x * 127.1 + y * 311.7) * 43758.5453
    return s - floor(s)
  }
  function noise(x, y) {
    const i = floor(x),
      j = floor(y),
      u = x - i,
      v = y - j
    return (
      (1 - v) * ((1 - u) * hash(i, j) + u * hash(i + 1, j)) +
      v * ((1 - u) * hash(i, j + 1) + u * hash(i + 1, j + 1)) -
      0.5
    )
  }
  function height(x, z) {
    let a = 0
    for (let f = 6; f <= 384; f *= 2) a += (noise(x * f + 32, z * f) * 1.25) / f ** 0.84
    return (
      0.67 +
      z * 0.59 -
      0.42 * exp(-((x - 0.746 + z * 0.26) ** 2 * 30 + z * z * 13)) -
      0.165 * exp(-((x - 0.2 - z * 0.08) ** 2 * 47 + (z - 0.29) ** 2 * 19)) -
      0.105 * sin(11 * x + z * 3) * sin(6 * z + 0.25) +
      a * 0.87
    )
  }
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.width = w * r
  c.height = h * r
  g.scale(r, r)
  const cols = w < 700 ? 3 : 4,
    rows = cols * 1.3
  const field = g.createRadialGradient(w * 0.72, h * 0.42, 0, w * 0.72, h * 0.42, w * 0.6)
  field.addColorStop(0, '#142242')
  field.addColorStop(1, '#080a0e')
  g.fillStyle = field
  g.fillRect(0, 0, w, h)
  const fog = g.createLinearGradient(0, 0, 0, h * 0.55)
  fog.addColorStop(0, '#080a0e')
  fog.addColorStop(1, '#080a0e00')
  g.fillStyle = fog
  g.fillRect(0, 0, w, h)
  g.font = cols * 1.62 + 'px Consolas,monospace'
  const chars = '..:;-=+*xo%#@'
  // Store the projected height and lighting of each terrain sample before occlusion.
  const samples = new Uint8Array(1 + Math.ceil(w / cols) * 317 * 2)
  samples[0] = cols * r
  let index = 1
  for (let i = 0; i < w / cols; i++) {
    const x = w < 700 ? 0.194 + ((i * cols) / w) * 0.83 : (i * cols) / w
    let last = h
    for (let j = 250; j >= -66; j--) {
      const z = j / 250,
        y = height(x, z),
        top = Math.round((y * h) / rows) * rows
      const dx = (height(x - 0.004, z) - height(x + 0.004, z)) / 0.008
      const l = max(0.06, min(1, 0.54 + dx * 0.117)),
        d = max(0.035, 1 - abs(z) * 1.22)
      samples[index++] = Math.round(y * 128)
      samples[index++] = Math.round(l * 255)
      if (top >= last) continue
      for (let v = top; v < last; v += rows) {
        const b = min(1, d * (0.18 + l * 0.83) * (0.82 + 0.42 * hash(i, v)) + (v === top ? 0.055 : 0))
        g.fillStyle =
          'rgb(' +
          floor(11 + 184 * b * b) +
          ',' +
          floor(20 + 199 * b) +
          ',' +
          floor(35 + 220 * b ** 0.68) +
          ')'
        g.fillText(chars[floor(b * (chars.length - 1))], i * cols, v)
      }
      last = top
    }
  }

  return { image: c.toDataURL().split(',')[1], samples: Array.from(samples) }
}
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage()
  for (const [name, w, h, r] of [
    ['phone', 390, 414, 2],
    ['tablet', 880, 760, 1.5],
    ['desktop', 1440, 540, 1],
    ['wide', 1728, 640, 1.5],
  ]) {
    const { image, samples } = await page.evaluate(landscape, { w, h, r })
    await writeFile('public/ridge-' + name + '.bin', Uint8Array.from(samples))
    await sharp(Buffer.from(image, 'base64'))
      .webp({ quality: 92, effort: 5, smartSubsample: true })
      .toFile('public/ridge-' + name + '.webp')
  }
} finally {
  await browser.close()
}
