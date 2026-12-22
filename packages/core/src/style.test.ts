import { createHash } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { renderSproutsSvg, type Density, type Variant } from './index.js'
import { growPlant } from './garden/grow.js'
import { layoutSprouts } from './garden/sproutLayout.js'
import { resolveStyle } from './style.js'

const sha = (s: string): string => createHash('sha1').update(s).digest('hex')

// Hashes of the output before styles existed: a style that is not given must never change the picture.
const PINNED: [string, Variant, Density, string][] = [
  ['about', 'corners', 2, 'e3b0e34e3f985d7760e782415c7be58a60c0e935'],
  ['hero', 'burst', 3, 'fe58e0e3faaed8171cd49b67f492b8f0fe2e1146'],
  ['fern', 'wrap', 1, 'a1142ec73c6d739ed188af8f8658d86c51dfda0b'],
  ['lost', 'hang', 2, '75277ef15bf675c42d00f714e7b7c5eab09654dc'],
  ['dash', 'climb', 2, '6c4dd3bccb719179e6ed557112ace9dd1a1761be'],
  ['login', 'edge', 2, '9b11d65327322e9de795f465e143bb918e3ce4d4'],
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
