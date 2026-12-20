import { describe, expect, it, vi } from 'vitest'
import { growPlant } from '../garden/grow.js'
import { parsePath } from '../garden/anchor.js'
import type { SproutLeaf, SproutVine } from '../garden/types.js'
import { renderLeaf, renderPlant, renderVine } from './plant.js'

vi.mock('./flower.js', () => ({ renderFlower: (_g: unknown, p: number, o: { uid: string }) => `<g data-flower="${o.uid}" data-p="${p}"/>` }))

const vine: SproutVine = { id: 'v', path: parsePath('M0 0 C40 0 60 40 100 40'), width: 3, delay: 0, duration: 1000, ease: 2 }
const leaf: SproutLeaf = { id: 'l', x: 10, y: 20, rotate: 30, size: 0.5, delay: 0, duration: 800 }
const geo = growPlant({ species: 'bloom', seed: 3, anchor: { x: 50, y: 50, angle: 0 }, reach: 60, leaves: 2, branches: 2 })

describe('renderVine', () => {
  it('draws nothing at 0 and uses real px dashes, never pathLength', () => {
    expect(renderVine(vine, 0, 'u')).toBe('')
    const half = renderVine(vine, 0.5, 'u')
    expect(half).not.toContain('pathLength')
    const len = vine.path.total + 1
    expect(half).toContain(`stroke-dashoffset="${Math.round(len * 0.5 * 1000) / 1000}"`)
    expect(renderVine(vine, 1, 'u')).toContain('stroke-dashoffset="0"')
    expect(renderVine(vine, 0.5, 'u')).toBe(half)
  })
})

describe('renderLeaf', () => {
  it('is hidden at 0, scales by size*grown and uses uid-prefixed gradient', () => {
    expect(renderLeaf(leaf, 0, 'u')).toBe('')
    const s = renderLeaf(leaf, 1, 'u')
    expect(s).toContain('translate(10 20) rotate(30)')
    expect(s).toContain('scale(0.5)')
    expect(s).toContain('id="u-l"')
    expect(s).toContain('url(#u-l)')
    expect(s).not.toContain('style=')
  })
})

describe('renderPlant', () => {
  it('draws stems, leaves and one flower per node with distinct uids', () => {
    const out = renderPlant(geo, 1, { uid: 'p' })
    expect(out).not.toContain('pathLength')
    expect(out).not.toContain('style=')
    expect(out.match(/stroke-width="2.2"/g)).toHaveLength(geo.nodes.length)
    expect(out.match(/data-flower="p-n\d+"/g)).toHaveLength(geo.nodes.length)
    expect(renderPlant(geo, 1, { uid: 'p' })).toBe(out)
  })
  it('is empty-ish at 0: no stems, no leaves', () => {
    const out = renderPlant(geo, 0, { uid: 'p' })
    expect(out).not.toContain('stroke-dasharray')
    expect(out).not.toContain('<path')
  })
})
