import { easeOut } from '../garden/timeline.js'
import { itemProgress, layoutSprouts, seedNumber, vineDrawn } from '../garden/sproutLayout.js'
import { growPlant } from '../garden/grow.js'
import type { SproutLayoutOptions } from '../garden/types.js'
import { repaint, resolveTheme, type SproutColors, type Theme } from './colors.js'
import type { ResolvedStyle } from '../style.js'
import type { DrawLook } from './draw.js'
import { leafDefs, renderLeaf, renderPlant, renderVine } from './plant.js'
import { renderSpikes } from './spikes.js'

export interface SproutsFrameOptions extends SproutLayoutOptions {
  /** Overall progress 0..1 (times `layout.total` ms). Default 1. */
  progress?: number
  /** 0..1, wraps: idle sway of finished plants and the light pulses. */
  phase?: number
  /** 0..1, wraps: one light pass after everything has grown, for looping frames. Default: the light clock follows `phase`. */
  lightPhase?: number
  glow?: boolean
  colors?: SproutColors
  /** Soft halo around the travelling light (needs `glow`). Default true. */
  aura?: boolean
  vines?: ResolvedStyle['vines']
  /** Art style; omitted draws the default gradient look. */
  draw?: DrawLook
  leaves?: ResolvedStyle['leaves']
}

const UID = 's'
/** The flower sway repeats every 14 s, so one phase turn loops seamlessly. */
const SWAY_SECONDS = 14
/** Light passes per phase turn: 14 s / 6 is about 2.3 s per pass. */
const GLOW_PASSES = 6

/** One light pass, ms. */
const PASS_MS = (SWAY_SECONDS * 1000) / GLOW_PASSES

/** Short light pulse travelling along a stem, `pos` (0..1) of the way through its pass; dashes in real px (librsvg ignores pathLength). */
function pulse(d: string, length: number, pos: number, theme: Theme, aura: boolean): string {
  if (length < 1) return ''
  const start = (pos * 1.4 - 0.2) * length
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
  const t = progress * layout.total
  const { reach, width, height } = layout
  // Each sprout's light starts the moment that sprout has grown and then runs on its own clock, so the lights are out of step.
  // The clock is the wall time (phase turns), or, with `lightPhase`, one pass after the whole growth.
  const clock = options.lightPhase !== undefined ? layout.total + options.lightPhase * PASS_MS : phase * SWAY_SECONDS * 1000
  const lightAt = (end: number): number => ((((clock - end) / PASS_MS) % 1) + 1) % 1
  const lit = (end: number): boolean => Boolean(options.glow) && t >= end
  const W = width + 2 * reach
  const H = height + 2 * reach
  // Back to front: vines, their light, leaves, then each plant (its stem, the light on it, its leaves, its flower),
  // so a light pulse never covers a leaf or a petal.
  let art = ''
  let vineLight = ''
  const look = options.vines
  const leafSize = options.leaves === 'none' ? 0 : options.leaves?.size ?? 1
  for (const [vi, v] of layout.vines.entries()) {
    const drawn = vineDrawn(v, t)
    art += renderVine(v, drawn, theme, look?.width, options.draw)
    if (look && look.spikes !== 'none') art += renderSpikes(v, drawn, vi, seedNumber(options.seed), { ...look, spikes: look.spikes }, theme.stem)
    const end = v.delay + v.duration
    if (lit(end)) vineLight += pulse(v.path.d, v.path.total, lightAt(end), theme, aura)
  }
  art += vineLight
  if (leafSize > 0) for (const l of layout.leaves) art += renderLeaf(leafSize === 1 ? l : { ...l, size: l.size * leafSize }, easeOut(itemProgress(l, t)), UID, theme, options.draw)
  layout.plants.forEach((p, pi) => {
    const lp = itemProgress(p, t)
    const grown = growPlant(p.spec)
    const geometry = { ...grown, nodes: grown.nodes.map((n) => ({ ...n, flower: { ...n.flower, palette: repaint(n.flower.palette, theme, pi) } })) }
    const end = p.delay + p.duration
    const lights = grown.nodes.map((n) => (lit(end) ? pulse(n.stem.d, n.stem.total, lightAt(end), theme, aura) : ''))
    art += renderPlant(geometry, lp, { uid: `${UID}-p${pi}`, idle: lp >= 1, swayTime: phase * SWAY_SECONDS, theme, lights, leaves: options.leaves, draw: options.draw })
  })
  const defs = leafDefs(UID, theme)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-reach} ${-reach} ${W} ${H}">${defs}<g>${art}</g></svg>`
}
