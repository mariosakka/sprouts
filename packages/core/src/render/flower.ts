import { parsePath } from '../garden/anchor.js'
import { easeOut, petalPhase, phase, ramp } from '../garden/timeline.js'
import type { FlowerGeometry } from '../garden/types.js'
import { inked, lineOf, wobble, type DrawLook } from './draw.js'

/** Ambient aura: `color` defaults to the flower's glow, `size` multiplies the radius, `intensity` is the opacity (0 to 1). */
export interface AuraLook { color?: string; size: number; intensity: number }

export interface FlowerRenderOptions {
  /** Unique id prefix: gradient/filter ids inside the returned markup are `${uid}-...`. */
  uid: string
  /** Gentle idle sway (only meaningful once progress reaches 1). */
  idle?: boolean
  /** Seconds the sway has been running; drives the sway angle. Default 0. */
  swayTime?: number
  /** Art style; omitted draws the default gradient petals. */
  draw?: DrawLook
  /** Soft coloured glow behind the flower, for any fill; omitted draws none. */
  aura?: AuraLook
}

const n = (v: number): string => String(Math.round(v * 1e4) / 1e4)
const lengths = new Map<string, number>()
/** Real path length in px (librsvg ignores pathLength). */
const len = (d: string): number => {
  let l = lengths.get(d)
  if (l === undefined) lengths.set(d, (l = Math.max(0.01, parsePath(d.replace(/Z$/i, '')).total)))
  return l
}
/** `stroke-dasharray`/offset that draws `1 - hidden` of the path from its start. */
const dash = (d: string, hidden: number): string => {
  const l = len(d)
  return `stroke-dasharray="${n(l)} ${n(l * 2)}" stroke-dashoffset="${n(hidden * l)}"`
}

/** CSS `ease-in-out` = cubic-bezier(.42, 0, .58, 1), solved for x by bisection. */
function easeInOut(x: number): number {
  const bez = (a: number, b: number, t: number): number => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (bez(0.42, 0.58, mid) < x) lo = mid
    else hi = mid
  }
  return bez(0, 1, (lo + hi) / 2)
}

/** garden-sway: -2.5deg..2.5deg, 7s ease-in-out alternate, delay `-(seed % 7)s`. */
function swayAngle(seed: number, time: number): number {
  const t = (((time + (seed % 7)) % 14) + 14) % 14
  return -2.5 + 5 * easeInOut(t < 7 ? t / 7 : (14 - t) / 7)
}

/** One flower with its receptacle at the origin, drawn at plant progress 0..1. Pure; returns SVG markup (a <g>, with its own <defs>). */
export function renderFlower(geometry: FlowerGeometry, progress: number, options: FlowerRenderOptions): string {
  const g = geometry
  const pal = g.palette
  const id = options.uid
  const ph = phase(progress)
  const open = g.closed ? 0 : ph.open
  const perLayer = g.petals.length / g.layers
  const swell = g.closed ? 0.6 : 0.42
  const bud = easeOut(ph.bud)
  const draw = options.draw
  const line = lineOf(draw)
  const ink = inked(draw)
  // Widths keep their original spelling (.9) at the default so the default picture stays byte-identical.
  const sw = (v: number): string => (line === 1 ? String(v).replace(/^0\./, '.') : n(v * line))
  const wob = draw?.wobble
  const fill = draw?.fill ?? 'gradient'
  const stops = (c: readonly string[]): string => `<stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>`
  const grad = (k: string, c: readonly string[]): string => `<radialGradient id="${id}-${k}" cx="50%" cy="100%" r="100%">${stops(c)}</radialGradient>`
  const defs =
    `<defs>${grad('o', pal.outer)}${grad('i', pal.inner)}` +
    `<radialGradient id="${id}-g"><stop offset="0" stop-color="${pal.glow}" stop-opacity=".32"/><stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/></radialGradient></defs>`

  const au = options.aura
  const ac = au?.color ?? pal.glow
  const ambient = au && bud > 0.001
    ? `<defs><radialGradient id="${id}-a"><stop offset="0" stop-color="${ac}" stop-opacity=".9"/><stop offset=".45" stop-color="${ac}" stop-opacity=".4"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient></defs>`
      + `<circle r="${n(g.glowR * 1.25 * au.size)}" fill="url(#${id}-a)" opacity="${n(au.intensity * bud)}"/>`
    : ''
  const glowOp = fill === 'gradient' ? ramp(open, 0.3, 1) : 0
  const glow = glowOp > 0 ? `<circle r="${n(g.glowR)}" fill="url(#${id}-g)" opacity="${n(glowOp)}"/>` : ''

  const calyx = easeOut(ph.calyx)
  const sepals = calyx > 0
    ? g.sepals.map((s) => `<path d="${s.d}" fill="${pal.sepal}" stroke="#4fa6ba" stroke-opacity=".5" stroke-width="${sw(0.6)}" transform="rotate(${n(s.angle * (0.35 + 0.65 * open))}) scale(${n(calyx)})"/>`).join('')
    : ''

  const petals = g.petals.map((p) => {
    const grow = petalPhase(open, p.layer, g.layers, p.index, perLayer)
    const scale = swell * bud + (1 - swell) * grow
    if (scale < 1e-4) return ''
    const vein = ramp(grow, 0.7, 1)
    const edge = wobble(p.d, wob, 'o')
    return (
      `<g transform="rotate(${n(p.angle * (0.12 + 0.88 * grow))}) scale(${n(scale)})">` +
      (bud > 0.001 && fill !== 'none' ? (fill === 'wash' ? ['f', 'w'].map((k) => `<path d="${wobble(p.d, wob, k)}" fill="${(p.layer ? pal.inner : pal.outer)[1]}" opacity="${n(bud * 0.55)}"/>`).join('') : `<path d="${wobble(p.d, wob, 'f')}" fill="${fill === 'flat' ? (p.layer ? pal.inner : pal.outer)[1] : `url(#${id}-${p.layer ? 'i' : 'o'})`}" opacity="${n(bud)}"/>`) : '') +
      `<path d="${edge}" fill="none" stroke="${ink && draw?.outlineColor !== 'bright' ? pal.outer[0] : pal.edge}" stroke-width="${sw(ink ? 1.3 : 0.9)}" stroke-linejoin="round" ${dash(edge, 1 - ramp(grow, 0, 0.85))}/>` +
      (vein > 0.001 ? `<path d="${wobble(p.veins, wob, 'v')}" fill="none" stroke="${pal.vein}" stroke-opacity=".5" stroke-width="${sw(0.8)}" stroke-linecap="round" opacity="${n(vein)}"/>` : '') +
      '</g>'
    )
  }).join('')

  const rec = easeOut(ph.calyx)
  const disk = easeOut(ramp(open, 0.1, 0.6))
  const centre =
    (rec > 0 ? `<circle r="${n(g.receptacleR)}" fill="${pal.sepal}" transform="scale(${n(rec)})"/>` : '') +
    (disk > 0 ? `<circle r="${n(g.centerR)}" fill="${pal.center}" transform="scale(${n(disk)})"/>` : '')

  const pollen = ph.pollen
  const stamens = g.stamens.map((st) => {
    const out: string[] = []
    if (ph.stamen > 0.001) out.push(`<path d="${st.filament}" fill="none" stroke="${pal.filament}" stroke-width="${sw(1.1)}" stroke-linecap="round" ${dash(st.filament, 1 - ph.stamen)}/>`)
    if (pollen > 0) {
      out.push(`<circle cx="${st.ax}" cy="${st.ay}" r="${st.r}" fill="${pal.anther}" opacity="${n(pollen)}" transform="translate(${st.ax} ${st.ay}) scale(${n(easeOut(pollen))}) translate(${-st.ax} ${-st.ay})"/>`)
      const dy = n((1 - pollen) * -4)
      for (const k of st.specks) out.push(`<circle cx="${k.x}" cy="${k.y}" r="${k.r}" fill="${pal.pollen}" opacity="${n(pollen)}" transform="translate(0 ${dy})"/>`)
    }
    return out.join('')
  }).join('')

  const sway = options.idle ? ` transform="rotate(${n(swayAngle(g.seed, options.swayTime ?? 0))})"` : ''
  return `<g>${defs}${ambient}${glow}<g${sway}>${sepals}${petals}${centre}${stamens}</g></g>`
}
