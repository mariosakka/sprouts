import { expect, test } from 'vitest'
import sharp from 'sharp'
import { renderAnimation } from './index.js'
test('renders an animated WebP', async () => { const bytes = await renderAnimation({ seed: 1, width: 80, height: 40, format: 'webp', fps: 2 }); const meta = await sharp(bytes, { animated: true }).metadata(); expect(meta.pages).toBeGreaterThan(1); expect(meta.width).toBe(192) })
test('glow renders extra looping frames', async () => {
  const plain = await sharp(await renderAnimation({ seed: 1, width: 80, height: 40, format: 'webp', fps: 5 }), { animated: true }).metadata()
  const glow = await sharp(await renderAnimation({ seed: 1, width: 80, height: 40, format: 'webp', fps: 5, glow: true }), { animated: true }).metadata()
  expect(glow.pages).toBeGreaterThan(plain.pages!)
  expect(glow.loop).toBe(0)
})

test('style changes the render', async () => {
  const o = { seed: 'about', width: 120, height: 90, density: 1, format: 'gif', fps: 8 } as const
  const [a, b] = await Promise.all([renderAnimation(o), renderAnimation({ ...o, style: 'ink' })])
  expect(a.equals(b)).toBe(false)
})
