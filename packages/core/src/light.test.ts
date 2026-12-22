import { describe, expect, test } from 'vitest'
import { growPlant } from './garden/grow.js'
import { layoutSprouts } from './garden/sproutLayout.js'
import { renderSproutsSvg } from './index.js'

const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const, reach: 56, glow: true }
const CORE = '#fff3b8'
/** The `d` of every path drawn in the light's core colour in a frame. */
const lit = (svg: string): Set<string> => new Set([...svg.matchAll(/<path d="([^"]+)"[^>]*stroke="#fff3b8"/g)].map((m) => m[1]!))

describe('light', () => {
  test('travels from a vine into the stems and branches of its plants', () => {
    const layout = layoutSprouts(o)
    const stems = new Set(layout.plants.flatMap((p) => growPlant(p.spec).nodes.map((n) => n.stem.d)))
    const branches = new Set(layout.plants.flatMap((p) => growPlant(p.spec).nodes.slice(1).map((n) => n.stem.d)))
    expect(branches.size).toBeGreaterThan(0)
    const seen = new Set<string>()
    for (let i = 0; i < 40; i++) for (const d of lit(renderSproutsSvg({ ...o, lightPhase: i / 40 }))) seen.add(d)
    expect([...seen].some((d) => stems.has(d))).toBe(true)
    expect([...seen].some((d) => branches.has(d))).toBe(true)
  })
  test('a plant stem is never lit while the light is not on its own vine', () => {
    const layout = layoutSprouts(o)
    const vineOf = new Map(layout.plants.flatMap((p, pi) => growPlant(p.spec).nodes.map((n) => [n.stem.d, layout.vines[p.vine]!.path.d] as const)))
    for (let i = 0; i < 20; i++) {
      const on = lit(renderSproutsSvg({ ...o, lightPhase: i / 20 }))
      for (const d of on) if (vineOf.has(d)) expect(on.has(vineOf.get(d)!)).toBe(true)
    }
  })
  test('lightSpeed changes the pass, repeats, and one pass still loops', () => {
    for (const lightSpeed of [0.5, 1, 2.5]) {
      const at = (lightPhase: number) => renderSproutsSvg({ ...o, lightSpeed, lightPhase })
      expect(at(0)).toBe(at(1))
      expect(at(0.3)).toBe(at(0.3))
    }
    const phase = (lightSpeed: number) => renderSproutsSvg({ ...o, phase: 0.4, lightSpeed })
    expect(phase(1)).not.toBe(phase(2))
    expect(phase(1)).toBe(renderSproutsSvg({ ...o, phase: 0.4 }))
  })
  test('lightSpeed outside 0.25 to 4 throws', () => {
    for (const lightSpeed of [0, 0.2, 4.1, Number.NaN]) expect(() => renderSproutsSvg({ ...o, lightSpeed })).toThrow(RangeError)
  })
  test('no light without glow, and the core colour is the default one', () => {
    expect(lit(renderSproutsSvg({ ...o, glow: false })).size).toBe(0)
    expect(renderSproutsSvg({ ...o, lightPhase: 0.5 })).toContain(CORE)
  })
})
