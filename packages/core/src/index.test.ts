import { expect, test } from 'vitest'
import { layoutSprouts, renderSproutsSvg } from './index.js'
test('layout is deterministic', () => expect(layoutSprouts({ seed: 'card', width: 400, height: 200 })).toEqual(layoutSprouts({ seed: 'card', width: 400, height: 200 })))
test('frame progresses vines', () => { const a = renderSproutsSvg({ seed: 1, width: 200, height: 100, progress: 0 }); const b = renderSproutsSvg({ seed: 1, width: 200, height: 100, progress: 1 }); expect(a).not.toEqual(b) })
test('glow adds travelling light only on grown vines and moves with phase', () => {
  const o = { seed: 1, width: 200, height: 100, glow: true }
  const count = (svg: string) => svg.split('#fff3b8').length - 1
  expect(count(renderSproutsSvg({ ...o, progress: 0 }))).toBe(0)
  expect(count(renderSproutsSvg({ ...o, progress: 1 }))).toBe(layoutSprouts(o).vines.length)
  expect(renderSproutsSvg({ ...o, phase: 0 })).not.toEqual(renderSproutsSvg({ ...o, phase: 0.5 }))
  expect(renderSproutsSvg({ ...o, glow: false })).not.toContain('#fff3b8')
})
