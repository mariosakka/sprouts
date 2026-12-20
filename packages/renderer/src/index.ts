import sharp from 'sharp'
import { renderSproutsSvg, type SproutsOptions } from '@mariosakka/sprouts'
export interface RenderOptions extends SproutsOptions { format: 'gif' | 'webp'; fps?: number; holdMs?: number }
export async function renderAnimation(options: RenderOptions): Promise<Buffer> {
  const fps = options.fps ?? 20, step = 1000 / fps, count = Math.max(2, Math.ceil(2800 / step)), cycle = Math.ceil(2400 / step)
  // glow files loop forever: grow, then one full light cycle (phase wraps at 1), then grow again
  const svgs = Array.from({ length: count }, (_, i) => renderSproutsSvg({ ...options, progress: i / (count - 1), phase: (i * step) / 2400 }))
  if (options.glow) for (let i = 1; i <= cycle; i++) svgs.push(renderSproutsSvg({ ...options, progress: 1, phase: ((count - 1) * step + i * step) / 2400 }))
  const frames = svgs.length, w = options.width + 2 * Math.max(12, options.reach ?? 56), h = options.height + 2 * Math.max(12, options.reach ?? 56)
  const pngs = await Promise.all(svgs.map((svg) => sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()))
  const image = sharp(Buffer.concat(pngs), { raw: { width: w, height: h * frames, channels: 4, pageHeight: h } })
  const delay = Array.from({ length: frames }, (_, i) => i === count - 1 && !options.glow ? Math.round(options.holdMs ?? 350) : Math.round(step))
  const loop = options.glow ? 0 : 1
  return options.format === 'gif' ? image.gif({ loop, delay }).toBuffer() : image.webp({ loop, delay }).toBuffer()
}
