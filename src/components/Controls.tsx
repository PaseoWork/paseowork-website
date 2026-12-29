import { useId, useRef, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import { GlassLayer } from './GlassLayer'

export function ThemeSwitch({ zh }: { zh: boolean }) {
  function toggle() {
    const root = document.documentElement
    const theme = root.dataset.theme === 'daylight' ? 'graphite' : 'daylight'
    root.dataset.theme = theme
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--canvas').trim()
    try {
      localStorage.setItem('paseo-theme', theme)
    } catch {
      /* A blocked store only affects persistence. */
    }
  }
  return (
    <button className="theme" onClick={toggle} aria-label={zh ? '切换明暗主题' : 'Toggle theme'}>
      <Sun size={20} />
      <Moon size={20} />
    </button>
  )
}

export function Segments({
  label,
  draggable = false,
  items,
  index,
  select,
}: {
  label: string
  draggable?: boolean
  items: ReactNode[]
  index: number
  select: (index: number) => void
}) {
  const id = useId()
  const reduced = useReducedMotion()
  const surface = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLDivElement>(null)
  // Capture only drags starting on the active thumb. Plain taps and scrolling
  // in the longer gallery strips keep their native browser behavior.
  const drag = useRef<{
    pointer: number
    start: number
    offset: number
    max: number
    min: number
  } | null>(null)
  const ignoreClick = useRef(false)
  function clearDrag() {
    drag.current = null
    ref.current?.style.removeProperty('--drag')
    ref.current?.removeAttribute('data-dragging')
  }
  return (
    <div className="segment-shell" ref={surface}>
      <GlassLayer surface={surface} />
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className="segments"
        onKeyDown={(event) => {
          const n = items.length
          const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
          if (!offset) return
          event.preventDefault()
          const focused = Array.from(ref.current!.querySelectorAll('button')).indexOf(
            event.target as HTMLButtonElement,
          )
          const next = (focused + offset + n) % n
          const item = ref.current!.querySelectorAll('button')[next]
          item.focus({ preventScroll: true })
          item.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          select(next)
        }}
      >
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === index}
            onPointerDown={(e) => {
              ignoreClick.current = false
              if (!draggable || i !== index || e.button !== 0 || !e.isPrimary) return
              const button = e.currentTarget
              const row = ref.current!
              drag.current = {
                pointer: e.pointerId,
                start: e.clientX,
                offset: 0,
                min: 5 - button.offsetLeft,
                max: row.clientWidth - 5 - button.offsetLeft - button.offsetWidth,
              }
              button.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              const state = drag.current
              if (!state || state.pointer !== e.pointerId) return
              const delta = e.clientX - state.start
              if (!ignoreClick.current && Math.abs(delta) < 5) return
              ignoreClick.current = true
              state.offset = Math.min(state.max, Math.max(state.min, delta))
              ref.current!.toggleAttribute('data-dragging', true)
              ref.current!.style.setProperty('--drag', state.offset + 'px')
            }}
            onLostPointerCapture={clearDrag}
            onPointerUp={(e) => {
              const state = drag.current
              if (!state || state.pointer !== e.pointerId) return
              if (ignoreClick.current) {
                const x = e.currentTarget.offsetLeft + e.currentTarget.offsetWidth / 2 + state.offset
                const buttons = Array.from(ref.current!.querySelectorAll('button'))
                const next = buttons.findIndex((button) => button.offsetLeft + button.offsetWidth >= x)
                if (next >= 0) {
                  select(next)
                  buttons[next].focus({ preventScroll: true })
                }
              }
              clearDrag()
            }}
            onClick={(e) => {
              if (ignoreClick.current && e.detail !== 0) {
                ignoreClick.current = false
                return
              }
              if (ref.current!.scrollWidth > ref.current!.clientWidth)
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
              select(i)
            }}
          >
            {i === index && (
              <motion.span
                aria-hidden="true"
                className="selection"
                layoutId={reduced ? undefined : id}
                transition={{ type: 'spring', stiffness: 430, damping: 35 }}
              />
            )}
            {item}
          </button>
        ))}
      </div>
    </div>
  )
}
