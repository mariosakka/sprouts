export interface Pt {
  x: number
  y: number
}

/** A point on a path with the tangent angle in degrees (direction of travel, 0 = +x, 90 = down). */
export interface Anchor extends Pt {
  angle: number
}

export interface Cubic {
  p0: Pt
  p1: Pt
  p2: Pt
  p3: Pt
}

/** Cubic segments plus cumulative arc lengths; see `pathModel`, `parsePath`, `pointAt`. */
export interface PathModel {
  segs: Cubic[]
  /** Per-segment arc-length tables (16 steps). */
  tabs: number[][]
  /** Cumulative length at the end of each segment. */
  cum: number[]
  total: number
  /** SVG `d`. */
  d: string
}

export type Species = 'bloom' | 'cornflower' | 'bell' | 'forgetmenot' | 'daisy'

export interface Palette {
  /** Radial gradient stops, base to tip, for the outer petal layer. */
  outer: [string, string, string]
  /** Same for inner layers. */
  inner: [string, string, string]
  edge: string
  vein: string
  glow: string
  center: string
  filament: string
  anther: string
  pollen: string
  sepal: string
}

/** Tunable shape of one flower; `FLOWER_SPECIES` holds a preset per species. */
export interface FlowerSpec {
  petals: number
  /** 1 to 3 layers; outer layers are larger and offset by half a step. */
  layers: number
  length: number
  width: number
  /** Tip sharpness 0 (round) to 1 (pointed). */
  sharp: number
  /** Left/right asymmetry amount per petal. */
  skew: number
  /** Random variation of length, width and angle (0..0.3). */
  vary: number
  /** Degrees covered by the petals: 360 is a rosette, less is a fan (bell). */
  spread: number
  centerR: number
  stamens: number
  /** Filament length as a fraction of petal length. */
  stamenLen: number
  antherR: number
  sepals: number
  sepalLen: number
  palette: Palette
}

export interface PetalGeom {
  layer: number
  index: number
  /** Final angle around the axis in degrees (-180..180). */
  angle: number
  /** Petal outline, base at the origin, tip towards -y. */
  d: string
  veins: string
  length: number
}

export interface StamenGeom {
  filament: string
  ax: number
  ay: number
  r: number
  specks: { x: number; y: number; r: number }[]
}

export interface SepalGeom {
  angle: number
  d: string
}

/**
 * One flower in local coordinates: the receptacle (base) is the origin and the axis points to -y.
 * Place it with `translate(tip) rotate(rotate)` so the base sits exactly on a stem end.
 */
export interface FlowerGeometry {
  species: Species | 'custom'
  seed: number
  palette: Palette
  layers: number
  petals: PetalGeom[]
  sepals: SepalGeom[]
  stamens: StamenGeom[]
  centerR: number
  receptacleR: number
  glowR: number
  /** Largest distance from the origin to a petal tip. */
  extent: number
  /** A bud that never opens. */
  closed: boolean
}

export interface GrowthPhase {
  /** Vine, branch and stem drawing. */
  stem: number
  leaf: number
  calyx: number
  /** Closed bud swelling. */
  bud: number
  /** All petals opening (outer layer first). */
  open: number
  /** Filaments growing out of the centre. */
  stamen: number
  /** Anthers and pollen. */
  pollen: number
  /** Everything finished: gentle sway. */
  idle: boolean
}

export interface PlantSpec {
  species: Species
  seed: number
  /** Where the stem leaves the vine (use `pointAt`). */
  anchor: Anchor
  /** Which side of the vine the stem leaves on (default 1). */
  side?: 1 | -1
  /** Stem length in px (default 60). */
  reach?: number
  /** Multiplier on the species display size (default 1). */
  size?: number
  /** Leaves along the stem (default 2). */
  leaves?: number
  /** Side branches off the stem, each with its own smaller flower (default 0). */
  branches?: number
  /** A closed bud instead of an open flower. */
  bud?: boolean
  /** Degrees between the vine tangent and the stem start (default 120, use ~45 on a stem). */
  spread?: number
  /** Species of the side branches, cycled. */
  branchSpecies?: Species[]
  /** Override the species palette (side branches inherit it). */
  palette?: Palette
  /** Petal overrides for every flower of this plant. */
  shape?: PetalShapeSpec
}

export interface PlantNode {
  stem: PathModel
  tip: Anchor
  flower: FlowerGeometry
  /** Placement of the flower: base at the stem tip, axis along the tip tangent plus `tilt`. */
  at: { x: number; y: number; rotate: number; scale: number }
  /** Declared natural tilt in degrees; `at.rotate === tip.angle + 90 + tilt`. */
  tilt: number
  leaves: { x: number; y: number; rotate: number; size: number }[]
  /** Plant progress at which this node starts growing. */
  start: number
  /** Where this node leaves the main stem, 0..1 of its length (0 for the main node). */
  branchAt: number
}

export interface PlantGeometry {
  nodes: PlantNode[]
  bounds: { x0: number; x1: number; y0: number; y1: number }
}

/** Arrangement of a `Sprouts` overlay; `auto` picks one from the seed. */
export type SproutVariant = 'corners' | 'edge' | 'wrap' | 'hang' | 'climb' | 'burst' | 'frame' | 'top' | 'bottom' | 'sides'
/** 1 = about 3-4 flowers, 2 = about 6-9, 3 = about 10-14 per parent. */
export type SproutDensity = 1 | 2 | 3

export interface SproutLayoutOptions {
  seed: string | number
  variant?: SproutVariant | 'auto'
  density?: SproutDensity
  /** Parent box size in px (the art's coordinate system has the parent at 0,0 to width,height). */
  width: number
  height: number
  reach?: number
  /** Only grow these species (default: the five classics). */
  species?: readonly Species[]
  /** Draw vines and leaves only; the layout of both is unchanged. */
  noPlants?: boolean
  /** Petal overrides for every flower. */
  shape?: PetalShapeSpec
}

export interface SproutVine {
  id: string
  path: PathModel
  /** Stroke width in px. */
  width: number
  /** ms after the trigger. */
  delay: number
  duration: number
  /** Ease-out exponent of the draw: drawn = 1 - (1 - t) ** ease. */
  ease: number
}

export interface SproutPlant {
  id: string
  spec: PlantSpec
  delay: number
  duration: number
  /** Open flowers on this plant counted in the density band (main plus side branches; 0 for buds and fillers). */
  flowers: number
  /** Index in `vines` of the vine the plant grows from, and how far along it (0..1). */
  vine: number
  at: number
  /** A main flower, a bud, or a tiny filler blossom. */
  kind: 'flower' | 'bud' | 'filler'
}

export interface SproutLeaf {
  id: string
  x: number
  y: number
  rotate: number
  size: number
  delay: number
  duration: number
}

export interface SproutLayout {
  variant: SproutVariant
  width: number
  height: number
  reach: number
  vines: SproutVine[]
  plants: SproutPlant[]
  leaves: SproutLeaf[]
  /** Open flowers in total. */
  flowers: number
  buds: number
  /** Tiny filler blossoms (not counted in `flowers`). */
  fillers: number
  /** ms until everything is grown. */
  total: number
}

/** Petal-shape overrides applied on top of each species' own preset (see `SproutStyle.petals`). */
export interface PetalShapeSpec {
  count?: number
  layers?: number
  /** Multiplier on the species petal width. */
  width?: number
  sharp?: number
  skew?: number
  spread?: number
}
