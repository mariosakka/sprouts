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
  /** Light speed multiplier, 0.25 to 4. Default 1. */
  lightSpeed?: number
  glow?: boolean
  colors?: SproutColors
  /** Soft halo around the travelling light (needs `glow`). Default true. */
  aura?: boolean
  vines?: ResolvedStyle['vines']
  /** Art style; omitted draws the default gradient look. */
  draw?: DrawLook
  leaves?: ResolvedStyle['leaves']
  /** Ambient aura and light-halo size from `style.aura`. */
  auraStyle?: ResolvedStyle['auraStyle']
}

const UID = 's'
/** The flower sway repeats every 14 s, so one phase turn loops seamlessly. */
const SWAY_SECONDS = 14
/** Light passes per phase turn: 14 s / 6 is about 2.3 s per pass. */
const GLOW_PASSES = 6

/** One light pass, ms. */
const PASS_MS = (SWAY_SECONDS * 1000) / GLOW_PASSES

/** Length in px of the bright part of a light on a path of `length`: sized in pixels, so a long vine gets the same small comet as a short one. */
const coreOf = (length: number): number => Math.min(0.14 * length, 26)

/** Short light pulse whose tail is `start` px along a stem (negative: still entering); dashes in real px (librsvg ignores pathLength). */
function pulse(d: string, length: number, start: number, theme: Theme, aura: boolean, k = 1): string {
  if (length < 1) return ''
  const core = coreOf(length)
  // Not on the path yet, or already past its end. Skipping it matters: a dash pattern repeats every 2 * length + core px, so a pulse
  // waiting far before the path would show its previous repeat on the stem as a ghost packet.
  if (start + core + 7 * k <= 0 || start - 7 * k >= length) return ''
  const dash = (w: number, o: number, c: string, from: number, len: number): string =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" stroke-dasharray="${len.toFixed(2)} ${(2 * length).toFixed(2)}" stroke-dashoffset="${(-from).toFixed(2)}"/>`
  // Two soft layers that hug the core and fade out around it, instead of one wide block that runs past it.
  return (aura ? dash(9 * k, 0.16, theme.halo, start - 7 * k, core + 14 * k) + dash(5.5 * k, 0.32, theme.halo, start - 3 * k, core + 6 * k) : '') + dash(3, 1, theme.core, start, core)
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
  // Each vine's light starts the moment that vine has finished growing and runs on its own clock, so the lights are out of step.
  // The clock is the wall time (phase turns), or, with `lightPhase`, one pass after the whole growth.
  const speed = options.lightSpeed ?? 1
  if (!Number.isFinite(speed) || speed < 0.25 || speed > 4) throw new RangeError(`lightSpeed must be from 0.25 to 4, got ${speed}`)
  const base = options.lightPhase !== undefined ? layout.total : phase * SWAY_SECONDS * 1000
  const lightAt = (end: number): number => ((((((base - end) / PASS_MS) * speed + (options.lightPhase ?? 0)) % 1) + 1) % 1)
  const lit = (end: number): boolean => Boolean(options.glow) && t >= end
  const W = width + 2 * reach
  const H = height + 2 * reach
  // Back to front: vines, their light, leaves, then each plant (its stem, the light on it, its leaves, its flower),
  // so a light pulse never covers a leaf or a petal.
  let art = ''
  let vineLight = ''
  const grownPlants = layout.plants.map((p) => growPlant(p.spec))
  const plantLights: string[][] = layout.plants.map(() => [])
  const look = options.vines
  const ambient = options.auraStyle?.flowers ? options.auraStyle : undefined
  const lk = options.auraStyle?.lightSize ?? 1
  const leafSize = options.leaves === 'none' ? 0 : options.leaves?.size ?? 1
  for (const [vi, v] of layout.vines.entries()) {
    const drawn = vineDrawn(v, t)
    art += renderVine(v, drawn, theme, look?.width, options.draw)
    if (look && look.spikes !== 'none') art += renderSpikes(v, drawn, vi, seedNumber(options.seed), { ...look, spikes: look.spikes }, theme.stem)
    const end = v.delay + v.duration
    if (!lit(end)) continue
    // The light runs down the vine; where a plant leaves it, the plant's stem and all its branches light at the same moment and finish together
    // (one pulse that splits), each crossing its own length in the same time.
    const kids = layout.plants.flatMap((p, pi) => (p.vine === vi && lit(p.delay + p.duration) ? [{ pi, a: p.at * v.path.total, nodes: grownPlants[pi]!.nodes }] : []))
    const span = (nodes: (typeof kids)[number]['nodes']): number => nodes[0]!.stem.total + coreOf(nodes[0]!.stem.total)
    const route = Math.max(v.path.total, ...kids.map((k) => k.a + span(k.nodes)))
    const tail = (lightAt(end) * 1.4 - 0.2) * route
    vineLight += pulse(v.path.d, v.path.total, tail, theme, aura, lk)
    const head = tail + coreOf(v.path.total)
    for (const k of kids) {
      const u = (head - k.a) / span(k.nodes)
      plantLights[k.pi] = k.nodes.map((n) => pulse(n.stem.d, n.stem.total, u * (n.stem.total + coreOf(n.stem.total)) - coreOf(n.stem.total), theme, aura, lk))
    }
  }
  art += vineLight
  if (leafSize > 0) for (const l of layout.leaves) art += renderLeaf(leafSize === 1 ? l : { ...l, size: l.size * leafSize }, easeOut(itemProgress(l, t)), UID, theme, options.draw)
  layout.plants.forEach((p, pi) => {
    const lp = itemProgress(p, t)
    const grown = grownPlants[pi]!
    const geometry = { ...grown, nodes: grown.nodes.map((n) => ({ ...n, flower: { ...n.flower, palette: repaint(n.flower.palette, theme, pi) } })) }
    const lights = plantLights[pi]!
    art += renderPlant(geometry, lp, { uid: `${UID}-p${pi}`, idle: lp >= 1, swayTime: phase * SWAY_SECONDS, theme, lights, leaves: options.leaves, draw: options.draw, aura: ambient })
  })
  const defs = leafDefs(UID, theme)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-reach} ${-reach} ${W} ${H}">${defs}<g>${art}</g></svg>`
}
