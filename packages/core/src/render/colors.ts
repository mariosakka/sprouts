import type { Palette } from '../garden/types.js'

/** Optional colours, all `#rgb` or `#rrggbb`. They only repaint: the geometry for a seed never changes. */
export interface SproutColors {
  /** Stems and branches. */
  vine?: string
  /** Leaves (shaded from this colour to a darker one). */
  leaf?: string
  /** Petal colour(s): one flower takes `flowers[i % length]`. Omit for the built-in blues and violets. */
  flowers?: string | string[]
  /** The travelling light (needs `glow`). */
  glow?: string
}

export interface Theme { stem: string; leafFrom: string; leafTo: string; leafEdge: string; leafRib: string; halo: string; core: string; flowers: Palette[] | undefined }

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const rgb = (c: string): number[] => {
  if (!HEX.test(c)) throw new RangeError(`Invalid colour "${c}": use #rgb or #rrggbb`)
  const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
/** `a` moved `t` (0..1) of the way to `b`. */
const mix = (a: string, b: string, t: number): string => {
  const [x, y] = [rgb(a), rgb(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('')
}

const paletteFrom = (b: string): Pick<Palette, 'outer' | 'inner' | 'edge' | 'vein' | 'glow'> => ({
  outer: [mix(b, '#000000', 0.45), b, mix(b, '#ffffff', 0.4)],
  inner: [mix(b, '#000000', 0.3), mix(b, '#ffffff', 0.1), mix(b, '#ffffff', 0.6)],
  edge: mix(b, '#ffffff', 0.45), vein: mix(b, '#ffffff', 0.75), glow: b,
})

/** Validates a colour (throws a RangeError) and returns it. */
export const hex = (c: string): string => mix(c, c, 0)

/** Built-in teal and gold unless `colors` says otherwise. Throws a RangeError on a colour that is not hex. */
export function resolveTheme(c: SproutColors = {}): Theme {
  const leaf = c.leaf
  const list = c.flowers === undefined ? undefined : [c.flowers].flat()
  if (list?.length === 0) throw new RangeError('colors.flowers needs at least one colour')
  return {
    stem: c.vine && hex(c.vine) || '#26788d',
    leafFrom: leaf && hex(leaf) || '#26788d', leafTo: leaf ? mix(leaf, '#000000', 0.45) : '#0e3e56',
    leafEdge: leaf ? mix(leaf, '#ffffff', 0.25) : '#4fa6ba', leafRib: leaf ? mix(leaf, '#ffffff', 0.5) : '#79bccb',
    halo: c.glow && hex(c.glow) || '#f2b632', core: c.glow ? mix(c.glow, '#ffffff', 0.75) : '#fff3b8',
    flowers: list?.map(paletteFrom) as Palette[] | undefined,
  }
}

/** Full palette for a flower: the species' own centre and stamens, repainted petals. */
export const repaint = (own: Palette, theme: Theme, i: number): Palette => {
  const p = theme.flowers?.[i % theme.flowers.length]
  return p ? { ...own, ...p } : own
}
