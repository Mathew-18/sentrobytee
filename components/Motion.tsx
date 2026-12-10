import { useEffect, useSyncExternalStore } from 'react'
import { Pause, Play } from 'lucide-react'

export const motionEvent = 'sentrobyte-motion'
export function pausedMotion() {
  return (
    document.documentElement.dataset.motion === 'paused' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
function subscribe(callback: () => void) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  media.addEventListener('change', callback)
  window.addEventListener(motionEvent, callback)
  return () => {
    media.removeEventListener('change', callback)
    window.removeEventListener(motionEvent, callback)
  }
}
export function MotionControl() {
  const paused = useSyncExternalStore(subscribe, pausedMotion, () => false)
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
  function toggle() {
    const value = paused ? 'auto' : 'paused'
    document.documentElement.dataset.motion = value
    try {
      sessionStorage.setItem('sentrobyte.motion', value)
    } catch {}
    window.dispatchEvent(new Event(motionEvent))
  }
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      className="motion-control"
      disabled={reduced}
      onClick={toggle}
    >
      <Icon size={14} aria-hidden="true" />
      {reduced ? 'Reduced motion' : paused ? 'Resume motion' : 'Pause motion'}
    </button>
  )
}
export function usePageMotion(path: string) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem('sentrobyte.motion') === 'paused') {
        document.documentElement.dataset.motion = 'paused'
        window.dispatchEvent(new Event(motionEvent))
      }
    } catch {}
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('reveal-play')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.08 },
    )
    document
      .querySelectorAll(
        '.section-head,.service-card,.steps li,.lab-heading,.lab-gallery figure,.architecture-chain,.feature-img',
      )
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [path])
}
