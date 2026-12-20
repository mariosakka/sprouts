import { describe, it, expect } from 'vitest'
import { pointAt, parsePath, distanceToPath } from './anchor.js'
import { FLOWER_SPECIES, generateFlower } from './flowers.js'
import { growPlant } from './grow.js'
import { phase, petalPhase, PHASES, reachDelay } from './timeline.js'
import type { Cubic, PlantSpec, Species } from './types.js'

// A long downward S-curve standing in for any vine path.
const VINE = parsePath('M90 0 C90 150 40 250 60 400 S130 700 90 1000 S40 1300 80 1600')

describe('path anchoring', () => {
  const vine = VINE
  it('pointAt returns points on the curve, with ordered y and a tangent', () => {
    let prevY = -1
    for (let f = 0; f <= 1; f += 0.05) {
      const a = pointAt(vine, f)
      expect(distanceToPath(vine, a, 300)).toBeLessThan(0.1)
      expect(a.y).toBeGreaterThanOrEqual(prevY)
      prevY = a.y
      expect(a.angle).toBeGreaterThan(0) // the vine runs downwards
      expect(a.angle).toBeLessThan(180)
    }
    expect(pointAt(vine, 0).y).toBe(0)
    expect(pointAt(vine, 1).y).toBeCloseTo(1600, 0)
  })
  it('parsePath handles M/C/Q/L and rejects unsupported commands', () => {
    const m = parsePath('M0 0 L10 0 Q20 0 20 10 C20 20 30 30 40 30 S50 20 60 30')
    expect(m.segs).toHaveLength(4)
    expect(m.segs[3]?.p1).toEqual({ x: 50, y: 30 })
    expect(parsePath('M0 0 C0 10 10 20 20 20 S40 10 40 0').segs[1]?.p1).toEqual({ x: 30, y: 20 })
    expect(pointAt(m, 0)).toMatchObject({ x: 0, y: 0 })
    expect(pointAt(m, 1).x).toBeCloseTo(60)
    expect(() => parsePath('M0 0 A5 5 0 0 1 10 10')).toThrow()
    expect(() => parsePath('L0 0')).toThrow()
  })
})

describe('generateFlower', () => {
  const species = Object.keys(FLOWER_SPECIES) as Species[]
  it('is deterministic for a seed and varies between seeds', () => {
    for (const sp of species) expect(generateFlower(sp, 4)).toEqual(generateFlower(sp, 4))
    expect(generateFlower('bloom', 4).petals[0]?.d).not.toBe(generateFlower('bloom', 5).petals[0]?.d)
  })
  it('layers get smaller towards the centre and are offset by half a step', () => {
    const f = generateFlower('bloom', 1)
    const mean = (l: number): number => { const ps = f.petals.filter((p) => p.layer === l); return ps.reduce((a, p) => a + p.length, 0) / ps.length }
    expect(f.layers).toBe(2)
    expect(mean(0)).toBeGreaterThan(mean(1))
    expect(f.petals).toHaveLength(10)
    const a0 = f.petals.find((p) => p.layer === 0 && p.index === 0)?.angle ?? 0
    const a1 = f.petals.find((p) => p.layer === 1 && p.index === 0)?.angle ?? 0
    expect(Math.abs(a1 - a0)).toBeGreaterThan(20) // 36 degrees apart, give or take variation
  })
  it('every species has petals and stamens, and a closed bud has no stamens', () => {
    for (const sp of species) {
      const f = generateFlower(sp, 2)
      expect(f.petals.length).toBeGreaterThan(4)
      expect(f.stamens.length).toBeGreaterThan(0)
      expect(f.extent).toBeGreaterThan(10)
      expect(generateFlower(sp, 2, { closed: true }).stamens).toHaveLength(0)
    }
  })
})

describe('growPlant', () => {
  const vine = VINE
  const spec = (species: Species, seed: number, f = 0.4): PlantSpec => ({ species, seed, anchor: pointAt(vine, f), side: seed % 2 ? 1 : -1, reach: 60, branches: 2, leaves: 3 })
  const all = (['bloom', 'cornflower', 'bell', 'forgetmenot', 'daisy'] as Species[]).flatMap((sp) => [1, 2, 3].map((n) => spec(sp, n)))
  const far = { x: 1e9, y: 1e9 }
  it('is deterministic', () => { for (const s of all) expect(growPlant(s)).toEqual(growPlant(s)) })
  it('starts its stem on the vine and places the flower base on the stem end', () => {
    for (const s of all) {
      const g = growPlant(s)
      const start = g.nodes[0]?.stem.segs[0]?.p0 ?? far
      expect(start).toEqual({ x: s.anchor.x, y: s.anchor.y })
      expect(distanceToPath(vine, start, 400)).toBeLessThan(0.1)
      for (const n of g.nodes) {
        const end = n.stem.segs[n.stem.segs.length - 1]?.p3 ?? far
        expect(Math.hypot(n.at.x - end.x, n.at.y - end.y)).toBeLessThan(1e-6)
      }
    }
  })
  it('side branches start on their parent stem', () => {
    for (const s of all) {
      const [main, ...subs] = growPlant(s).nodes
      expect(subs).toHaveLength(2)
      if (!main) throw new Error('no main node')
      for (const b of subs) expect(distanceToPath(main.stem, b.stem.segs[0]?.p0 ?? far, 400)).toBeLessThan(0.1)
    }
  })
  it('flower axis points along the stem end tangent (finite difference of the cubic) plus the declared tilt', () => {
    const bez = (c: Cubic, t: number): { x: number; y: number } => {
      const u = 1 - t
      return {
        x: u * u * u * c.p0.x + 3 * u * u * t * c.p1.x + 3 * u * t * t * c.p2.x + t * t * t * c.p3.x,
        y: u * u * u * c.p0.y + 3 * u * u * t * c.p1.y + 3 * u * t * t * c.p2.y + t * t * t * c.p3.y,
      }
    }
    for (const s of all) for (const n of growPlant(s).nodes) {
      const c = n.stem.segs[n.stem.segs.length - 1]
      if (!c) throw new Error('no stem')
      const e = bez(c, 1)
      const near = bez(c, 1 - 1e-7)
      const phi = Math.atan2(e.y - near.y, e.x - near.x) + (n.tilt * Math.PI) / 180
      const th = (n.at.rotate * Math.PI) / 180
      // rotate(th) applied to the flower axis (0, -1)
      expect(Math.sin(th)).toBeCloseTo(Math.cos(phi), 6)
      expect(-Math.cos(th)).toBeCloseTo(Math.sin(phi), 6)
      expect(Math.abs(n.tilt)).toBeLessThanOrEqual(14)
    }
  })
  it('upright species turn skywards at the tip and bells hang down', () => {
    const up = growPlant(spec('bloom', 1)).nodes[0]
    const bell = growPlant(spec('bell', 1)).nodes[0]
    expect(Math.sin(((up?.tip.angle ?? 0) * Math.PI) / 180)).toBeLessThan(-0.5)
    expect(Math.sin(((bell?.tip.angle ?? 0) * Math.PI) / 180)).toBeGreaterThan(0.5)
  })
  it('leaf bases lie on their stem', () => {
    for (const s of all) for (const n of growPlant(s).nodes) for (const l of n.leaves) expect(distanceToPath(n.stem, l, 400)).toBeLessThan(0.1)
  })
})

describe('growth timeline', () => {
  const steps = Array.from({ length: 101 }, (_, i) => i / 100)
  it('is monotonic non-decreasing and ends complete', () => {
    let prev = phase(0)
    for (const p of steps) {
      const cur = phase(p)
      for (const k of ['stem', 'leaf', 'calyx', 'bud', 'open', 'stamen', 'pollen'] as const) {
        expect(cur[k], `${k}@${p}`).toBeGreaterThanOrEqual(prev[k])
        expect(cur[k]).toBeGreaterThanOrEqual(0)
        expect(cur[k]).toBeLessThanOrEqual(1)
      }
      prev = cur
    }
    expect(phase(1)).toMatchObject({ stem: 1, leaf: 1, calyx: 1, bud: 1, open: 1, stamen: 1, pollen: 1, idle: true })
    expect(phase(0.99).idle).toBe(false)
    expect(phase(-3).stem).toBe(0)
    expect(phase(9).pollen).toBe(1)
  })
  it('orders the stages: stem, bud, open, then stamens, then pollen', () => {
    for (const p of steps) {
      const ph = phase(p)
      if (ph.bud > 0) expect(ph.stem).toBeGreaterThan(0.9)
      if (ph.open > 0) expect(ph.bud).toBe(1)
      if (ph.stamen > 0) expect(ph.open).toBe(1)
      if (ph.pollen > 0) expect(ph.stamen).toBeGreaterThan(0.85)
      if (p <= PHASES.pollen[0]) expect(ph.pollen).toBe(0)
    }
  })
  it('all petals are fully unfurled before any pollen, outer layer first', () => {
    const f = generateFlower('bloom', 3)
    const per = f.petals.length / f.layers
    const open = phase(PHASES.pollen[0]).open
    for (const p of f.petals) expect(petalPhase(open, p.layer, f.layers, p.index, per)).toBe(1)
    for (let o = 0; o <= 1; o += 0.05) {
      const outer = Math.max(...f.petals.filter((p) => p.layer === 0).map((p) => petalPhase(o, 0, f.layers, p.index, per)))
      const inner = Math.max(...f.petals.filter((p) => p.layer === 1).map((p) => petalPhase(o, 1, f.layers, p.index, per)))
      expect(outer).toBeGreaterThanOrEqual(inner)
    }
  })
  it('reachDelay scales a clamped fraction by the duration', () => {
    expect(reachDelay(0, 1000)).toBe(0)
    expect(reachDelay(0.5, 1000)).toBe(500)
    expect(reachDelay(2, 1000)).toBe(1000)
    expect(reachDelay(-1, 1000)).toBe(0)
  })
})
