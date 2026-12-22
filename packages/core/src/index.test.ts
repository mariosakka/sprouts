import { expect, test } from 'vitest'
import { layoutSprouts, renderSproutsSvg, SPROUT_VARIANTS } from './index.js'

const o = { seed: 'card', width: 320, height: 200 }
const pulses = (svg: string): number => svg.split('stroke="#fff3b8"').length - 1

test('layout is deterministic and has a duration', () => {
  expect(layoutSprouts(o)).toEqual(layoutSprouts(o))
  expect(layoutSprouts(o).total).toBeGreaterThan(0)
  expect(SPROUT_VARIANTS).toContain(layoutSprouts(o).variant)
  expect(layoutSprouts({ ...o, reach: 1 }).reach).toBe(12)
})

test('frame is deterministic, sized with reach, and grows with progress', () => {
  const l = layoutSprouts(o)
  const end = renderSproutsSvg({ ...o, progress: 1 })
  expect(end).toBe(renderSproutsSvg({ ...o, progress: 1 }))
  expect(end).toContain(`width="${o.width + 2 * l.reach}"`)
  expect(end).toContain(`viewBox="${-l.reach} ${-l.reach} `)
  expect(renderSproutsSvg({ ...o, progress: 0 })).not.toEqual(end)
})

test('each sprout lights up as soon as it has grown, out of step with the others', () => {
  const g = { ...o, glow: true }
  expect(pulses(renderSproutsSvg({ ...g, progress: 0 }))).toBe(0)
  const mid = pulses(renderSproutsSvg({ ...g, progress: 0.5 }))
  expect(mid).toBeGreaterThan(0)
  expect(mid).toBeLessThan(pulses(renderSproutsSvg({ ...g, progress: 1 })))
  const offsets = new Set(renderSproutsSvg({ ...g, progress: 1 }).match(/stroke="#fff3b8"[^>]*stroke-dashoffset="[^"]+"/g))
  expect(offsets.size).toBeGreaterThan(1)
  expect(pulses(renderSproutsSvg({ ...g, progress: 1 }))).toBeGreaterThanOrEqual(layoutSprouts(o).vines.length)
  expect(renderSproutsSvg({ ...g, phase: 0 })).not.toEqual(renderSproutsSvg({ ...g, phase: 0.5 }))
  expect(pulses(renderSproutsSvg({ ...o, progress: 1 }))).toBe(0)
  expect(renderSproutsSvg({ ...o, glow: false })).not.toContain('#f2b632')
})

const c = { seed: 'c', width: 320, height: 200, density: 3 as const, glow: true }

test('colors repaint without changing the geometry', () => {
  const plain = renderSproutsSvg(c)
  const painted = renderSproutsSvg({ ...c, colors: { vine: '#a03030', leaf: '#336622', flowers: ['#ff69b4', '#ffd700'], glow: '#00ffcc' } })
  expect(painted).not.toBe(plain)
  for (const hex of ['#a03030', '#336622', '#ff69b4', '#ffd700', '#00ffcc']) expect(painted).toContain(hex)
  expect(painted).not.toContain('#26788d')
  expect(painted.match(/ d="[^"]+"/g)).toEqual(plain.match(/ d="[^"]+"/g))
  expect(renderSproutsSvg({ ...c, colors: {} })).toBe(plain)
})

test('colors reject anything that is not hex', () => {
  expect(() => renderSproutsSvg({ ...c, colors: { vine: 'red" onload="x' } })).toThrow(RangeError)
  expect(() => renderSproutsSvg({ ...c, colors: { flowers: [] } })).toThrow(RangeError)
})

test('aura: false draws only the thin light, without the halo', () => {
  const g = { seed: 'a', width: 320, height: 200, glow: true }
  expect(renderSproutsSvg(g)).toContain('stroke-width="9"')
  const bare = renderSproutsSvg({ ...g, aura: false })
  expect(bare).not.toContain('stroke-width="9"')
  expect(pulses(bare)).toBe(pulses(renderSproutsSvg(g)))
})
