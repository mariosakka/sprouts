import { describe, expect, test } from 'vitest'
import { renderSproutsSvg } from './index.js'
import { layoutSprouts } from './garden/sproutLayout.js'
import { resolveStyle } from './style.js'

const o = { seed: 'about', width: 320, height: 200, variant: 'burst' as const, density: 3 as const, progress: 1 }
const count = (svg: string, what: string): number => svg.split(what).length - 1
const on = (aura: object, extra: object = {}) => renderSproutsSvg({ ...o, ...extra, style: { aura: { flowers: true, ...aura } } })

describe('style.aura', () => {
  test('defaults resolve to nothing', () => {
    expect(resolveStyle({ aura: {} })).toEqual({ noPlants: false })
    expect(resolveStyle({ aura: { flowers: false, size: 1, intensity: 0.35, light: { size: 1 } } })).toEqual({ noPlants: false })
    expect(renderSproutsSvg({ ...o, style: { aura: {} } })).toBe(renderSproutsSvg(o))
  })
  test('resolves its options', () => {
    expect(resolveStyle({ aura: { flowers: true, color: '#f0f', size: 2 } }).auraStyle).toEqual({ flowers: true, color: '#f0f', size: 2, intensity: 0.35, lightSize: 1 })
    expect(resolveStyle({ aura: { light: { size: 2 } } }).auraStyle).toMatchObject({ flowers: false, lightSize: 2 })
  })
  test.each([
    { flowers: 1 }, { color: 'red' }, { size: 0.4 }, { size: 3.1 }, { intensity: -0.1 }, { intensity: 1.1 }, { light: { size: 0 } }, { size: NaN },
  ])('rejects %j', (aura) => {
    expect(() => resolveStyle({ aura } as never)).toThrow(RangeError)
  })
  test('draws extra elements only when enabled, for every fill', () => {
    for (const fill of ['gradient', 'flat', 'none'] as const) {
      const off = renderSproutsSvg({ ...o, style: { draw: { fill } } })
      const aura = renderSproutsSvg({ ...o, style: { draw: { fill }, aura: { flowers: true } } })
      expect(count(off, '-a)')).toBe(0)
      expect(count(aura, '-a)')).toBeGreaterThan(0)
    }
    expect(count(on({}), 'stroke-width="9"')).toBeGreaterThan(0)
  })
  test('colour, size and intensity change the output; layout does not', () => {
    const d = on({})
    expect(on({ color: '#ff00ff' })).toContain('#ff00ff')
    expect(on({ color: '#ff00ff' })).not.toBe(d)
    expect(on({ size: 2 })).not.toBe(d)
    expect(on({ intensity: 0.9 })).not.toBe(d)
    expect(on({ intensity: 0 })).toContain('opacity="0"')
    expect(layoutSprouts({ ...o, ...resolveStyle({ aura: { flowers: true, size: 3 } }) })).toEqual(layoutSprouts(o))
  })
  test('light.size scales the halo of the travelling light', () => {
    const f = { glow: true, lightPhase: 0.3 }
    const d = renderSproutsSvg({ ...o, ...f })
    const big = renderSproutsSvg({ ...o, ...f, style: { aura: { light: { size: 2 } } } })
    expect(count(d, 'stroke-width="9"')).toBeGreaterThan(0)
    expect(count(big, 'stroke-width="18"')).toBeGreaterThan(0)
    expect(count(big, 'stroke-width="9"')).toBe(0)
  })
  test('tiny boxes give no NaN or Infinity', () => {
    for (const [width, height] of [[1, 1], [20, 10], [60, 40]]) {
      const svg = renderSproutsSvg({ ...o, width, height, glow: true, phase: 0.4, style: { aura: { flowers: true, size: 3, light: { size: 3 } } } })
      expect(svg).not.toMatch(/NaN|Infinity/)
    }
  })
})
