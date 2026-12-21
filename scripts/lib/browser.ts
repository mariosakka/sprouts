// Draws sprouts around a real HTML component in Chrome and captures stills and GIFs (used by render-screenshots.ts and render-ui.ts).
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { layoutSprouts, renderSproutsSvg, type SproutsOptions, type SvgFrameOptions } from '@mariosakka/sprouts'

export const css = `*{box-sizing:border-box;margin:0}body{position:relative;overflow:hidden;font:15px/1.5 "Segoe UI",system-ui,sans-serif;color:#1d2a22}
button,.btn{display:inline-block;font:600 14px "Segoe UI",system-ui,sans-serif;border:0;border-radius:10px;padding:10px 18px;background:#2f6b45;color:#fff}
.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}.btn.sm{padding:7px 14px;font-size:13px;border-radius:8px}
.sprouts{position:absolute;pointer-events:none;overflow:visible}.sprouts svg{display:block}.light{background:#f6f4ef}.dark{background:#0e1a13;color:#e9efe9}
.card{background:#fff;border-radius:14px;box-shadow:0 1px 0 #ddd8cd,0 8px 24px #1d2a2212;overflow:hidden;height:100%}.muted{color:#6b776f;font-size:13px}`

const FPS = 20
/** Frames of one asset: grow once, then one light pass (same timeline as the renderer package). */
type Frame = Pick<SvgFrameOptions, 'progress' | 'phase' | 'lightPhase'>
export const frames = (opts: SproutsOptions): Frame[] => {
  const { total, vines } = layoutSprouts(opts), step = 1000 / FPS, cycle = Math.ceil(2300 / step)
  // skip the blank wait before the first vine starts, so a loop does not open on an empty box
  const from = Math.max(0, Math.min(...vines.map((v) => v.delay)) - step), count = Math.max(2, Math.ceil((total - from) / step) + 1)
  return [...Array.from({ length: count }, (_, i) => ({ progress: (from + (total - from) * i / (count - 1)) / total, phase: (from + (total - from) * i / (count - 1)) / 14000 })), ...Array.from({ length: cycle }, (_, i) => ({ progress: 1, lightPhase: i / cycle }))]
}
export const encodeGif = async (shots: Buffer[], width: number, height: number) => sharp(Buffer.concat(await Promise.all(shots.map((b: Buffer) => sharp(b).removeAlpha().raw().toBuffer()))), { raw: { width, height: height * shots.length, channels: 3, pageHeight: height } })
  .gif({ loop: 0, delay: shots.map(() => Math.round(1000 / FPS)), colours: 128, effort: 7 }).toBuffer()

export async function session() {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  return {
    close: () => browser.close(),
    /** `html` holds an element with id `box` (see `boxed`); the viewport is that box plus the reach ring around it. */
    async scene({ html, width, height, options, dark = false }: { html: string; width: number; height: number; options: Omit<SproutsOptions, 'width' | 'height'>; dark?: boolean }) {
      const r = Math.max(12, options.reach ?? 56), vw = width + 2 * r, vh = height + 2 * r
      await page.setViewportSize({ width: vw, height: vh })
      await page.setContent(`<!doctype html><style>${css}</style><body class="${dark ? 'dark' : 'light'}" style="width:${vw}px;height:${vh}px">${html}</body>`)
      const box = await page.evaluate((r) => { const b = document.getElementById('box')!; const s = document.createElement('div'); s.className = 'sprouts'; s.id = 'slot'; s.style.cssText = `left:${-r}px;top:${-r}px`; b.appendChild(s); const q = b.getBoundingClientRect(); return { width: Math.round(q.width), height: Math.round(q.height) } }, r)
      const opts = { ...options, ...box }
      const shot = async (o: Partial<SvgFrameOptions>) => { await page.evaluate((svg) => { document.getElementById('slot')!.innerHTML = svg }, renderSproutsSvg({ ...opts, ...o })); return page.screenshot() }
      return { opts, vw, vh, still: (o: Partial<SvgFrameOptions> = {}) => shot({ progress: 1, ...o }), gif: async () => { const shots: Buffer[] = []; for (const f of frames(opts)) shots.push(await shot(f)); return encodeGif(shots, vw, vh) } }
    },
  }
}

/** A sized `#box` wrapper at (reach, reach): for the examples where the component is the whole picture. */
export const boxed = (inner: string, width: number, height: number, reach: number, extra = '') => `<div id="box" style="position:absolute;left:${reach}px;top:${reach}px;width:${width}px;height:${height}px;${extra}">${inner}</div>`

export const components = {
  small: `<div class="card" style="padding:16px"><div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><div style="width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,#9fcbb0,#7fb0c9)"></div><div><b>Weekly digest</b><div class="muted">Every Monday</div></div></div><div class="muted" style="margin-bottom:10px;color:#4a574f">Three new posts from people you follow.</div><span class="btn sm">Read now</span></div>`,
  card: `<div class="card"><div style="height:80px;background:linear-gradient(135deg,#b7d3c0,#8fb6c9)"></div><div style="padding:14px 16px"><b style="font-size:17px">Spring planting guide</b><div class="muted" style="margin:2px 0 10px">6 min read · Gardening</div><span class="btn sm">Read article</span></div></div>`,
  about: `<div class="card" style="padding:16px;text-align:center"><div style="width:44px;height:44px;border-radius:50%;margin:0 auto 6px;background:linear-gradient(135deg,#e7b8c8,#a7c4e8)"></div><b style="font-size:17px">Maya Okafor</b><div class="muted">Botanical illustrator · Lisbon</div><div style="margin:8px 0 10px;color:#4a574f;font-size:13px">Pressed flowers and their gardens.</div><span class="btn sm">Follow</span></div>`,
  hero: `<div style="text-align:center;padding-top:62px"><h1 style="font-size:40px;line-height:1.1;margin-bottom:12px">Grow something<br>that lasts</h1><p style="color:#a9bcaf;margin-bottom:20px">Plan, track and tend every project in one calm place.</p><span class="btn">Start free</span> <span class="btn ghost" style="margin-left:8px">Watch demo</span></div>`,
}
