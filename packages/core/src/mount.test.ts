import { expect, test } from 'vitest'
import { mountSprouts } from './index.ts'

// The animation itself is tested in real Chrome (scripts/browser); this is the part that needs no DOM.
test('fps outside 5 to 60 is rejected before anything is drawn', () => {
  const el = {} as HTMLElement
  for (const fps of [0, 4, 61, Number.NaN]) expect(() => mountSprouts(el, { seed: 1, fps })).toThrow(RangeError)
})
