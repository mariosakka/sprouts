import { createHash } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { renderSproutsSvg, type Density, type Variant } from './index.js'
import { growPlant } from './garden/grow.js'
import { layoutSprouts } from './garden/sproutLayout.js'
import { resolveStyle, SPROUT_STYLES } from './style.js'

const sha = (s: string): string => createHash('sha1').update(s).digest('hex')

// Hashes of the default output (light drawn under leaves and flowers): a style that is not given must never change the picture.
const PINNED: [string, Variant, Density, string][] = [
  ['about', 'corners', 2, '79680969594c7ec788639606d93c0995cbe06574'],
  ['hero', 'burst', 3, 'aa4efece05fde48f224edf5761f0556fafd63abe'],
  ['fern', 'wrap', 1, 'df67ddbe4e13a50b06bd593368bb5181342b9f69'],
  ['lost', 'hang', 2, 'd605e7bc465b4c1bed9a9554f8d2e2af8eb83843'],
  ['dash', 'climb', 2, 'eca582a9731ca2adeb83fda77f6cb83d495e5fba'],
  ['login', 'edge', 2, '8d4482656af1d34b3c9b42a1504c576c1edc4e86'],
]
const frame = (seed: string, variant: Variant, density: Density) => ({ seed, width: 320, height: 200, variant, density, glow: true, progress: 0.7, phase: 0.2 })

describe('defaults', () => {
  test.each(PINNED)('%s %s %i is unchanged', (seed, variant, density, hash) => {
    expect(sha(renderSproutsSvg(frame(seed, variant, density)))).toBe(hash)
  })
})

describe('resolveStyle', () => {
  test('no style, botanical and {} are the default', () => {
    expect(resolveStyle()).toEqual({ noPlants: false })
    expect(resolveStyle('botanical')).toEqual({ noPlants: false })
    expect(resolveStyle({})).toEqual({ noPlants: false })
  })
  test('presets, overrides and merging', () => {
    expect(resolveStyle('meadow').species).toEqual(['forgetmenot', 'daisy', 'cornflower'])
    expect(resolveStyle({ preset: 'meadow', flowers: ['bloom'] }).species).toEqual(['bloom'])
    expect(resolveStyle({ flowers: 'none' }).noPlants).toBe(true)
    expect(resolveStyle({ petals: { count: 8 } }).shape).toEqual({ count: 8 })
    expect(resolveStyle({ flowers: ['bloom', 'cornflower', 'daisy', 'forgetmenot', 'bell'] }).species).toBeUndefined()
  })
  test.each([
    ['none as a preset', 'none'],
    ['unknown preset', 'nope'],
    ['empty flower list', { flowers: [] }],
    ['unknown species', { flowers: ['rose'] }],
    ['petal count 0', { petals: { count: 0 } }],
    ['petal count 41', { petals: { count: 41 } }],
    ['four layers', { petals: { layers: 4 } }],
    ['sharp above 1', { petals: { sharp: 1.2 } }],
    ['negative skew', { petals: { skew: -0.1 } }],
    ['zero width', { petals: { width: 0 } }],
    ['spread 10', { petals: { spread: 10 } }],
  ])('rejects %s', (_name, style) => {
    expect(() => resolveStyle(style as never)).toThrow(RangeError)
  })
  test('an empty list points to flowers: none', () => {
    expect(() => resolveStyle({ flowers: [] })).toThrow(/'none'/)
  })
})

describe('style in the layout', () => {
  const base = { seed: 'about', width: 320, height: 200, density: 3 as const }
  test('a species list is the only source of flowers, branches included', () => {
    for (const variant of ['corners', 'burst', 'hang'] as const) {
      const L = layoutSprouts({ ...base, variant, species: ['daisy'] })
      expect(L.plants.length).toBeGreaterThan(0)
      for (const p of L.plants) {
        expect(p.spec.species).toBe('daisy')
        expect(p.spec.branchSpecies).toEqual(['daisy'])
        for (const n of growPlant(p.spec).nodes) expect(n.flower.species).toBe('daisy')
      }
    }
  })
  test('petal shape reaches every flower', () => {
    const L = layoutSprouts({ ...base, variant: 'burst', species: ['daisy'], shape: { count: 8, layers: 1 } })
    for (const p of L.plants) for (const n of growPlant(p.spec).nodes) expect(n.flower.petals).toHaveLength(8)
  })
  test('no plants keeps the vines and leaves exactly', () => {
    for (const variant of ['corners', 'burst', 'wrap'] as const) {
      const a = layoutSprouts({ ...base, variant })
      const b = layoutSprouts({ ...base, variant, noPlants: true })
      expect(b.plants).toEqual([])
      expect([b.flowers, b.buds, b.fillers]).toEqual([0, 0, 0])
      expect(b.vines).toEqual(a.vines)
      expect(b.leaves).toEqual(a.leaves)
      const last = Math.max(...b.vines.map((v) => v.delay + v.duration), ...b.leaves.map((l) => l.delay + l.duration))
      expect(b.total).toBe(Math.ceil(last))
      expect(b.total).toBeLessThanOrEqual(a.total)
    }
  })
})

describe('style option', () => {
  const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const }
  const count = (svg: string, what: string): number => svg.split(what).length - 1
  test('botanical and {} are the default; the same style is repeatable', () => {
    const d = renderSproutsSvg(o)
    expect(renderSproutsSvg({ ...o, style: 'botanical' })).toBe(d)
    expect(renderSproutsSvg({ ...o, style: {} })).toBe(d)
    expect(renderSproutsSvg({ ...o, style: 'meadow' })).toBe(renderSproutsSvg({ ...o, style: { preset: 'meadow' } }))
    expect(renderSproutsSvg({ ...o, style: 'meadow' })).not.toBe(d)
  })
  test('flowers: none draws vines and leaves only, and layoutSprouts agrees', () => {
    const d = renderSproutsSvg(o)
    const none = renderSproutsSvg({ ...o, style: { flowers: 'none' } })
    expect(count(none, '<path')).toBeGreaterThan(0)
    expect(count(none, '<path')).toBeLessThan(count(d, '<path'))
    expect(layoutSprouts({ ...o, ...resolveStyle({ flowers: 'none' }) }).vines).toEqual(layoutSprouts(o).vines)
  })
  test('with no flowers the light still travels along the vines', () => {
    const svg = renderSproutsSvg({ ...o, style: { flowers: 'none' }, glow: true, lightPhase: 0.3 })
    expect(count(svg, '#fff3b8')).toBeGreaterThan(0)
  })
  test('petal shape changes the flowers and not the vines', () => {
    const d = renderSproutsSvg(o)
    expect(renderSproutsSvg({ ...o, style: { petals: { sharp: 1 } } })).not.toBe(d)
    expect(layoutSprouts({ ...o, ...resolveStyle({ petals: { sharp: 1 } }) }).vines).toEqual(layoutSprouts(o).vines)
  })
  test('an invalid style throws from the public functions', () => {
    expect(() => renderSproutsSvg({ ...o, style: { flowers: [] } })).toThrow(RangeError)
    expect(() => layoutSprouts({ ...o, ...resolveStyle('none' as never) })).toThrow(RangeError)
  })
})

describe('light order', () => {
  test('the travelling light is drawn under the leaves and flowers', () => {
    for (const [seed, variant] of [['about', 'corners'], ['hero', 'burst'], ['fern', 'wrap']] as const) {
      const svg = renderSproutsSvg({ seed, width: 320, height: 200, variant, density: 3, glow: true, lightPhase: 0.3 })
      expect(svg.includes('#fff3b8')).toBe(true)
      // flowers are placed with translate(...) scale(...) groups; the last light stroke must come before the last of them
      expect(svg.lastIndexOf('#fff3b8')).toBeLessThan(svg.lastIndexOf('<g transform="translate('))
    }
  })
})

describe('resolveStyle: vines and leaves', () => {
  test('defaults resolve to nothing', () => {
    expect(resolveStyle({ vines: {} })).toEqual({ noPlants: false })
    expect(resolveStyle({ vines: { spikes: 'none', width: 1 } })).toEqual({ noPlants: false })
    expect(resolveStyle({ leaves: { size: 1 } })).toEqual({ noPlants: false })
  })
  test('values and the thorny preset', () => {
    expect(resolveStyle({ vines: { spikes: 'thorns' } }).vines).toEqual({ spikes: 'thorns', spikeDensity: 1, width: 1 })
    expect(resolveStyle('thorny')).toEqual(resolveStyle({ flowers: 'none', vines: { spikes: 'barbs', width: 1.3 }, leaves: { size: 0.8 } }))
    expect(resolveStyle({ leaves: 'none' }).leaves).toBe('none')
  })
  test.each([
    ['unknown spikes', { vines: { spikes: 'daggers' } }],
    ['density 0.1', { vines: { spikeDensity: 0.1 } }],
    ['density 5', { vines: { spikeDensity: 5 } }],
    ['width 0.4', { vines: { width: 0.4 } }],
    ['width 3.1', { vines: { width: 3.1 } }],
    ['leaf size 0.2', { leaves: { size: 0.2 } }],
    ['leaf size 1.4', { leaves: { size: 1.4 } }],
    ['leaves: some', { leaves: 'some' }],
  ])('rejects %s', (_n, style) => {
    expect(() => resolveStyle(style as never)).toThrow(RangeError)
  })
})

describe('vine and leaf style', () => {
  const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const }
  const count = (svg: string, what: string): number => svg.split(what).length - 1
  const spikes = (svg: string): number => count(svg, 'Z"') // spike paths are the only closed paths with a quadratic edge
  const filled = (svg: string): number => svg.split('<path d="M').filter((p) => p.includes('Q') && p.includes('Z" fill="#')).length
  test('spikes appear with the vine, are repeatable and differ by kind', () => {
    const at = (progress: number, kind: 'thorns' | 'prickles' | 'barbs') => renderSproutsSvg({ ...o, progress, style: { flowers: 'none', vines: { spikes: kind } } })
    expect(filled(at(0, 'thorns'))).toBe(0)
    expect(filled(at(0.4, 'thorns'))).toBeGreaterThan(0)
    expect(spikes(at(0.4, 'thorns'))).toBeLessThanOrEqual(spikes(at(1, 'thorns')))
    expect(at(1, 'thorns')).toBe(at(1, 'thorns'))
    expect(new Set([at(1, 'thorns'), at(1, 'prickles'), at(1, 'barbs')]).size).toBe(3)
    expect(filled(renderSproutsSvg(o))).toBe(0)
  })
  test('vine width scales the stroke and nothing else in the layout', () => {
    const d = renderSproutsSvg({ ...o, style: { flowers: 'none' } })
    const w = renderSproutsSvg({ ...o, style: { flowers: 'none', vines: { width: 2 } } })
    const w0 = Number(/stroke-width="([\d.]+)"/.exec(d)?.[1])
    expect(count(d, `stroke-width="${w0}"`)).toBeGreaterThan(0)
    expect(count(w, `stroke-width="${Math.round(w0 * 2000) / 1000}"`)).toBe(count(d, `stroke-width="${w0}"`))
    expect(layoutSprouts({ ...o, ...resolveStyle({ vines: { width: 2, spikes: 'barbs' } }) }).vines).toEqual(layoutSprouts(o).vines)
  })
  test('leaves: none removes plant leaves and loose leaves; size changes them', () => {
    const leaves = (svg: string): number => count(svg, '<g transform="scale(')
    expect(leaves(renderSproutsSvg(o))).toBeGreaterThan(0)
    expect(leaves(renderSproutsSvg({ ...o, style: { leaves: 'none' } }))).toBe(0)
    expect(leaves(renderSproutsSvg({ ...o, style: { flowers: 'none', leaves: 'none' } }))).toBe(0)
    expect(renderSproutsSvg({ ...o, style: { leaves: { size: 0.5 } } })).not.toBe(renderSproutsSvg(o))
  })
  test('tiny boxes and extreme widths stay finite', () => {
    for (const kind of ['thorns', 'prickles', 'barbs'] as const) {
      const svg = renderSproutsSvg({ seed: 1, width: 24, height: 20, density: 1, style: { vines: { spikes: kind, width: 3, spikeDensity: 4 } } })
      expect(svg).not.toMatch(/NaN|Infinity/)
    }
  })
  test('thorny draws no flowers and has barbs', () => {
    const t = renderSproutsSvg({ ...o, style: 'thorny' })
    expect(t).toBe(renderSproutsSvg({ ...o, style: { flowers: 'none', vines: { spikes: 'barbs', width: 1.3 }, leaves: { size: 0.8 } } }))
    expect(filled(t)).toBeGreaterThan(0)
  })
})

describe('draw style', () => {
  const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const }
  const count = (svg: string, what: string): number => svg.split(what).length - 1
  test('defaults resolve to nothing and values are checked', () => {
    expect(resolveStyle({ draw: { fill: 'gradient', outline: false, line: 1, wobble: 0 } })).toEqual({ noPlants: false })
    expect(resolveStyle('ink').draw).toEqual({ fill: 'none', outline: true, line: 1.2, wobble: 0 })
    for (const draw of [{ fill: 'paint' }, { outline: 1 }, { line: 0.4 }, { line: 3.1 }, { wobble: -0.1 }, { wobble: 1.1 }]) {
      expect(() => resolveStyle({ draw } as never)).toThrow(RangeError)
    }
  })
  test('the layout never changes with the art style', () => {
    const base = layoutSprouts(o)
    for (const style of ['ink', 'sketch', 'flat'] as const) expect(layoutSprouts({ ...o, ...resolveStyle(style) })).toEqual(base)
  })
  test('each preset draws differently, repeatably, and finite', () => {
    const svgs = ['botanical', 'ink', 'sketch', 'flat'].map((style) => renderSproutsSvg({ ...o, style: style as never }))
    expect(new Set(svgs).size).toBe(4)
    for (const svg of svgs) expect(svg).not.toMatch(/NaN|Infinity/)
    expect(renderSproutsSvg({ ...o, style: 'sketch' })).toBe(svgs[2])
  })
  test('flat has no gradients on petals, ink has no fills, wobble moves paths', () => {
    const flat = renderSproutsSvg({ ...o, style: 'flat', glow: true })
    expect(count(flat, 'url(#')).toBe(0)
    const ink = renderSproutsSvg({ ...o, style: 'ink' })
    expect(count(ink, 'url(#')).toBe(0)
    const still = renderSproutsSvg({ ...o, style: { draw: { wobble: 0 } } })
    expect(renderSproutsSvg({ ...o, style: { draw: { wobble: 0.8 } } })).not.toBe(still)
    expect(still).toBe(renderSproutsSvg(o))
  })
  test('line scales stroke widths', () => {
    const w = renderSproutsSvg({ ...o, style: { flowers: 'none', draw: { line: 2 } } })
    const d = renderSproutsSvg({ ...o, style: { flowers: 'none' } })
    const first = Number(/stroke-width="([\d.]+)"/.exec(d)?.[1])
    expect(count(w, `stroke-width="${first * 2}"`)).toBeGreaterThan(0)
  })
})

describe('more presets and layouts', () => {
  const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const }
  test('every preset resolves, renders finite output, and the colour ones paint', () => {
    const names = Object.keys(SPROUT_STYLES) as (keyof typeof SPROUT_STYLES)[]
    expect(names).toEqual(expect.arrayContaining(['autumn', 'night', 'pastel', 'lush', 'delicate', 'woodcut']))
    const seen = new Set<string>()
    for (const style of names) {
      const svg = renderSproutsSvg({ ...o, style })
      expect(svg).not.toMatch(/NaN|Infinity/)
      seen.add(svg)
    }
    expect(seen.size).toBe(names.length)
    expect(renderSproutsSvg({ ...o, style: 'autumn' })).toContain('#7a4a2a')
  })
  test('your colors win over a preset, field by field', () => {
    const svg = renderSproutsSvg({ ...o, style: 'autumn', colors: { vine: '#112233' } })
    expect(svg).toContain('#112233')
    expect(svg).not.toContain('#7a4a2a')
    expect(svg).toContain('#b8642a'.slice(0, 4)) // the preset's leaf colour (shaded) is still used
  })
  test('colour presets leave the layout alone', () => {
    for (const style of ['autumn', 'night', 'pastel'] as const) expect(layoutSprouts({ ...o, ...resolveStyle(style) })).toEqual(layoutSprouts(o))
  })
  test('the four new layouts draw, differ, and auto still only picks the first six', () => {
    const svgs = (['frame', 'top', 'bottom', 'sides'] as const).map((variant) => renderSproutsSvg({ ...o, variant }))
    expect(new Set(svgs).size).toBe(4)
    for (const svg of svgs) expect(svg).not.toMatch(/NaN|Infinity/)
    const six = ['corners', 'edge', 'wrap', 'hang', 'climb', 'burst']
    for (let i = 0; i < 24; i++) expect(six).toContain(layoutSprouts({ ...o, seed: i, variant: 'auto' }).variant)
  })
})

describe('painterly and print styles', () => {
  const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const }
  const NEW = ['watercolor', 'neon', 'blueprint', 'glass'] as const
  const count = (svg: string, what: string): number => svg.split(what).length - 1
  test('wash and outlineColor resolve and are validated; defaults stay silent', () => {
    expect(resolveStyle({ draw: { fill: 'wash' } }).draw).toMatchObject({ fill: 'wash', outline: false })
    expect(resolveStyle('neon').draw).toMatchObject({ fill: 'none', outlineColor: 'bright' })
    expect(resolveStyle({ draw: { outlineColor: 'dark' } })).toEqual({ noPlants: false })
    for (const draw of [{ outlineColor: 'red' }, { outlineColor: 1 }, { fill: 'washed' }]) expect(() => resolveStyle({ draw } as never)).toThrow(RangeError)
  })
  test('each new preset renders finite output that differs from default and each other, with the layout unchanged', () => {
    const svgs = [undefined, ...NEW].map((style) => renderSproutsSvg({ ...o, style }))
    expect(new Set(svgs).size).toBe(5)
    for (const svg of svgs) expect(svg).not.toMatch(/NaN|Infinity/)
    for (const style of NEW) expect(layoutSprouts({ ...o, ...resolveStyle(style) })).toEqual(layoutSprouts(o))
  })
  test('wash draws every petal and leaf twice, translucent', () => {
    const base = { ...o, style: { draw: { wobble: 0.5 } } }
    const flat = renderSproutsSvg({ ...base, style: { draw: { fill: 'flat' as const, wobble: 0.5 } } })
    const wash = renderSproutsSvg({ ...base, style: { draw: { fill: 'wash' as const, wobble: 0.5 } } })
    expect(count(wash, 'opacity=".55"') + count(wash, 'opacity="0.55"')).toBeGreaterThan(0)
    expect(count(wash, '<path')).toBeGreaterThan(count(flat, '<path'))
    expect(wash).not.toBe(flat)
  })
  test('a bright outline uses the light tones', () => {
    const dark = renderSproutsSvg({ ...o, style: { draw: { fill: 'none', outline: true } } })
    const bright = renderSproutsSvg({ ...o, style: { draw: { fill: 'none', outline: true, outlineColor: 'bright' } } })
    expect(bright).not.toBe(dark)
    expect(bright).toBe(renderSproutsSvg({ ...o, style: { draw: { fill: 'none', outline: true, outlineColor: 'bright' } } }))
  })
})
