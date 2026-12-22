import { describe, it, expect } from 'vitest'
import { layoutSprouts, pickVariant, SPROUT_VARIANTS, SPROUT_FLOWERS, SPROUT_OVERLAP, SPROUT_GLOW } from './sproutLayout.js'
import { growPlant } from './grow.js'
import { parsePath, pointAt } from './anchor.js'
import { LEAF } from './flowers.js'
import type { Pt, SproutDensity, SproutLayout } from './types.js'

const DENSITIES: SproutDensity[] = [1, 2, 3]
const SIZES: [number, number][] = [[24, 20], [60, 40], [160, 100], [320, 200], [640, 360], [1200, 900], [180, 640], [960, 140]]
// Seeds 0..11 at the default reach, plus a few string seeds at unusual reaches.
const SEEDS: [string | number, number | undefined][] = [...Array.from({ length: 12 }, (_, i): [number, undefined] => [i, undefined]), ['card-a', 32], ['photo', 8], ['wide', 64]]
const LEAF_MODEL = parsePath(LEAF.d.replace(/Z$/, ''))

/** How far a point lies inside the parent rect (negative = outside). */
const depth = (p: Pt, w: number, hh: number): number => Math.min(p.x, w - p.x, p.y, hh - p.y)

/** Every drawn point of a layout: [point, half stroke width]. */
function artPoints(L: SproutLayout): [Pt, number][] {
  const out: [Pt, number][] = []
  const leaf = (x: number, y: number, rot: number, size: number): void => {
    const c = Math.cos((rot * Math.PI) / 180)
    const s = Math.sin((rot * Math.PI) / 180)
    for (let f = 0; f <= 1; f += 1 / 32) {
      const q = pointAt(LEAF_MODEL, f)
      out.push([{ x: x + (q.x * c - q.y * s) * size, y: y + (q.x * s + q.y * c) * size }, 0.5])
    }
  }
  for (const v of L.vines) for (let f = 0; f <= 1; f += 1 / 200) out.push([pointAt(v.path, f), v.width / 2])
  for (const lf of L.leaves) leaf(lf.x, lf.y, lf.rotate, lf.size)
  for (const p of L.plants) {
    for (const n of growPlant(p.spec).nodes) {
      for (let f = 0; f <= 1; f += 1 / 40) out.push([pointAt(n.stem, f), 1.1])
      for (const l of n.leaves) leaf(l.x, l.y, l.rotate, l.size)
      const r = n.flower.extent * n.at.scale * SPROUT_GLOW // the glow counts
      for (let a = 0; a < 360; a += 15) out.push([{ x: n.at.x + r * Math.cos((a * Math.PI) / 180), y: n.at.y + r * Math.sin((a * Math.PI) / 180) }, 0])
      out.push([{ x: n.at.x, y: n.at.y }, 0])
    }
  }
  return out
}

describe('layoutSprouts containment', () => {
  it('never draws deeper than the allowed overlap inside the parent, nor outside the reach ring', () => {
    let checked = 0
    for (const variant of [...SPROUT_VARIANTS, 'auto'] as const) {
      for (const density of DENSITIES) {
        for (const [w, hh] of SIZES) {
          for (const [seed, rc] of SEEDS) {
            const L = layoutSprouts({ seed, variant, density, width: w, height: hh, reach: rc })
            const reach = L.reach
            const id = `${variant}/${density}/${w}x${hh}/${seed}`
            let deepest = -Infinity
            let ring = 0
            for (const [p, half] of artPoints(L)) {
              deepest = Math.max(deepest, depth(p, w, hh) + half)
              ring = Math.max(ring, -p.x - reach, p.x - w - reach, -p.y - reach, p.y - hh - reach)
              checked++
            }
            expect(deepest, id).toBeLessThanOrEqual(SPROUT_OVERLAP + 1e-6)
            expect(ring, id).toBeLessThanOrEqual(1)
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(100000)
  }, 60000)
  it('keeps the same containment with a species list and a wide petal shape', () => {
    for (const style of [{ species: ['bloom'] as const }, { species: ['daisy', 'bell'] as const, shape: { width: 3, count: 12 } }]) {
      for (const variant of SPROUT_VARIANTS) {
        for (const [w, hh] of [[160, 100], [320, 200], [640, 360]] as const) {
          for (const seed of [1, 2, 3, 'card-a']) {
            const L = layoutSprouts({ seed, variant, density: 3, width: w, height: hh, ...style })
            let deepest = -Infinity
            let ring = 0
            for (const [p, half] of artPoints(L)) {
              deepest = Math.max(deepest, depth(p, w, hh) + half)
              ring = Math.max(ring, -p.x - L.reach, p.x - w - L.reach, -p.y - L.reach, p.y - hh - L.reach)
            }
            expect(deepest, `${variant}/${w}/${seed}`).toBeLessThanOrEqual(SPROUT_OVERLAP + 1e-6)
            expect(ring, `${variant}/${w}/${seed}`).toBeLessThanOrEqual(1)
          }
        }
      }
    }
  }, 60000)
  it('clamps a reach below 12px to 12', () => {
    expect(layoutSprouts({ seed: 1, width: 300, height: 200, reach: 4 }).reach).toBe(12)
  })
  it('anchors every plant on a vine', () => {
    for (const variant of SPROUT_VARIANTS) {
      const L = layoutSprouts({ seed: 3, variant, density: 3, width: 320, height: 200 })
      for (const p of L.plants) {
        const a = p.spec.anchor
        const near = Math.min(...L.vines.map((v) => Math.min(...Array.from({ length: 401 }, (_, i) => { const q = pointAt(v.path, i / 400); return Math.hypot(q.x - a.x, q.y - a.y) }))))
        expect(near, `${variant} ${p.id}`).toBeLessThan(1)
      }
    }
  })
})

describe('layoutSprouts variety', () => {
  it('is deterministic per seed and differs between seeds', () => {
    for (const variant of SPROUT_VARIANTS) {
      const o = { seed: 'x', variant, density: 2 as const, width: 320, height: 200 }
      expect(layoutSprouts(o)).toEqual(layoutSprouts(o))
      expect(layoutSprouts(o).vines[0]?.path.d).not.toBe(layoutSprouts({ ...o, seed: 'y' }).vines[0]?.path.d)
    }
  })
  it('auto picks a variant from the seed: neighbouring numeric seeds differ, strings spread too', () => {
    for (let s = 0; s < 30; s++) expect(pickVariant(s)).not.toBe(pickVariant(s + 1))
    expect(new Set(Array.from({ length: 12 }, (_, i) => pickVariant(i))).size).toBe(SPROUT_VARIANTS.length)
    expect(new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map(pickVariant)).size).toBeGreaterThanOrEqual(4)
    expect(layoutSprouts({ seed: 7, width: 300, height: 200 }).variant).toBe(pickVariant(7))
  })
  it('grows the stated number of flowers per density, plus buds and leaves, in varied species, sizes and colours', () => {
    const species = new Set<string>()
    const palettes = new Set<string>()
    for (const variant of SPROUT_VARIANTS) {
      for (const density of DENSITIES) {
        for (const [w, hh] of [[160, 100], [320, 200], [640, 360], [1200, 900], [180, 640], [960, 140]] as const) {
          for (let seed = 0; seed < 8; seed++) {
            const L = layoutSprouts({ seed, variant, density, width: w, height: hh })
            const [lo, hi] = SPROUT_FLOWERS[density]
            const id = `${variant}/${density}/${w}x${hh}/${seed}`
            expect(L.flowers, id).toBeGreaterThanOrEqual(lo)
            expect(L.flowers, id).toBeLessThanOrEqual(hi)
            expect(L.flowers, id).toBe(L.plants.reduce((a, p) => a + p.flowers, 0))
            expect(L.buds, id).toBeGreaterThanOrEqual(1)
            expect(L.fillers + L.buds, id).toBeGreaterThanOrEqual(density + 1) // buds and tiny filler blossoms between the flowers
            expect(L.leaves.length, id).toBeGreaterThanOrEqual(density + 1)
            for (const p of L.plants) {
              species.add(p.spec.species)
              palettes.add(growPlant(p.spec).nodes[0]?.flower.palette.outer[1] ?? '')
            }
          }
        }
      }
    }
    expect([...species].sort()).toEqual(['bell', 'bloom', 'cornflower', 'daisy', 'forgetmenot'])
    expect(palettes.size).toBeGreaterThanOrEqual(8) // 5 species palettes plus extra blue, violet and pale hues
    const sizes = layoutSprouts({ seed: 4, variant: 'corners', density: 3, width: 640, height: 360 }).plants.map((p) => growPlant(p.spec).nodes[0]).map((n) => (n ? n.flower.extent * n.at.scale : 0))
    expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThan(1.6) // small to large
  })
  it('grows bigger flowers at the default desktop reach, with some showpieces, and more flowers on bigger parents', () => {
    const radii = Array.from({ length: 30 }, (_, seed) => layoutSprouts({ seed, density: 2, width: 420, height: 260, reach: 56 }))
      .flatMap((L) => L.plants.filter((p) => p.kind === 'flower').map((p) => { const n = growPlant(p.spec).nodes[0]; return n ? n.flower.extent * n.at.scale : 0 }))
    expect(Math.max(...radii)).toBeGreaterThan(22)
    expect(radii.filter((r) => r > 16).length / radii.length).toBeGreaterThan(0.2)
    const mean = (w: number, hh: number): number => Array.from({ length: 24 }, (_, seed) => layoutSprouts({ seed, density: 2, width: w, height: hh, reach: 56 }).flowers).reduce((a, b) => a + b) / 24
    expect(mean(900, 500)).toBeGreaterThan(mean(160, 100) + 1)
  })
  it('burst sprouts always end in a flower or bud (no bare whiskers)', () => {
    for (let seed = 0; seed < 24; seed++) {
      const L = layoutSprouts({ seed, variant: 'burst', density: 2, width: 360, height: 220, reach: 56 })
      for (const v of L.vines) {
        const end = pointAt(v.path, 1)
        const tip = L.plants.some((p) => Math.hypot(p.spec.anchor.x - end.x, p.spec.anchor.y - end.y) < 1)
        expect(tip, `${seed} ${v.id}`).toBe(true)
      }
      expect(Math.min(...L.vines.map((v) => v.path.total))).toBeGreaterThan(25) // real branches, not stubs
    }
  })
  it('starts vines out of sync (staggered up to ~1.4s, not left to right) and blooms in an irregular order', () => {
    let unsortedVines = 0
    let unsortedPlants = 0
    for (let seed = 0; seed < 12; seed++) {
      const L = layoutSprouts({ seed, variant: 'burst', density: 3, width: 640, height: 360 })
      const ds = L.vines.map((v) => v.delay)
      expect(Math.min(...ds)).toBeGreaterThan(0) // a moment after the card itself appears
      expect(Math.max(...ds)).toBeLessThanOrEqual(2200)
      expect(new Set(ds).size).toBe(ds.length)
      expect(new Set(L.vines.map((v) => v.duration)).size).toBeGreaterThan(1)
      expect(new Set(L.vines.map((v) => v.ease)).size).toBeGreaterThan(1)
      const byX = [...L.vines].sort((a, b) => (a.path.segs[0]?.p0.x ?? 0) - (b.path.segs[0]?.p0.x ?? 0)).map((v) => v.delay)
      if (byX.some((d, i) => i && d < (byX[i - 1] ?? 0))) unsortedVines++
      const px = [...L.plants].sort((a, b) => a.spec.anchor.x - b.spec.anchor.x).map((p) => p.delay)
      if (px.some((d, i) => i && d < (px[i - 1] ?? 0))) unsortedPlants++
      expect(L.total).toBeGreaterThanOrEqual(Math.max(...L.plants.map((p) => p.delay + p.duration)))
    }
    expect(unsortedVines).toBeGreaterThan(8)
    expect(unsortedPlants).toBeGreaterThan(8)
  })
})
