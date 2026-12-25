import { resolve } from 'node:path'
import { chromium, type Browser, type Page } from 'playwright-core'
import { build } from 'vite'
import { afterAll, beforeAll, expect, test } from 'vitest'

// Real Chrome, real layout, real requestAnimationFrame and IntersectionObserver: the live components and mountSprouts.
// Skipped when Chrome is missing, unless CI is set (CI must have it).
const root = resolve(import.meta.dirname, '../..')
let browser: Browser | undefined, bundle = ''

beforeAll(async () => {
  try { browser = await chromium.launch({ channel: 'chrome' }) } catch (e) { if (process.env.CI) throw e }
  const out = await build({
    configFile: false, logLevel: 'silent', root,
    resolve: { alias: { '@mariosakka/sprouts': resolve(root, 'packages/core/src/index.ts') } },
    define: { 'process.env.NODE_ENV': '"production"' },
    build: { write: false, lib: { entry: resolve(root, 'scripts/browser/entry.ts'), formats: ['iife'], name: 'entry' } },
  })
  const first = (Array.isArray(out) ? out[0]! : out as { output: { code?: string }[] }).output[0] as { code: string }
  bundle = first.code
}, 120000)
afterAll(async () => { await browser?.close() })

const open = async (reducedMotion: 'reduce' | 'no-preference' = 'no-preference'): Promise<Page> => {
  const page = await browser!.newPage({ viewport: { width: 800, height: 600 }, reducedMotion })
  await page.setContent('<body style="margin:0"><div style="height:0" id="top"></div><div id="box" style="position:relative;width:320px;height:200px"><div id="host" style="width:320px;height:200px"></div></div><div style="height:3000px"></div></body>')
  await page.addScriptTag({ content: bundle })
  // Counts how often the sprouts element is rewritten.
  await page.evaluate(() => {
    const w = window as unknown as { writes: number }
    w.writes = 0
    new MutationObserver((list) => { w.writes += list.length }).observe(document.getElementById('box')!, { childList: true, subtree: true })
  })
  return page
}
const writes = (page: Page) => page.evaluate(() => (window as unknown as { writes: number }).writes)
const html = (page: Page) => page.evaluate(() => document.getElementById('host')!.innerHTML)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type Api = { mountSprouts: (el: HTMLElement, o: object) => () => void; mountVue: (el: HTMLElement, p: object) => { set: (p: object) => void; unmount: () => void }; mountReact: (el: HTMLElement, p: object) => { set: (p: object) => void; unmount: () => void } }
declare global { interface Window { sprouts: Api; unmountFn?: () => void; handle?: { set: (p: object) => void; unmount: () => void } } }


const live = (name: string, fn: (page: Page) => Promise<void>, reduced: 'reduce' | 'no-preference' = 'no-preference') =>
  test(name, async (ctx) => {
    if (!browser) return ctx.skip()
    const page = await open(reduced)
    try { await fn(page) } finally { await page.close() }
  }, 30000)

live('mountSprouts draws sized to the parent, animates at a capped frame rate, and stop() ends it', async (page) => {
  await page.evaluate(() => { window.unmountFn = window.sprouts.mountSprouts(document.getElementById('host')!, { seed: 'a', glow: true }) })
  await sleep(300)
  expect(await html(page)).toContain('<svg')
  const before = await writes(page)
  await sleep(1000)
  const perSecond = (await writes(page)) - before
  expect(perSecond).toBeGreaterThan(10)
  expect(perSecond).toBeLessThanOrEqual(36) // 30 fps default, not the display's 60 or 120
  await page.evaluate(() => window.unmountFn!())
  const after = await writes(page)
  await sleep(300)
  expect(await writes(page)).toBe(after)
})

live('with reduced motion it draws one finished frame and never animates, unless told to', async (page) => {
  await page.evaluate(() => { window.sprouts.mountSprouts(document.getElementById('host')!, { seed: 'a', glow: true }) })
  await sleep(300)
  const one = await html(page), n = await writes(page)
  expect(one).toContain('<svg')
  await sleep(600)
  expect(await writes(page)).toBe(n)
  expect(await html(page)).toBe(one)
  await page.evaluate(() => { document.getElementById('host')!.innerHTML = ''; window.sprouts.mountSprouts(document.getElementById('host')!, { seed: 'a', glow: true, ignoreReducedMotion: true }) })
  await sleep(600)
  expect((await writes(page)) - n).toBeGreaterThan(5)
}, 'reduce')

live('it pauses while scrolled out of view and resumes when it is back', async (page) => {
  await page.evaluate(() => { window.sprouts.mountSprouts(document.getElementById('host')!, { seed: 'a', glow: true }) })
  await sleep(300)
  await page.evaluate(() => window.scrollTo(0, 2000))
  await sleep(300)
  const away = await writes(page)
  await sleep(500)
  expect(await writes(page)).toBe(away)
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(500)
  expect((await writes(page)) - away).toBeGreaterThan(5)
})

live('the Vue component mounts, regrows when a prop changes even when static, and stops on unmount', async (page) => {
  await page.evaluate(() => { window.handle = window.sprouts.mountVue(document.getElementById('host')!, { seed: 'one', static: true }) })
  await sleep(200)
  const first = await html(page)
  expect(first).toContain('<svg')
  expect(await page.evaluate(() => document.querySelector('.sprouts')!.getAttribute('aria-hidden'))).toBe('true')
  await page.evaluate(() => window.handle!.set({ seed: 'two' }))
  await sleep(200)
  expect(await html(page)).not.toBe(first)
  await page.evaluate(() => window.handle!.set({ static: false, glow: true }))
  await sleep(300)
  await page.evaluate(() => window.handle!.unmount())
  const n = await writes(page)
  await sleep(300)
  expect(await writes(page)).toBe(n)
})

live('the Vue component respects reduced motion and layer="under" isolates the parent', async (page) => {
  await page.evaluate(() => { window.handle = window.sprouts.mountVue(document.getElementById('host')!, { seed: 'one', glow: true, layer: 'under' }) })
  await sleep(300)
  const n = await writes(page)
  await sleep(500)
  expect(await writes(page)).toBe(n)
  expect(await page.evaluate(() => (document.querySelector('.sprouts') as HTMLElement).style.zIndex)).toBe('-1')
  expect(await page.evaluate(() => document.getElementById('host')!.style.isolation)).toBe('isolate')
  await page.evaluate(() => window.handle!.unmount())
  expect(await page.evaluate(() => document.getElementById('host')!.style.isolation)).toBe('')
}, 'reduce')

live('the React component mounts, animates, regrows on a prop change and stops on unmount', async (page) => {
  await page.evaluate(() => { window.handle = window.sprouts.mountReact(document.getElementById('host')!, { seed: 'one', glow: true }) })
  await sleep(300)
  expect(await html(page)).toContain('<svg')
  const n = await writes(page)
  await sleep(500)
  expect((await writes(page)) - n).toBeGreaterThan(5)
  const before = await html(page)
  await page.evaluate(() => window.handle!.set({ seed: 'two', static: true }))
  await sleep(200)
  expect(await html(page)).not.toBe(before)
  await page.evaluate(() => window.handle!.unmount())
  const m = await writes(page)
  await sleep(300)
  expect(await writes(page)).toBe(m)
})

live('the React component respects reduced motion and layer="under" isolates the parent', async (page) => {
  await page.evaluate(() => { window.handle = window.sprouts.mountReact(document.getElementById('host')!, { seed: 'one', glow: true, layer: 'under' }) })
  await sleep(300)
  const n = await writes(page)
  await sleep(500)
  expect(await writes(page)).toBe(n)
  expect(await page.evaluate(() => document.getElementById('host')!.style.isolation)).toBe('isolate')
  await page.evaluate(() => window.handle!.unmount())
  expect(await page.evaluate(() => document.getElementById('host')!.style.isolation)).toBe('')
}, 'reduce')
