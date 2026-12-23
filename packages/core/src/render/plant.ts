import { LEAF } from '../garden/flowers.js'
import { clamp01, easeOut, phase, ramp } from '../garden/timeline.js'
import type { PlantGeometry, SproutLeaf, SproutVine } from '../garden/types.js'
import { resolveTheme, type Theme } from './colors.js'
import { inked, lineOf, wobble, type DrawLook } from './draw.js'
import { renderFlower, type AuraLook } from './flower.js'

const DEFAULT = resolveTheme()
const num = (n: number): string => String(Math.round(n * 1000) / 1000)

/** Leaf gradient defs; the gradient id is `${uid}-l`. */
export const leafDefs = (uid: string, theme: Theme = DEFAULT): string =>
  `<defs><linearGradient id="${uid}-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.leafFrom}"/><stop offset="1" stop-color="${theme.leafTo}"/></linearGradient></defs>`

/** Stroke of `d` drawn `drawn` (0..1) of its `length` px. Real-pixel dashes: librsvg ignores pathLength. */
function stroke(path: string, length: number, drawn: number, width: number, color: string, draw?: DrawLook): string {
  if (drawn <= 0.001) return ''
  const d = wobble(path, draw?.wobble)
  width = Math.round(width * lineOf(draw) * 1000) / 1000
  // +1px so an underestimated arc length never clips the tail once fully drawn.
  const len = length + 1
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${num(len)} ${num(len * 2)}" stroke-dashoffset="${num(len * (1 - clamp01(drawn)))}"/>`
}

/** The leaf body at scale `s`, widths differ between a Sprouts leaf (1.2/1.4) and a plant leaf (.8/1). */
function leafBody(uid: string, s: number, edge: number, rib: number, theme: Theme, draw?: DrawLook, salt = ''): string {
  if (!draw) {
    return `<g transform="scale(${num(s)})"><path d="${LEAF.d}" fill="url(#${uid}-l)" stroke="${theme.leafEdge}" stroke-opacity=".5" stroke-width="${edge}"/>`
      + `<path d="${LEAF.midrib}" fill="none" stroke="${theme.leafRib}" stroke-opacity=".7" stroke-width="${rib}"/></g>`
  }
  const k = lineOf(draw)
  const fill = draw.fill === 'gradient' ? `url(#${uid}-l)` : draw.fill === 'none' ? 'none' : theme.leafFrom
  const ink = inked(draw)
  const bright = ink && draw.outlineColor === 'bright'
  const body = draw.fill === 'none' ? '' : draw.fill === 'wash' ? ['f', 'w'].map((k) => `<path d="${wobble(LEAF.d, draw.wobble, salt + k)}" fill="${theme.leafFrom}" fill-opacity=".55"/>`).join('') : `<path d="${wobble(LEAF.d, draw.wobble, salt + 'f')}" fill="${fill}"/>`
  return `<g transform="scale(${num(s)})">${body}<path d="${wobble(LEAF.d, draw.wobble, salt + 'o')}" fill="none" stroke="${bright ? theme.leafEdge : ink ? theme.leafTo : theme.leafEdge}" stroke-opacity="${ink ? 1 : 0.5}" stroke-width="${num(edge * k * (ink ? 1.2 : 1))}"/>`
    + `<path d="${wobble(LEAF.midrib, draw.wobble, salt + 'r')}" fill="none" stroke="${bright ? theme.leafRib : ink ? theme.leafTo : theme.leafRib}" stroke-opacity="${ink ? 0.8 : 0.7}" stroke-width="${num(rib * k)}"/></g>`
}

/** A vine stem drawn `drawn` (0..1) of its length. Real-pixel dashes: never pathLength (librsvg ignores it). */
export function renderVine(vine: SproutVine, drawn: number, theme: Theme = DEFAULT, widthScale = 1, draw?: DrawLook): string {
  return stroke(vine.path.d, vine.path.total, drawn, vine.width * widthScale, theme.stem, draw)
}

/** A leaf on a vine, `grown` 0..1 (already eased by the caller). */
export function renderLeaf(leaf: SproutLeaf, grown: number, uid: string, theme: Theme = DEFAULT, draw?: DrawLook): string {
  if (grown <= 0) return ''
  return `<g transform="translate(${num(leaf.x)} ${num(leaf.y)}) rotate(${num(leaf.rotate)})">${leafDefs(uid, theme)}${leafBody(uid, leaf.size * grown, 1.2, 1.4, theme, draw, `${leaf.x},${leaf.y}`)}</g>`
}

export interface PlantRenderOptions { uid: string; idle?: boolean; swayTime?: number; theme?: Theme; /** Light pulse markup per node, drawn on the stem and under the leaves and flower. */ lights?: string[]; /** 'none' removes the leaves; otherwise a size multiplier. */ leaves?: 'none' | { size: number }; /** Art style; omitted draws the default gradient look. */ draw?: DrawLook; /** Ambient aura behind flowers and along stems; omitted draws none. */ aura?: AuraLook }

/** A grown plant (stems, leaves, flowers, branches) at plant progress 0..1. Uses renderFlower for each flower. */
export function renderPlant(geometry: PlantGeometry, progress: number, options: PlantRenderOptions): string {
  const { uid, idle = false, swayTime = 0, theme = DEFAULT, lights = [], leaves: leafStyle, draw, aura } = options
  const leafScale = leafStyle === 'none' ? 0 : leafStyle?.size ?? 1
  const nodes = geometry.nodes.map((n, i) => {
    const lp = n.start >= 1 ? 0 : clamp01((clamp01(progress) - n.start) / (1 - n.start))
    const ph = phase(lp)
    const leaves = n.leaves.map((l, j) => {
      const s = easeOut(ramp(ph.leaf, j * 0.2, j * 0.2 + 0.7)) * leafScale
      return s > 0 ? `<g transform="translate(${num(l.x)} ${num(l.y)}) rotate(${num(l.rotate)})">${leafBody(uid, l.size * s, 0.8, 1, theme, draw, `${i}.${j}`)}</g>` : ''
    }).join('')
    const flower = renderFlower(n.flower, lp, { uid: `${uid}-n${i}`, idle: idle && lp >= 1, swayTime, draw, aura })
    const at = n.at
    const halo = aura ? `<g opacity="${num(aura.intensity * 0.5)}">${stroke(n.stem.d, n.stem.total, ph.stem, 9 * aura.size, aura.color ?? n.flower.palette.glow, draw)}</g>` : ''
    return `<g>${halo}${stroke(n.stem.d, n.stem.total, ph.stem, 2.2, theme.stem, draw)}${lights[i] ?? ''}${leaves}`
      + `<g transform="translate(${num(at.x)} ${num(at.y)}) rotate(${num(at.rotate)}) scale(${num(at.scale)})">${flower}</g></g>`
  }).join('')
  return `<g>${leafDefs(uid, theme)}${nodes}</g>`
}
