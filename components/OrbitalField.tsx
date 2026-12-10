import { useEffect, useRef } from 'react'
import { motionEvent, pausedMotion } from './Motion'

// Orthographic projection of a rotating, tilted coordinate mesh; only the visible hemisphere is drawn.
export function OrbitalField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const surface = el,
      pen = ctx
    let frame = 0,
      visible = false,
      angle = 0,
      last = 0,
      size = 1
    const tilt = -0.27,
      ct = Math.cos(tilt),
      st = Math.sin(tilt)
    function project(lat: number, lon: number) {
      const r = Math.cos(lat),
        x = r * Math.sin(lon + angle),
        y = Math.sin(lat),
        z = r * Math.cos(lon + angle)
      return [
        size * (0.5 + 0.416 * (x * ct - y * st)),
        size * (0.5 - 0.416 * (x * st + y * ct)),
        z,
      ]
    }
    function line(points: number[][]) {
      let joined = false
      pen.beginPath()
      for (const [x, y, z] of points) {
        if (z < 0) {
          joined = false
          continue
        }
        if (joined) pen.lineTo(x, y)
        else pen.moveTo(x, y)
        joined = true
      }
      pen.stroke()
    }
    function paint(now: number) {
      frame = 0
      if (!visible || document.hidden) return
      const still = pausedMotion()
      if (now - last > (size < 480 ? 64 : 40) || !last || still) {
        if (!still && last) angle += Math.min(now - last, 90) * 0.00012
        last = now
        pen.clearRect(0, 0, size, size)
        pen.lineWidth = 0.7
        pen.strokeStyle = 'rgba(120,229,242,.34)'
        for (let j = 0; j < 14; j++)
          line(
            Array.from({ length: 33 }, (_, i) =>
              project((i / 32 - 0.5) * Math.PI, (j * Math.PI) / 7),
            ),
          )
        pen.strokeStyle = 'rgba(164,221,255,.2)'
        for (let j = -3; j <= 3; j++)
          line(
            Array.from({ length: 65 }, (_, i) =>
              project(j * 0.35, (i * Math.PI) / 32),
            ),
          )
        for (let i = 0; i < 34; i++) {
          const [x, y, z] = project(
            Math.asin(1 - (2 * (i + 0.5)) / 34),
            i * 2.39996,
          )
          if (z < 0) continue
          pen.fillStyle = 'rgba(137,254,239,' + (0.23 + 0.73 * z) + ')'
          pen.beginPath()
          pen.arc(x, y, 1 + z * 1.35, 0, Math.PI * 2)
          pen.fill()
        }
      }
      if (!still) frame = requestAnimationFrame(paint)
    }
    function wake() {
      cancelAnimationFrame(frame)
      last = 0
      frame = requestAnimationFrame(paint)
    }
    const resize = new ResizeObserver(() => {
      size = surface.getBoundingClientRect().width
      const scale = Math.min(devicePixelRatio, 1.5)
      surface.width = surface.height = Math.round(size * scale)
      pen.setTransform(scale, 0, 0, scale, 0, 0)
      wake()
    })
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    resize.observe(surface)
    io.observe(surface)
    media.addEventListener('change', wake)
    window.addEventListener(motionEvent, wake)
    document.addEventListener('visibilitychange', wake)
    return () => {
      resize.disconnect()
      io.disconnect()
      cancelAnimationFrame(frame)
      media.removeEventListener('change', wake)
      window.removeEventListener(motionEvent, wake)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])
  return <canvas ref={canvas} className="orbital-field" aria-hidden="true" />
}
