import type { PlantGeometry, SproutLeaf, SproutVine } from '../garden/types.js'

/** A vine stem drawn `drawn` (0..1) of its length. Real-pixel dashes: never pathLength (librsvg ignores it). */
export function renderVine(_vine: SproutVine, _drawn: number, _uid: string): string {
  throw new Error('renderVine: not implemented')
}

/** A leaf on a vine, `grown` 0..1 (already eased by the caller). */
export function renderLeaf(_leaf: SproutLeaf, _grown: number, _uid: string): string {
  throw new Error('renderLeaf: not implemented')
}

export interface PlantRenderOptions { uid: string; idle?: boolean; swayTime?: number }

/** A grown plant (stems, leaves, flowers, branches) at plant progress 0..1. Uses renderFlower for each flower. */
export function renderPlant(_geometry: PlantGeometry, _progress: number, _options: PlantRenderOptions): string {
  throw new Error('renderPlant: not implemented')
}
