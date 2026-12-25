import { layoutSprouts, renderSproutsSvg, type SproutsOptions } from './index.js'

export interface MountOptions extends Omit<SproutsOptions, 'width' | 'height'> {
  /** Draw one finished frame and stop. */
  static?: boolean
  /** Animate even when the visitor prefers reduced motion. Default false: they get one still frame. */
  ignoreReducedMotion?: boolean
  /** Animation frames per second, 5 to 60. Default 30. Invalid values throw a RangeError. */
  fps?: number
}

/**
 * Draws the sprouts into `el`, sized to its parent element, and keeps them animating until the returned function is called.
 * It draws one still frame when `static` is set or the visitor prefers reduced motion, caps the frame rate, and pauses while
 * the parent is scrolled out of view. Browser only; the Vue, React and Angular components are thin wrappers around it.
 */
export function mountSprouts(el: HTMLElement, options: MountOptions): () => void {
  const { static: forced, ignoreReducedMotion, fps = 30, ...rest } = options
  if (!(fps >= 5 && fps <= 60)) throw new RangeError('fps must be between 5 and 60')
  const parent = el.parentElement
  const still = Boolean(forced) || (!ignoreReducedMotion && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const box = { ...rest, width: parent?.clientWidth || 320, height: parent?.clientHeight || 200 }
  const total = layoutSprouts(box).total
  const paint = (t: number) => { el.innerHTML = renderSproutsSvg({ ...box, phase: still ? 0.05 : t / 14000, progress: still ? 1 : Math.min(1, t / total) }) }
  if (still) { paint(0); return () => {} }

  const interval = 1000 / fps
  let id = 0, running = false, base = 0, resumedAt = 0, t = 0, last = -Infinity
  const tick = (now: number) => {
    if (now - last < interval) { id = requestAnimationFrame(tick); return }
    last = now
    t = base + now - resumedAt
    paint(t)
    // A finished growth without a light has nothing left to move.
    if (t >= total && !box.glow) { running = false; return }
    id = requestAnimationFrame(tick)
  }
  const run = () => { if (running) return; running = true; resumedAt = performance.now(); id = requestAnimationFrame(tick) }
  const pause = () => { if (!running) return; running = false; cancelAnimationFrame(id); base = t }
  run()
  const watcher = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([e]) => { if (e!.isIntersecting) run(); else pause() }) : undefined
  watcher?.observe(parent ?? el)
  return () => { running = false; cancelAnimationFrame(id); watcher?.disconnect() }
}
