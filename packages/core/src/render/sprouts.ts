import { easeOut } from '../garden/timeline.js'
import { itemProgress, layoutSprouts, vineDrawn } from '../garden/sproutLayout.js'
import { growPlant } from '../garden/grow.js'
import type { SproutLayoutOptions } from '../garden/types.js'
import { repaint, resolveTheme, type SproutColors, type Theme } from './colors.js'
import { leafDefs, renderLeaf, renderPlant, renderVine } from './plant.js'

export interface SproutsFrameOptions extends SproutLayoutOptions {
  /** Overall progress 0..1 (times `layout.total` ms). Default 1. */
  progress?: number
  /** 0..1, wraps: idle sway of finished plants and the light pulses. */
  phase?: number
  /** 0..1, wraps: where one light pass is. Default `phase` x 6 passes (so it loops with the sway). */
  lightPhase?: number
  glow?: boolean
  colors?: SproutColors
  /** Soft halo around the travelling light (needs `glow`). Default true. */
  aura?: boolean
}

const UID = 's'
/** The flower sway repeats every 14 s, so one phase turn loops seamlessly. */
const SWAY_SECONDS = 14
/** Light passes per phase turn: 14 s / 6 is about 2.3 s per pass. */
const GLOW_PASSES = 6

/** Short light pulse travelling along a stem; dashes in real px (librsvg ignores pathLength). */
function pulse(d: string, length: number, phase: number, k: number, theme: Theme, aura: boolean): string {
  if (length < 1) return ''
  const start = (((phase + k * 0.17) % 1) * 1.4 - 0.2) * length
  const dash = (w: number, o: number, c: string, share: number): string =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" stroke-dasharray="${(share * length).toFixed(2)} ${(2 * length).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}"/>`
  return (aura ? dash(8, 0.45, theme.halo, 0.2) : '') + dash(3, 1, theme.core, 0.14)
}

/** One whole overlay frame as an SVG string (Sprouts.vue, framework-free). */
export function renderSproutsFrame(options: SproutsFrameOptions): string {
  const layout = layoutSprouts(options)
  const theme = resolveTheme(options.colors)
  const aura = options.aura ?? true
  const progress = Math.max(0, Math.min(1, options.progress ?? 1))
  const phase = (((options.phase ?? 0) % 1) + 1) % 1
  const lightPos = options.lightPhase ?? phase * GLOW_PASSES
  const t = progress * layout.total
  const { reach, width, height } = layout
  // the light waits until every path has grown
  const lit = Boolean(options.glow) && t >= layout.total
  const W = width + 2 * reach
  const H = height + 2 * reach
  let art = ''
  let light = ''
  let k = 0
  for (const v of layout.vines) {
    const drawn = vineDrawn(v, t)
    art += renderVine(v, drawn, theme)
    if (lit) light += pulse(v.path.d, v.path.total, lightPos, k++, theme, aura)
  }
  for (const l of layout.leaves) art += renderLeaf(l, easeOut(itemProgress(l, t)), UID, theme)
  layout.plants.forEach((p, pi) => {
    const lp = itemProgress(p, t)
    const grown = growPlant(p.spec)
    const geometry = { ...grown, nodes: grown.nodes.map((n) => ({ ...n, flower: { ...n.flower, palette: repaint(n.flower.palette, theme, pi) } })) }
    art += renderPlant(geometry, lp, { uid: `${UID}-p${pi}`, idle: lp >= 1, swayTime: phase * SWAY_SECONDS, theme })
    if (lit) for (const n of grown.nodes) light += pulse(n.stem.d, n.stem.total, lightPos, k++, theme, aura)
  })
  const defs = leafDefs(UID, theme)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-reach} ${-reach} ${W} ${H}">${defs}<g>${art}</g><g>${light}</g></svg>`
}
