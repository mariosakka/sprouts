import sharp from 'sharp'
import { layoutSprouts, renderSproutsSvg, type SproutsOptions } from '@mariosakka/sprouts'
export interface RenderOptions extends SproutsOptions { format: 'gif' | 'webp'; fps?: number; holdMs?: number }
export async function renderAnimation(options: RenderOptions): Promise<Buffer> {
  const fps = options.fps ?? 20, step = 1000 / fps, total = layoutSprouts(options).total, count = Math.max(2, Math.ceil(total / step) + 1), cycle = Math.ceil(2300 / (options.lightSpeed ?? 1) / step)
  // glow files loop forever: grow, then one full light pass (lightPhase wraps at 1), then grow again
  const svgs = Array.from({ length: count }, (_, i) => renderSproutsSvg({ ...options, progress: i / (count - 1), phase: options.glow ? (i / (count - 1)) * total / 14000 : undefined }))
  if (options.glow) for (let i = 0; i < cycle; i++) svgs.push(renderSproutsSvg({ ...options, progress: 1, lightPhase: i / cycle }))
  const frames = svgs.length, reach = Math.max(12, options.reach ?? 56), w = options.width + 2 * reach, h = options.height + 2 * reach
  const pngs = await Promise.all(svgs.map((svg) => sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()))
  const image = sharp(Buffer.concat(pngs), { raw: { width: w, height: h * frames, channels: 4, pageHeight: h } })
  const delay = Array.from({ length: frames }, (_, i) => i === count - 1 && !options.glow ? Math.round(options.holdMs ?? 350) : Math.round(step))
  const loop = options.glow ? 0 : 1
  return options.format === 'gif' ? image.gif({ loop, delay }).toBuffer() : image.webp({ loop, delay }).toBuffer()
}
