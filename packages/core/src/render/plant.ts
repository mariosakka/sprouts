import { LEAF } from '../garden/flowers.js'
import { clamp01, easeOut, phase, ramp } from '../garden/timeline.js'
import type { PlantGeometry, SproutLeaf, SproutVine } from '../garden/types.js'
import { renderFlower } from './flower.js'

const STEM = '#26788d'
const num = (n: number): string => String(Math.round(n * 1000) / 1000)

/** Leaf gradient defs; the gradient id is `${uid}-l`. */
export const leafDefs = (uid: string): string =>
  `<defs><linearGradient id="${uid}-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26788d"/><stop offset="1" stop-color="#0e3e56"/></linearGradient></defs>`

/** Stroke of `d` drawn `drawn` (0..1) of its `length` px. Real-pixel dashes: librsvg ignores pathLength. */
function stroke(d: string, length: number, drawn: number, width: number): string {
  if (drawn <= 0.001) return ''
  // +1px so an underestimated arc length never clips the tail once fully drawn.
  const len = length + 1
  return `<path d="${d}" fill="none" stroke="${STEM}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${num(len)} ${num(len * 2)}" stroke-dashoffset="${num(len * (1 - clamp01(drawn)))}"/>`
}

/** The leaf body at scale `s`, widths differ between a Sprouts leaf (1.2/1.4) and a plant leaf (.8/1). */
function leafBody(uid: string, s: number, edge: number, rib: number): string {
  return `<g transform="scale(${num(s)})"><path d="${LEAF.d}" fill="url(#${uid}-l)" stroke="#4fa6ba" stroke-opacity=".5" stroke-width="${edge}"/>`
    + `<path d="${LEAF.midrib}" fill="none" stroke="#79bccb" stroke-opacity=".7" stroke-width="${rib}"/></g>`
}

/** A vine stem drawn `drawn` (0..1) of its length. Real-pixel dashes: never pathLength (librsvg ignores it). */
export function renderVine(vine: SproutVine, drawn: number, _uid: string): string {
  return stroke(vine.path.d, vine.path.total, drawn, vine.width)
}

/** A leaf on a vine, `grown` 0..1 (already eased by the caller). */
export function renderLeaf(leaf: SproutLeaf, grown: number, uid: string): string {
  if (grown <= 0) return ''
  return `<g transform="translate(${num(leaf.x)} ${num(leaf.y)}) rotate(${num(leaf.rotate)})">${leafDefs(uid)}${leafBody(uid, leaf.size * grown, 1.2, 1.4)}</g>`
}

export interface PlantRenderOptions { uid: string; idle?: boolean; swayTime?: number }

/** A grown plant (stems, leaves, flowers, branches) at plant progress 0..1. Uses renderFlower for each flower. */
export function renderPlant(geometry: PlantGeometry, progress: number, options: PlantRenderOptions): string {
  const { uid, idle = false, swayTime = 0 } = options
  const nodes = geometry.nodes.map((n, i) => {
    const lp = n.start >= 1 ? 0 : clamp01((clamp01(progress) - n.start) / (1 - n.start))
    const ph = phase(lp)
    const leaves = n.leaves.map((l, j) => {
      const s = easeOut(ramp(ph.leaf, j * 0.2, j * 0.2 + 0.7))
      return s > 0 ? `<g transform="translate(${num(l.x)} ${num(l.y)}) rotate(${num(l.rotate)})">${leafBody(uid, l.size * s, 0.8, 1)}</g>` : ''
    }).join('')
    const flower = renderFlower(n.flower, lp, { uid: `${uid}-n${i}`, idle: idle && lp >= 1, swayTime })
    const at = n.at
    return `<g>${stroke(n.stem.d, n.stem.total, ph.stem, 2.2)}${leaves}`
      + `<g transform="translate(${num(at.x)} ${num(at.y)}) rotate(${num(at.rotate)}) scale(${num(at.scale)})">${flower}</g></g>`
  }).join('')
  return `<g>${leafDefs(uid)}${nodes}</g>`
}
