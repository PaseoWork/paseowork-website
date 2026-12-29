import { useEffect, useState, type RefObject } from 'react'
import LiquidGlass from 'liquid-glass-react'

// Keep the interactive content in the pre-rendered page. The library reads
// navigator during render, so only mount its decorative layer after hydration.
export function GlassLayer({
  surface,
  desktopOnly = false,
}: {
  surface: RefObject<HTMLElement | null>
  desktopOnly?: boolean
}) {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    if (!CSS.supports('backdrop-filter', 'blur(1px)')) return
    const fallback = matchMedia(
      '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)' +
        (desktopOnly ? ', (max-width: 900px)' : ''),
    )
    const update = () => setEnabled(!fallback.matches)
    update()
    fallback.addEventListener('change', update)
    return () => fallback.removeEventListener('change', update)
  }, [desktopOnly])

  if (!enabled) return null
  return (
    <div className="glass-layer" aria-hidden="true">
      <LiquidGlass
        mouseContainer={surface}
        style={{ position: 'absolute', top: '50%', left: '50%', width: '100%', height: '100%' }}
        padding="0"
        displacementScale={46}
        blurAmount={0.0625}
        saturation={145}
        aberrationIntensity={1.5}
        elasticity={0.08}
      >
        {null}
      </LiquidGlass>
    </div>
  )
}
