import type { FlowerGeometry } from '../garden/types.js'

export interface FlowerRenderOptions {
  /** Unique id prefix: gradient/filter ids inside the returned markup are `${uid}-...`. */
  uid: string
  /** Gentle idle sway (only meaningful once progress reaches 1). */
  idle?: boolean
  /** Seconds the sway has been running; drives the sway angle. Default 0. */
  swayTime?: number
}

/** One flower with its receptacle at the origin, drawn at plant progress 0..1. Pure; returns SVG markup (a <g>, with its own <defs>). */
export function renderFlower(_geometry: FlowerGeometry, _progress: number, _options: FlowerRenderOptions): string {
  throw new Error('renderFlower: not implemented')
}
