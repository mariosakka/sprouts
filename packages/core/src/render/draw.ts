/** How things are drawn: resolved from `style.draw`. Undefined everywhere means the default gradient look. */
export interface DrawLook { fill: 'gradient' | 'flat' | 'none' | 'wash'; outline: boolean; line: number; wobble: number; /** 'bright' outlines with the light tones; absent means dark. */ outlineColor?: 'dark' | 'bright' }

/** Line art: no fill means the outline has to carry the shape. */
export const inked = (d?: DrawLook): boolean => Boolean(d && (d.outline || d.fill === 'none'))

/** Stroke width multiplier. */
export const lineOf = (d?: DrawLook): number => d?.line ?? 1

/** `d` with every coordinate nudged by up to `amount * 1.6` units, repeatably: the offsets come from a hash of the path and `salt`, not from a random stream. */
export function wobble(d: string, amount: number | undefined, salt = ''): string {
  if (!amount) return d
  let h = 2166136261
  for (const c of d + salt) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return d.replace(/-?\d+(?:\.\d+)?/g, (v) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    const r = ((h >>> 0) / 4294967296) * 2 - 1
    return String(Math.round((Number(v) + r * amount * 1.6) * 100) / 100)
  })
}
