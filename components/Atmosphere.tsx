import { motionEvent, pausedMotion } from './Motion'
import { useEffect, useRef } from 'react'

// Animate only while the surface is visible. Positions are normalized to survive resizes.
export function Atmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext('2d')
    if (!el || !ctx || !el.parentElement) return
    const host = el.parentElement,
      media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      visible = false,
      last = 0,
      time = 0,
      w = 1,
      h = 1
    const cursor = { x: -2000, y: -2000 }
    const points = Array.from({ length: 52 }, (_, i) => ({
      x: ((i * 73 + 11) % 101) / 101,
      y: ((i * 43 + 19) % 103) / 103,
      phase: i * 2.399,
    }))
    function draw(now: number) {
      frame = 0
      if (!visible || document.hidden) return
      const still = pausedMotion()
      if (now - last >= 32 || still) {
        time += still ? 0 : Math.min(now - last, 40) / 1000
        last = now
        ctx!.clearRect(0, 0, w, h)
        const pts = points.slice(0, w < 650 ? 24 : 52).map((p) => ({
          x: p.x * w + Math.sin(time * 0.14 + p.phase) * 11,
          y: p.y * h + Math.cos(time * 0.12 + p.phase) * 9,
        }))
        if (!still)
          for (const p of pts) {
            const dx = cursor.x - p.x,
              dy = cursor.y - p.y
            const distance = Math.max(1, Math.hypot(dx, dy))
            const influence =
              Math.max(0, 1 - distance / 150) * (distance < 43 ? -15 : 9)
            p.x += (dx / distance) * influence
            p.y += (dy / distance) * influence
          }
        pts.forEach((p, i) => {
          const near = Math.max(
            0,
            1 - Math.hypot(p.x - cursor.x, p.y - cursor.y) / 145,
          )
          ctx!.fillStyle = 'rgba(88,225,235,' + (0.38 + near * 0.6) + ')'
          ctx!.beginPath()
          ctx!.arc(p.x, p.y, 1 + near * 1.8, 0, 7)
          ctx!.fill()
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j],
              d = Math.hypot(p.x - q.x, p.y - q.y)
            if (d > 162) continue
            ctx!.strokeStyle =
              'rgba(75,194,220,' + (1 - d / 162) * (0.34 + near * 0.4) + ')'
            ctx!.beginPath()
            ctx!.moveTo(p.x, p.y)
            ctx!.lineTo(q.x, q.y)
            ctx!.stroke()
            if ((i + j) % 9 === 0) {
              const t = (time * 0.11 + i * 0.13) % 1
              ctx!.fillRect(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 2, 2)
            }
          }
        })
      }
      if (!still) frame = requestAnimationFrame(draw)
    }
    function start() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    }
    function resize() {
      const rect = host.getBoundingClientRect()
      w = rect.width
      h = rect.height
      const dpr = Math.min(devicePixelRatio, 1.5)
      el!.width = Math.round(w * dpr)
      el!.height = Math.round(h * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      start()
    }
    function move(e: PointerEvent) {
      const r = el!.getBoundingClientRect()
      cursor.x = e.clientX - r.left
      cursor.y = e.clientY - r.top
    }
    function leave() {
      cursor.x = -2000
      cursor.y = -2000
    }
    const ro = new ResizeObserver(resize),
      io = new IntersectionObserver((es) => {
        visible = es[0].isIntersecting
        start()
      })
    ro.observe(host)
    io.observe(host)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    window.addEventListener(motionEvent, start)
    media.addEventListener('change', start)
    document.addEventListener('visibilitychange', start)
    return () => {
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(frame)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      window.removeEventListener(motionEvent, start)
      media.removeEventListener('change', start)
      document.removeEventListener('visibilitychange', start)
    }
  }, [])
  return <canvas className="atmosphere" ref={canvas} aria-hidden="true" />
}
