import { easeOut } from '../garden/timeline.js'
import { itemProgress, layoutSprouts, vineDrawn } from '../garden/sproutLayout.js'
import { growPlant } from '../garden/grow.js'
import type { SproutLayoutOptions } from '../garden/types.js'
import { renderLeaf, renderPlant, renderVine } from './plant.js'

export interface SproutsFrameOptions extends SproutLayoutOptions {
  /** Overall progress 0..1 (times `layout.total` ms). Default 1. */
  progress?: number
  /** 0..1, wraps: idle sway of finished plants and the light pulses. */
  phase?: number
  /** 0..1, wraps: where one light pass is. Default `phase` x 6 passes (so it loops with the sway). */
  lightPhase?: number
  glow?: boolean
}

const UID = 's'
/** The flower sway repeats every 14 s, so one phase turn loops seamlessly. */
const SWAY_SECONDS = 14
/** Light passes per phase turn: 14 s / 6 is about 2.3 s per pass. */
const GLOW_PASSES = 6

/** Short light pulse travelling along a stem; dashes in real px (librsvg ignores pathLength). */
function pulse(d: string, length: number, phase: number, k: number): string {
  if (length < 1) return ''
  const start = (((phase + k * 0.17) % 1) * 1.4 - 0.2) * length
  const dash = (w: number, o: number, c: string, share: number): string =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" stroke-dasharray="${(share * length).toFixed(2)} ${(2 * length).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}"/>`
  return dash(8, 0.45, '#f2b632', 0.2) + dash(3, 1, '#fff3b8', 0.14)
}

/** One whole overlay frame as an SVG string (Sprouts.vue, framework-free). */
export function renderSproutsFrame(options: SproutsFrameOptions): string {
  const layout = layoutSprouts(options)
  const progress = Math.max(0, Math.min(1, options.progress ?? 1))
  const phase = (((options.phase ?? 0) % 1) + 1) % 1
  const lightPos = options.lightPhase ?? phase * GLOW_PASSES
  const t = progress * layout.total
  const { reach, width, height } = layout
  const W = width + 2 * reach
  const H = height + 2 * reach
  let art = ''
  let light = ''
  let k = 0
  for (const v of layout.vines) {
    const drawn = vineDrawn(v, t)
    art += renderVine(v, drawn, UID)
    if (options.glow && drawn >= 1) light += pulse(v.path.d, v.path.total, lightPos, k++)
  }
  for (const l of layout.leaves) art += renderLeaf(l, easeOut(itemProgress(l, t)), UID)
  layout.plants.forEach((p, pi) => {
    const lp = itemProgress(p, t)
    art += renderPlant(growPlant(p.spec), lp, { uid: `${UID}-p${pi}`, idle: lp >= 1, swayTime: phase * SWAY_SECONDS })
    if (options.glow && lp >= 1) for (const n of growPlant(p.spec).nodes) light += pulse(n.stem.d, n.stem.total, lightPos, k++)
  })
  const defs = `<defs><linearGradient id="${UID}-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26788d"/><stop offset="1" stop-color="#0e3e56"/></linearGradient></defs>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-reach} ${-reach} ${W} ${H}">${defs}<g>${art}</g><g>${light}</g></svg>`
}
