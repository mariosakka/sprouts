import { pointAt } from '../garden/anchor.js'
import { mulberry32 } from '../garden/rng.js'
import { clamp01 } from '../garden/timeline.js'
import type { SproutVine } from '../garden/types.js'
import type { SpikeKind } from '../style.js'

const num = (n: number): string => String(Math.round(n * 100) / 100)
const rad = (deg: number): number => (deg * Math.PI) / 180

// spacing (px along the vine), length range, base half-width and lean (degrees from the vine, towards the tip) per kind
const KINDS = {
  thorns: { spacing: 20, len: [8, 13], half: 2.4, lean: 65, hook: 0 },
  prickles: { spacing: 8, len: [3.5, 5.5], half: 1.3, lean: 80, hook: 0 },
  barbs: { spacing: 26, len: [11, 17], half: 2.6, lean: 55, hook: 1 },
} as const

export interface SpikeLook { spikes: Exclude<SpikeKind, 'none'>; spikeDensity: number; width: number }

/**
 * Spikes along a vine, alternating sides. Each appears when the vine has been drawn past it and grows to full
 * length over the next 8% of the vine. Render-only: placement uses its own random stream, never the layout's.
 */
export function renderSpikes(vine: SproutVine, drawn: number, index: number, seed: number, look: SpikeLook, color: string): string {
  const k = KINDS[look.spikes]
  const total = vine.path.total
  if (!(total >= 1) || drawn <= 0) return ''
  const rnd = mulberry32((seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0)
  const n = Math.max(1, Math.round((total / k.spacing) * look.spikeDensity))
  const scale = Math.sqrt(look.width)
  let d = ''
  for (let i = 0; i < n; i++) {
    const f = Math.min(0.98, (i + 0.5 + (rnd() - 0.5) * 0.5) / n)
    const long = k.len[0] + rnd() * (k.len[1] - k.len[0])
    const grown = clamp01((drawn - f) / 0.08)
    if (grown <= 0) continue
    const side = i % 2 ? 1 : -1
    const p = pointAt(vine.path, f)
    const t = { x: Math.cos(rad(p.angle)), y: Math.sin(rad(p.angle)) }
    const dir = { x: Math.cos(rad(p.angle + side * k.lean)), y: Math.sin(rad(p.angle + side * k.lean)) }
    const len = long * scale * grown
    const half = k.half * scale
    const a = { x: p.x - t.x * half, y: p.y - t.y * half }
    const b = { x: p.x + t.x * half, y: p.y + t.y * half }
    const tip = { x: p.x + dir.x * len, y: p.y + dir.y * len }
    // a barb hooks back towards the root of the vine; thorns and prickles bow slightly
    const bow = k.hook ? -0.45 : 0.15
    const c = { x: p.x + dir.x * len * 0.55 + t.x * len * bow, y: p.y + dir.y * len * 0.55 + t.y * len * bow }
    d += `M${num(a.x)} ${num(a.y)}Q${num(c.x)} ${num(c.y)} ${num(tip.x)} ${num(tip.y)}L${num(b.x)} ${num(b.y)}Z`
  }
  return d ? `<path d="${d}" fill="${color}"/>` : ''
}
