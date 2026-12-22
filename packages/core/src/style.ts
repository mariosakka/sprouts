import { FLOWER_SPECIES } from './garden/flowers.js'
import type { PetalShapeSpec, Species } from './garden/types.js'

export type StyleName = 'botanical' | 'meadow'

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

export interface SproutStyle {
  /** Start from this preset; default 'botanical'. Your other fields override it. */
  preset?: StyleName
  /** Which flowers to grow: `'none'` for vines and leaves only, or a list of species. Default: the five classics. */
  flowers?: 'none' | Species[]
  petals?: PetalShape
}

/** The presets as plain data, to inspect or spread into your own style. */
export const SPROUT_STYLES: Record<StyleName, SproutStyle> = {
  botanical: {},
  meadow: { flowers: ['forgetmenot', 'daisy', 'cornflower'] },
}

/** What the garden generator needs; `species` is undefined for the default list. */
export interface ResolvedStyle {
  species?: readonly Species[]
  noPlants: boolean
  shape?: PetalShapeSpec
}

const ALL = Object.keys(FLOWER_SPECIES) as Species[]
const names = Object.keys(SPROUT_STYLES).join(', ')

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
  const list = Array.isArray(flowers) ? [...new Set(flowers)] : undefined
  const isDefault = list && list.length === ALL.length
  return {
    noPlants: flowers === 'none',
    ...(list && !isDefault ? { species: list } : {}),
    ...(Object.keys(petals).length ? { shape: petals } : {}),
  }
}
