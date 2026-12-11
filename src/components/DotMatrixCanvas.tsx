import { useEffect, useRef } from 'react'
import type { Theme } from '../lib/theme'

interface DotMatrixCanvasProps {
  theme: Theme
  subtle?: boolean
  interactiveClicks?: boolean
}

export function triggerDotRipple(x: number, y: number) {
  window.dispatchEvent(new CustomEvent('sj:dot-ripple', { detail: { x, y } }))
}

export function DotMatrixCanvas({
  theme,
  subtle = false,
  interactiveClicks = true,
}: DotMatrixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const themeRef = useRef<Theme>(theme)
  themeRef.current = theme

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cw = 0
    let ch = 0
    let dpr = 1
    let rafId: number | null = null

    const cursor = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false }
    const ripples: { x: number; y: number; start: number; duration: number }[] = []

    const draw = (now: number, forceStatic = false) => {
      ctx.clearRect(0, 0, cw, ch)
      const isDark = themeRef.current === 'dark'
      const rgb = isDark ? '255,255,255' : '15,15,15'
      const baseAlpha = subtle ? (isDark ? 0.065 : 0.075) : isDark ? 0.11 : 0.12
      const gap = 28
      const radius = subtle ? 135 : 155

      if (cursor.active) {
        if (cursor.sx < -5000) {
          cursor.sx = cursor.x
          cursor.sy = cursor.y
        } else {
          cursor.sx += (cursor.x - cursor.sx) * 0.18
          cursor.sy += (cursor.y - cursor.sy) * 0.18
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].start > ripples[i].duration) ripples.splice(i, 1)
      }

      const cx = cw / 2
      const cy = subtle ? ch * 0.25 : ch / 2
      const maxDist = Math.hypot(cx, subtle ? ch * 0.65 : cy) || 1
      const offsetX = (((cw % gap) + gap) / 2) % gap
      const offsetY = (((ch % gap) + gap) / 2) % gap

      for (let y = offsetY; y < ch; y += gap) {
        for (let x = offsetX; x < cw; x += gap) {
          const edgeFade = subtle
            ? Math.max(0, 1 - Math.pow(y / (ch * 0.72), 1.6)) *
              (1 - Math.pow(Math.abs(x - cx) / (cw * 0.62), 2.1) * 0.6)
            : 1 - Math.pow(Math.hypot(x - cx, y - cy) / maxDist, 2.2) * 0.72

          if (edgeFade <= 0.01) continue

          let px = x
          let py = y
          let r = 1.0
          let alpha = baseAlpha * edgeFade

          if (!reduced && cursor.active) {
            const dx = x - cursor.sx
            const dy = y - cursor.sy
            const dist = Math.hypot(dx, dy)
            if (dist < radius && dist > 0.001) {
              const t = 1 - dist / radius
              const smooth = t * t * (3 - 2 * t)
              const push = smooth * (subtle ? 3.5 : 5.2)
              px += (dx / dist) * push
              py += (dy / dist) * push
              r += smooth * (subtle ? 0.55 : 0.85)
              alpha += smooth * (subtle ? 0.12 : isDark ? 0.24 : 0.22)
            }
          }

          if (!reduced && ripples.length > 0) {
            for (let k = 0; k < ripples.length; k++) {
              const rp = ripples[k]
              const prog = (now - rp.start) / rp.duration
              const waveR = prog * 460
              const dist = Math.hypot(x - rp.x, y - rp.y)
              const band = Math.abs(dist - waveR)
              if (band < 48) {
                const env = (1 - band / 48) * (1 - prog)
                r += env * 1.15
                alpha += env * (isDark ? 0.28 : 0.24)
                if (dist > 0.001) {
                  px += ((x - rp.x) / dist) * env * 4.5
                  py += ((y - rp.y) / dist) * env * 4.5
                }
              }
            }
          }

          ctx.fillStyle = `rgba(${rgb},${Math.min(0.65, alpha).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(px, py, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const settled =
        !cursor.active ||
        (Math.abs(cursor.x - cursor.sx) < 0.2 && Math.abs(cursor.y - cursor.sy) < 0.2)

      if (!forceStatic && (!settled || ripples.length > 0)) {
        rafId = requestAnimationFrame(draw)
      } else {
        rafId = null
      }
    }

    const kick = () => {
      if (rafId === null) rafId = requestAnimationFrame(draw)
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cw = window.innerWidth
      ch = window.innerHeight
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(performance.now(), true)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      cursor.active = true
      cursor.x = e.clientX
      cursor.y = e.clientY
      kick()
    }

    const onLeave = () => {
      cursor.active = false
      cursor.sx = -9999
      cursor.sy = -9999
      kick()
    }

    const onDown = (e: PointerEvent) => {
      if (!interactiveClicks || reduced) return
      const target = e.target as HTMLElement | null
      if (target?.closest('a, button, input, [role="dialog"]')) return
      ripples.push({ x: e.clientX, y: e.clientY, start: performance.now(), duration: 920 })
      kick()
    }

    const onCustomRipple = (e: Event) => {
      if (reduced) return
      const detail = (e as CustomEvent<{ x: number; y: number }>).detail
      if (!detail) return
      ripples.push({ x: detail.x, y: detail.y, start: performance.now(), duration: 920 })
      kick()
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('sj:dot-ripple', onCustomRipple)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('sj:dot-ripple', onCustomRipple)
    }
  }, [subtle, interactiveClicks])

  // Redraw immediately on theme switch
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    window.dispatchEvent(new Event('resize'))
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
