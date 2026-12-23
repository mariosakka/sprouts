import { FLOWER_SPECIES } from './garden/flowers.js'
import type { PetalShapeSpec, Species } from './garden/types.js'
import { hex, type SproutColors } from './render/colors.js'

export type StyleName = 'botanical' | 'meadow' | 'thorny' | 'ink' | 'sketch' | 'flat' | 'autumn' | 'night' | 'pastel' | 'lush' | 'delicate' | 'woodcut' | 'watercolor' | 'neon' | 'blueprint' | 'glass'
export type SpikeKind = 'none' | 'thorns' | 'prickles' | 'barbs'

/** Overrides on every flower's petals; omitted fields keep each species' own value. */
export interface PetalShape extends PetalShapeSpec {
  /** Petals per layer, 1 to 40. */
  count?: number
  layers?: 1 | 2 | 3
  /** Multiplier on the species petal width, 0.2 to 4. */
  width?: number
  /** Tip sharpness, 0 (round) to 1 (pointed). */
  sharp?: number
  /** Left/right asymmetry, 0 to 1. */
  skew?: number
  /** Degrees covered by the petals, 20 to 360 (360 is a rosette, less is a fan). */
  spread?: number
}

export interface VineStyle {
  /** Spikes along every vine; they grow with it. Default 'none'. */
  spikes?: SpikeKind
  /** Multiplier on how many spikes, 0.25 to 4. Default 1. */
  spikeDensity?: number
  /** Multiplier on the vine stroke width, 0.5 to 3. Default 1. */
  width?: number
}

export interface LeafStyle {
  /** Multiplier on leaf size, 0.3 to 1.3. Default 1. */
  size?: number
}

export interface DrawStyle {
  /** 'gradient' (default), 'flat' (one solid colour per part), 'wash' (translucent, drawn twice so washes overlap like watercolour) or 'none' (line art; always outlined). */
  fill?: 'gradient' | 'flat' | 'none' | 'wash'
  /** A dark outline around petals and leaves. Default false. */
  outline?: boolean
  /** Outline tone: 'dark' (default) or 'bright' (light tones, for line art on dark pages). */
  outlineColor?: 'dark' | 'bright'
  /** Multiplier on every line width, 0.5 to 3. Default 1. */
  line?: number
  /** Hand-drawn jitter, 0 to 1. Default 0. */
  wobble?: number
}

export interface AuraStyle {
  /** A soft glow behind every flower and a faint halo along each plant stem. Default false. */
  flowers?: boolean
  /** `#rgb` or `#rrggbb`; default: each flower's own glow colour. */
  color?: string
  /** Multiplier on the glow radius and halo width, 0.5 to 3. Default 1. */
  size?: number
  /** Opacity of the ambient aura, 0 to 1. Default 0.35. */
  intensity?: number
  /** The halo around the travelling light (the `aura` option). */
  light?: { /** Multiplier on its stroke widths and lengths, 0.5 to 3. Default 1. */ size?: number }
}

export interface SproutStyle {
  /** Start from this preset; default 'botanical'. Your other fields override it. */
  preset?: StyleName
  /** Which flowers to grow: `'none'` for vines and leaves only, or a list of species. Default: the five classics. */
  flowers?: 'none' | Species[]
  petals?: PetalShape
  vines?: VineStyle
  /** 'none' removes every leaf. */
  leaves?: 'none' | LeafStyle
  draw?: DrawStyle
  aura?: AuraStyle
  /** Default colours of the style; the `colors` option, when given, wins field by field. */
  colors?: SproutColors
}

/** The presets as plain data, to inspect or spread into your own style. */
export const SPROUT_STYLES: Record<StyleName, SproutStyle> = {
  botanical: {},
  meadow: { flowers: ['forgetmenot', 'daisy', 'cornflower'] },
  thorny: { flowers: 'none', vines: { spikes: 'barbs', width: 1.3 }, leaves: { size: 0.8 } },
  ink: { draw: { fill: 'none', outline: true, line: 1.2 } },
  sketch: { draw: { fill: 'flat', outline: true, wobble: 0.8 } },
  flat: { draw: { fill: 'flat' } },
  autumn: { colors: { vine: '#7a4a2a', leaf: '#b8642a', flowers: ['#e8a13a', '#d9622b', '#c23b3b'], glow: '#ffcf6b' } },
  night: { colors: { vine: '#3b4a7a', leaf: '#4a5f9a', flowers: ['#8fa8ff', '#c7a6ff', '#f4f0ff'], glow: '#bcd2ff' } },
  pastel: { colors: { vine: '#8bbfa8', leaf: '#a9d8c0', flowers: ['#f7b6c8', '#c9b8f0', '#fbe3a0'] }, draw: { line: 0.8 } },
  lush: { petals: { layers: 3 }, vines: { width: 1.4 }, leaves: { size: 1.3 } },
  delicate: { petals: { width: 0.7 }, vines: { width: 0.6 }, leaves: { size: 0.7 }, draw: { line: 0.7 } },
  woodcut: { draw: { fill: 'flat', outline: true, line: 1.8, wobble: 0.3 } },
  watercolor: { draw: { fill: 'wash', line: 0.8, wobble: 0.5 }, colors: { vine: '#6f9a8c', leaf: '#8fc4a4', flowers: ['#e58aa6', '#8fb4e8', '#f2c36b', '#b79be0'], glow: '#f6d58a' } },
  neon: { draw: { fill: 'none', outline: true, outlineColor: 'bright', line: 1.2 }, colors: { vine: '#19e3ff', leaf: '#7dff4f', flowers: ['#ff3df2', '#19e3ff', '#7dff4f', '#ffe94d'], glow: '#ff3df2' } },
  blueprint: { draw: { fill: 'none', outline: true, outlineColor: 'bright', line: 0.7 }, colors: { vine: '#cfe6ff', leaf: '#cfe6ff', flowers: ['#e8f3ff', '#b7d6ff'], glow: '#ffffff' } },
  glass: { draw: { fill: 'flat', outline: true, line: 2.2 }, colors: { vine: '#2a2a35', leaf: '#2e9b5a', flowers: ['#d93a3a', '#f0a81e', '#2f6fd6', '#2faa5e'], glow: '#ffd36b' } },
}

/** What the garden generator needs; `species` is undefined for the default list. */
export interface ResolvedStyle {
  species?: readonly Species[]
  noPlants: boolean
  shape?: PetalShapeSpec
  /** Render-level; undefined when everything is at its default. */
  vines?: { spikes: Exclude<SpikeKind, 'none'> | 'none'; spikeDensity: number; width: number }
  leaves?: 'none' | { size: number }
  draw?: { fill: 'gradient' | 'flat' | 'none' | 'wash'; outline: boolean; line: number; wobble: number; outlineColor?: 'bright' }
  /** Render-level; undefined when the aura is at its defaults (nothing ambient, light halo unscaled). */
  auraStyle?: { flowers: boolean; color?: string; size: number; intensity: number; lightSize: number }
  /** The style's own colours; the renderers merge them under the `colors` option. */
  colors?: SproutColors
}

const ALL = Object.keys(FLOWER_SPECIES) as Species[]
const names = Object.keys(SPROUT_STYLES).join(', ')

const FILLS = ['gradient', 'flat', 'none', 'wash']
const SPIKES: SpikeKind[] = ['none', 'thorns', 'prickles', 'barbs']

function rangeOf(name: string, v: number, lo: number, hi: number): void {
  if (!Number.isFinite(v) || v < lo || v > hi) throw new RangeError(`style.${name} must be from ${lo} to ${hi}, got ${v}`)
}

function range(name: string, v: number | undefined, lo: number, hi: number, int = false): void {
  if (v === undefined) return
  if (!Number.isFinite(v) || v < lo || v > hi || (int && !Number.isInteger(v))) throw new RangeError(`style.petals.${name} must be ${int ? 'an integer ' : ''}from ${lo} to ${hi}, got ${v}`)
}

/** Validates a `style` and merges it over its preset. Throws `RangeError` for anything it does not know. */
export function resolveStyle(style?: StyleName | SproutStyle): ResolvedStyle {
  const given: SproutStyle = typeof style === 'string' ? { preset: style } : style ?? {}
  const name = given.preset ?? 'botanical'
  const preset = SPROUT_STYLES[name]
  if (!preset || !Object.hasOwn(SPROUT_STYLES, name)) throw new RangeError(`Unknown style preset '${name}'. Presets: ${names}. For no flowers use { flowers: 'none' }.`)
  const flowers = given.flowers ?? preset.flowers
  const petals = { ...preset.petals, ...given.petals }
  if (Array.isArray(flowers)) {
    if (!flowers.length) throw new RangeError("style.flowers is an empty list; use 'none' for no flowers")
    for (const f of flowers) if (!ALL.includes(f)) throw new RangeError(`Unknown flower '${f}'. Species: ${ALL.join(', ')}`)
  } else if (flowers !== undefined && flowers !== 'none') throw new RangeError("style.flowers must be 'none' or a list of species")
  range('count', petals.count, 1, 40, true)
  if (petals.layers !== undefined && ![1, 2, 3].includes(petals.layers)) throw new RangeError(`style.petals.layers must be 1, 2 or 3, got ${petals.layers}`)
  range('width', petals.width, 0.2, 4)
  range('sharp', petals.sharp, 0, 1)
  range('skew', petals.skew, 0, 1)
  range('spread', petals.spread, 20, 360)
  const v = { ...preset.vines, ...given.vines }
  if (v.spikes !== undefined && !SPIKES.includes(v.spikes)) throw new RangeError(`style.vines.spikes must be one of ${SPIKES.join(', ')}, got ${String(v.spikes)}`)
  if (v.spikeDensity !== undefined) rangeOf('vines.spikeDensity', v.spikeDensity, 0.25, 4)
  if (v.width !== undefined) rangeOf('vines.width', v.width, 0.5, 3)
  const vines = { spikes: v.spikes ?? 'none', spikeDensity: v.spikeDensity ?? 1, width: v.width ?? 1 }
  const leafGiven = given.leaves ?? preset.leaves
  if (leafGiven !== undefined && leafGiven !== 'none' && (typeof leafGiven !== 'object' || leafGiven === null)) throw new RangeError("style.leaves must be 'none' or { size }")
  if (typeof leafGiven === 'object' && leafGiven.size !== undefined) rangeOf('leaves.size', leafGiven.size, 0.3, 1.3)
  const leafSize = typeof leafGiven === 'object' ? leafGiven.size ?? 1 : 1
  const dg = { ...preset.draw, ...given.draw }
  if (dg.fill !== undefined && !FILLS.includes(dg.fill)) throw new RangeError(`style.draw.fill must be one of ${FILLS.join(', ')}, got ${String(dg.fill)}`)
  if (dg.outline !== undefined && typeof dg.outline !== 'boolean') throw new RangeError('style.draw.outline must be true or false')
  if (dg.outlineColor !== undefined && dg.outlineColor !== 'dark' && dg.outlineColor !== 'bright') throw new RangeError(`style.draw.outlineColor must be 'dark' or 'bright', got ${String(dg.outlineColor)}`)
  if (dg.line !== undefined) rangeOf('draw.line', dg.line, 0.5, 3)
  if (dg.wobble !== undefined) rangeOf('draw.wobble', dg.wobble, 0, 1)
  const draw = { fill: dg.fill ?? 'gradient', outline: dg.outline ?? false, line: dg.line ?? 1, wobble: dg.wobble ?? 0, ...(dg.outlineColor === 'bright' ? { outlineColor: 'bright' as const } : {}) }
  const au = { ...preset.aura, ...given.aura }
  if (au.flowers !== undefined && typeof au.flowers !== 'boolean') throw new RangeError('style.aura.flowers must be true or false')
  if (au.color !== undefined) hex(au.color)
  if (au.size !== undefined) rangeOf('aura.size', au.size, 0.5, 3)
  if (au.intensity !== undefined) rangeOf('aura.intensity', au.intensity, 0, 1)
  const lightSize = { ...preset.aura?.light, ...given.aura?.light }.size
  if (lightSize !== undefined) rangeOf('aura.light.size', lightSize, 0.5, 3)
  const aura = { flowers: au.flowers ?? false, ...(au.color ? { color: au.color } : {}), size: au.size ?? 1, intensity: au.intensity ?? 0.35, lightSize: lightSize ?? 1 }
  const list = Array.isArray(flowers) ? [...new Set(flowers)] : undefined
  const isDefault = list && list.length === ALL.length
  return {
    noPlants: flowers === 'none',
    ...(list && !isDefault ? { species: list } : {}),
    ...(Object.keys(petals).length ? { shape: petals } : {}),
    ...(vines.spikes !== 'none' || vines.spikeDensity !== 1 || vines.width !== 1 ? { vines } : {}),
    ...(leafGiven === 'none' ? { leaves: 'none' as const } : leafSize !== 1 ? { leaves: { size: leafSize } } : {}),
    ...(aura.flowers || aura.lightSize !== 1 ? { auraStyle: aura } : {}),
    ...(given.colors || preset.colors ? { colors: { ...preset.colors, ...given.colors } } : {}),
    ...(draw.fill !== 'gradient' || draw.outline || draw.line !== 1 || draw.wobble !== 0 || draw.outlineColor ? { draw } : {}),
  }
}
