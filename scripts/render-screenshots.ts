// Renders README/docs media into docs/images (run: npm run build && node scripts/render-screenshots.ts).
// Every picture is the sprouts around a real component (card, profile, hero) drawn in Chrome, so it shows how they sit on a page.
import { writeFile } from 'node:fs/promises'
import { type Density, type SproutsOptions, type SvgFrameOptions, type Variant } from '@mariosakka/sprouts'
import { boxed, components, session } from './lib/browser.ts'

const s = await session()
const out = (name: string) => `docs/images/${name}`
type Kind = keyof typeof components
type Opts = Omit<SproutsOptions, 'width' | 'height'>
const size: Record<Kind, [number, number]> = { small: [240, 150], card: [320, 200], about: [320, 200], hero: [600, 300] }
const reachOf = (o: Opts) => Math.max(12, o.reach ?? 56)
const scene = (kind: Kind, options: Opts, dark = false, [w, h] = size[kind]) => s.scene({ html: boxed(components[kind], w, h, reachOf(options)), width: w, height: h, options, dark })
const still = async (name: string, kind: Kind, options: Opts, extra: Partial<SvgFrameOptions> = {}) => writeFile(out(name), await (await scene(kind, options, kind === 'hero')).still(extra))
const gif = async (name: string, kind: Kind, options: Opts, wh?: [number, number]) => writeFile(out(name), await (await scene(kind, options, kind === 'hero', wh)).gif())

const hero: Opts = { seed: 'hero', variant: 'burst', density: 3 }
const about: Opts = { seed: 'about', variant: 'corners', density: 2 }
const card: Opts = { seed: 'card', variant: 'corners', density: 2 }
const examples: Record<string, [string, Kind, Opts][]> = {
  core: [['hero', 'hero', hero], ['card', 'card', { seed: 'card-1', density: 3 }]],
  react: [['about', 'about', about], ['hero', 'hero', { ...hero, reach: 120 }]],
  vue: [['about', 'about', about], ['hero', 'hero', { ...hero, reach: 120 }]],
  angular: [['about', 'about', about], ['hero', 'hero', { ...hero, reach: 120 }]],
  renderer: [['hero', 'hero', hero], ['card', 'card', card], ['about', 'about', { seed: 'about', variant: 'edge', density: 2 }]],
}
for (const [pkg, items] of Object.entries(examples)) for (const [name, kind, o] of items) await still(`${pkg}-${name}.png`, kind, o)

// galleries used by docs/examples.md
for (const v of ['corners', 'edge', 'wrap', 'hang', 'climb', 'burst', 'frame', 'top', 'bottom', 'sides'] as Variant[]) await still(`variant-${v}.png`, 'small', { seed: 'fern', variant: v, density: 3 })
for (const sd of ['moss', 'fern', 'ivy']) await still(`seed-${sd}.png`, 'small', { seed: sd })
for (const d of [1, 2, 3] as Density[]) await still(`density-${d}.png`, 'small', { seed: 'fern', density: d })
for (const r of [24, 56, 120]) await still(`reach-${r}.png`, 'small', { seed: 'fern', reach: r })
for (const [i, p] of [0, 0.35, 0.7, 1].entries()) await still(`progress-${i}.png`, 'small', { seed: 'fern', density: 3 }, { progress: p })
for (const [i, p] of [0, 0.33, 0.66].entries()) await still(`glow-phase-${i}.png`, 'small', { seed: 'fern', density: 3, glow: true }, { lightPhase: p })

// styles
await still('style-meadow.png', 'small', { seed: 'fern', density: 3, style: 'meadow' })
await still('style-no-flowers.png', 'small', { seed: 'fern', density: 3, style: { flowers: 'none' } })
await still('style-petals.png', 'small', { seed: 'fern', density: 3, style: { flowers: ['daisy'], petals: { count: 9, sharp: 1, width: 0.6 } } })

for (const kind of ['thorns', 'prickles', 'barbs'] as const) await still(`style-${kind}.png`, 'small', { seed: 'fern', density: 3, style: { flowers: 'none', vines: { spikes: kind } } })
for (const name of ['ink', 'sketch', 'flat'] as const) await still(`style-${name}.png`, 'small', { seed: 'fern', density: 3, style: name })
for (const name of ['autumn', 'night', 'pastel', 'lush', 'delicate', 'woodcut'] as const) await still(`style-${name}.png`, 'small', { seed: 'fern', density: 3, style: name })
for (const name of ['watercolor', 'glass'] as const) await still(`style-${name}.png`, 'small', { seed: 'fern', density: 3, style: name })
// neon and blueprint are for dark and blue pages: same card, on that page colour
for (const [name, bg] of [['neon', '#0e1a13'], ['blueprint', '#1d4f91']] as const) {
  const o: Opts = { seed: 'fern', density: 3, style: name }
  const sc = await s.scene({ html: `<div style="position:absolute;inset:0;background:${bg}"></div>` + boxed(components.small.replace('class="card" style="', 'class="card" style="background:transparent;box-shadow:inset 0 0 0 1px #ffffff40;color:#fff;'), ...size.small, reachOf(o)), width: size.small[0], height: size.small[1], options: o, dark: true })
  await writeFile(out(`style-${name}.png`), await sc.still())
}
await still('style-aura.png', 'small', { seed: 'fern', density: 3, style: { aura: { flowers: true, size: 1.4, intensity: 0.6 } } })
await still('style-thorny.png', 'small', { seed: 'fern', density: 3, style: 'thorny' })

await still('aura-off.png', 'small', { seed: 'fern', density: 3, glow: true, aura: false }, { lightPhase: 0.33 })

// colour sets (geometry is the same in each)
const palettes = {
  rose: { flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a', vine: '#3f6a30', glow: '#ffd27a' },
  sunset: { flowers: ['#f08a3c', '#e5533d', '#f2c14e'], leaf: '#6b7a2e', vine: '#7a5a2a', glow: '#ffb36b' },
  mono: { flowers: '#e9e6dc', leaf: '#8a8f86', vine: '#b4b8ae', glow: '#ffffff' },
}
for (const [n, colors] of Object.entries(palettes)) await still(`colors-${n}.png`, 'small', { seed: 'fern', density: 3, colors })

// GIFs: grow once, then the light loops forever
await gif('grow-hero.gif', 'hero', hero, [480, 240])
await gif('glow-hero.gif', 'hero', { ...hero, glow: true }, [480, 240])
await gif('glow-about.gif', 'about', { ...about, glow: true })
await gif('glow-card.gif', 'card', { ...card, glow: true, density: 3 })
await gif('glow-reach.gif', 'hero', { ...hero, reach: 120, glow: true }, [400, 220])
await gif('colors-rose.gif', 'card', { ...card, density: 3, glow: true, colors: palettes.rose })
await s.close()
