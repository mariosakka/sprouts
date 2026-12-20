import { describe, expect, it } from 'vitest'
import { generateFlower } from '../garden/flowers.js'
import { renderFlower } from './flower.js'

const species = ['bloom', 'cornflower', 'bell', 'forgetmenot', 'daisy'] as const

describe('renderFlower', () => {
  it('is deterministic and avoids CSS-only features', () => {
    for (const s of species) {
      const g = generateFlower(s, 3)
      const a = renderFlower(g, 0.7, { uid: 'x' })
      expect(renderFlower(g, 0.7, { uid: 'x' })).toBe(a)
      expect(a).not.toMatch(/style=|pathLength|transform-box|transform-origin|NaN|undefined/)
      expect(a).toContain('id="x-o"')
    }
  })

  it('grows: nothing but gradients before the calyx, stamens and pollen only at the end', () => {
    const g = generateFlower('bloom', 3)
    expect(renderFlower(g, 0, { uid: 'x' })).not.toContain('<path')
    expect(renderFlower(g, 0.5, { uid: 'x' })).not.toContain(g.palette.anther)
    const full = renderFlower(g, 1, { uid: 'x' })
    expect(full).toContain(g.palette.anther)
    expect(full).toContain(g.palette.pollen)
  })

  it('uses real-pixel dashes: a fully drawn outline has offset 0', () => {
    const full = renderFlower(generateFlower('bloom', 3), 1, { uid: 'x' })
    expect(full).toMatch(/stroke-dasharray="[\d.]+ [\d.]+" stroke-dashoffset="0"/)
  })

  it('sways only when idle, within +-2.5deg and alternating over 14s', () => {
    const g = generateFlower('daisy', 4)
    const angle = (t: number): number => Number(/^<g><defs>.*?<g transform="rotate\(([-\d.]+)\)">/.exec(renderFlower(g, 1, { uid: 'x', idle: true, swayTime: t }))?.[1])
    expect(renderFlower(g, 1, { uid: 'x' })).not.toMatch(/<g transform="rotate\([-\d.]+\)"><path/)
    expect(angle(-4)).toBeCloseTo(-2.5, 3)
    expect(angle(3)).toBeCloseTo(2.5, 3)
    expect(angle(10)).toBeCloseTo(-2.5, 3)
  })
})
