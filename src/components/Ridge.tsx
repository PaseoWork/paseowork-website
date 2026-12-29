import { useEffect, useRef } from 'react'

function animate(img: HTMLImageElement, canvas: HTMLCanvasElement, samples: Uint8Array) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const step = samples[0]
  const depth = 317
  const columns = (samples.length - 1) / (depth * 2)
  if (!step || !Number.isInteger(columns)) return
  const width = columns * step
  const height = Math.round((width * img.naturalHeight) / img.naturalWidth)

  const rowHeight = step * 1.3
  const padding = Math.round(height * 0.12)
  canvas.width = width
  canvas.height = height + padding

  // Each glyph has one fixed size. Reuse the same colored glyphs at every height.
  const chars = '..:;-=+*xo%#@'
  const atlas = document.createElement('canvas')
  const tile = step * 2
  atlas.width = tile * 128
  atlas.height = tile
  const ink = atlas.getContext('2d')!
  ink.font = step * 1.62 + 'px Consolas, monospace'
  for (let i = 0; i < 128; i++) {
    const b = i / 127
    ink.fillStyle =
      'rgb(' + (11 + 184 * b * b) + ',' + (20 + 199 * b) + ',' + (35 + 220 * b ** 0.68) + ')'
    ink.fillText(chars[Math.floor(b * 12)], i * tile, step * 1.5)
  }
  const sky = ctx.createRadialGradient(
    width * 0.72,
    height * 0.42 + padding,
    0,
    width * 0.72,
    height * 0.42 + padding,
    width * 0.6,
  )
  sky.addColorStop(0, '#142242')
  sky.addColorStop(1, '#080a0e')
  const fog = ctx.createLinearGradient(0, padding, 0, padding + height * 0.55)
  fog.addColorStop(0, '#080a0e')
  fog.addColorStop(1, '#080a0e00')

  let frame = 0
  let last = -Infinity
  const start = performance.now()
  function draw(time: number) {
    frame = requestAnimationFrame(draw)
    if (time - last < 1000 / 24) return
    last = time
    const t = (time - start) / 1000
    ctx!.fillStyle = sky
    ctx!.fillRect(0, 0, width, canvas.height)
    ctx!.fillStyle = fog
    ctx!.fillRect(0, 0, width, canvas.height)
    for (let i = 0; i < columns; i++) {
      const x = i / columns
      const wave = Math.sin(x * 7 - t * 0.9)
      const ripple = Math.sin(x * 12 + t * 0.62)
      let bottom = canvas.height
      // Project terrain from front to back, exposing only the rows above the last slope.
      for (let j = 0; j < depth; j++) {
        const z = (250 - j) / 250
        const k = 1 + (i * depth + j) * 2
        const displacement = (wave * 0.07 + ripple * 0.035) * (1 - z * 0.7)
        const top = padding + (samples[k] / 128 + displacement) * height
        if (top >= bottom) continue
        const light = samples[k + 1] / 255
        const brightness = Math.max(0.035, 1 - Math.abs(z) * 1.22) * (0.18 + light * 0.83)
        const first = Math.ceil(top / rowHeight)
        for (let row = first; row * rowHeight < bottom; row++) {
          const y = row * rowHeight
          const noise = Math.sin(i * 127.1 + row * 311.7) * 0.16
          const glyph = Math.min(
            127,
            Math.round(127 * (brightness * (1 + noise) + (row === first ? 0.055 : 0))),
          )
          ctx!.drawImage(atlas, glyph * tile, 0, tile, tile, i * step, y - step * 1.5, tile, tile)
        }
        bottom = top
      }
    }
    if (!canvas.hasAttribute('data-active')) canvas.dataset.active = ''
  }
  frame = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(frame)
    delete canvas.dataset.active
    canvas.width = 0
  }
}

export function Ridge() {
  const image = useRef<HTMLImageElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const img = image.current!
    const canvas = surface.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
    let visible = false
    let request: AbortController | undefined
    let stop: (() => void) | undefined
    function update() {
      request?.abort()
      stop?.()
      stop = undefined
      if (motion.matches || !visible || !img.naturalWidth) return
      const { signal } = (request = new AbortController())
      fetch(img.currentSrc.replace(/\.webp$/, '.bin'), { signal })
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .then((data) => {
          if (data && !signal.aborted) stop = animate(img, canvas, new Uint8Array(data))
        })
        .catch(() => {
          // Keep the static landscape if the terrain data is unavailable.
        })
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(img.parentElement!)
    img.addEventListener('load', update)
    motion.addEventListener('change', update)
    return () => {
      observer.disconnect()
      img.removeEventListener('load', update)
      motion.removeEventListener('change', update)
      request?.abort()
      stop?.()
    }
  }, [])
  return (
    <div className="ridge" aria-hidden="true">
      <picture>
        <source media="(max-width: 700px)" srcSet="/ridge-phone.webp" />
        <source media="(max-aspect-ratio: 5/4)" srcSet="/ridge-tablet.webp" />
        <img
          ref={image}
          src="/ridge-desktop.webp"
          srcSet="/ridge-desktop.webp 1440w, /ridge-wide.webp 2592w"
          sizes="100vw"
          fetchPriority="high"
          alt=""
        />
      </picture>
      <canvas ref={surface} />
    </div>
  )
}
