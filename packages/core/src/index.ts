import { layoutSprouts as layout, SPROUT_VARIANTS } from './garden/sproutLayout.js'
import type { SproutDensity, SproutLayout, SproutVariant } from './garden/types.js'
import type { SproutColors } from './render/colors.js'
import { renderSproutsFrame } from './render/sprouts.js'
import { resolveStyle, SPROUT_STYLES, type LeafStyle, type PetalShape, type SpikeKind, type DrawStyle, type AuraStyle, type SproutStyle, type StyleName, type VineStyle } from './style.js'

export type { SproutLayout, Species } from './garden/types.js'
export type Variant = SproutVariant
export type Density = SproutDensity
export { SPROUT_VARIANTS }
export type { SproutColors, PetalShape, SproutStyle, StyleName, VineStyle, LeafStyle, SpikeKind, DrawStyle, AuraStyle }
export { SPROUT_STYLES }
export { mountSprouts, type MountOptions } from './mount.js'

export interface SproutsOptions {
  seed: string | number
  width: number
  height: number
  /** Default 'auto' (picked from the seed). */
  variant?: Variant | 'auto'
  /** Default 2. */
  density?: Density
  /** Ring around the box the art may use, px. Default 56, min 12. */
  reach?: number
  /** Light pulses travelling along each stem as soon as that sprout has grown. */
  glow?: boolean
  /** Repaint stems, leaves, petals and the light (hex). Geometry stays the same. */
  colors?: SproutColors
  /** Soft halo around the travelling light (needs `glow`). Default true. */
  aura?: boolean
  /** How fast the light travels, 0.25 to 4 times the normal speed (needs `glow`). Default 1. Invalid values throw a RangeError. */
  lightSpeed?: number
  /** A preset name or a style object (preset, flowers, petals, vines, leaves, draw, aura); default 'botanical'. Invalid values throw a RangeError. */
  style?: StyleName | SproutStyle
}

export interface SvgFrameOptions extends SproutsOptions {
  /** 0..1 growth. Default 1. */
  progress?: number
  /** 0..1, wraps: one turn is 14 s of idle sway and 6 light passes. */
  phase?: number
  /** 0..1, wraps: moves the lights through one pass, counted from the end of the growth (use it to loop frames). Default: the lights follow `phase`. */
  lightPhase?: number
}

const base = (o: SproutsOptions) => ({ seed: o.seed, width: o.width, height: o.height, variant: o.variant ?? 'auto', density: o.density ?? 2, reach: Math.max(12, o.reach ?? 56), ...resolveStyle(o.style) })

/** Deterministic layout for a seed; `total` is the ms until everything is grown. */
export function layoutSprouts(options: SproutsOptions): SproutLayout {
  return layout(base(options))
}

/** One frame of the overlay as an SVG string, sized (width + 2 reach) x (height + 2 reach) with origin at -reach. */
export function renderSproutsSvg(options: SvgFrameOptions): string {
  const style = resolveStyle(options.style)
  return renderSproutsFrame({ ...base(options), progress: options.progress, phase: options.phase, lightPhase: options.lightPhase, glow: options.glow, colors: style.colors || options.colors ? { ...style.colors, ...options.colors } : undefined, aura: options.aura, lightSpeed: options.lightSpeed })
}
