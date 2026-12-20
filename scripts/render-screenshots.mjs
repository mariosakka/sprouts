// Renders README/docs media into docs/images (run: npm run build && node scripts/render-screenshots.mjs).
// PNGs are final frames drawn with core; GIFs come from the renderer package, so they show real renderer output.
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { renderSproutsSvg } from '../packages/core/dist/index.js'
import { renderAnimation } from '../packages/renderer/dist/index.js'

const out = (name) => `docs/images/${name}`
await mkdir('docs/images', { recursive: true })

// a card behind the sprouts shows what they grow around
const still = async (name, o) => { await sharp(Buffer.from(renderSproutsSvg(o).replace(/(<svg[^>]*>)/, `$1<rect width="${o.width}" height="${o.height}" rx="8" fill="#fff" stroke="#d8d4cc"/>`))).flatten({ background: '#f6f4ef' }).png().toFile(out(name)) }

const hero = { seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }
const about = { seed: 'about', width: 320, height: 200, variant: 'corners', density: 2 }
const card = { seed: 'card', width: 320, height: 200, variant: 'corners', density: 2 }
const small = { width: 240, height: 150 }

const examples = {
  core: { hero, card: { seed: 'card-1', width: 320, height: 200, density: 3 } },
  react: { about, hero: { ...hero, reach: 120 } },
  vue: { about, hero: { ...hero, reach: 120 } },
  angular: { about, hero: { ...hero, reach: 120 } },
  renderer: { hero: { ...hero, width: 800, height: 400 }, card, about: { seed: 'about', width: 400, height: 240, variant: 'edge', density: 2 } },
}
for (const [pkg, items] of Object.entries(examples)) for (const [name, o] of Object.entries(items)) await still(`${pkg}-${name}.png`, o)

// galleries used by docs/examples.md
for (const v of ['corners', 'edge', 'wrap', 'hang', 'climb', 'burst']) await still(`variant-${v}.png`, { ...small, seed: 'fern', variant: v, density: 3 })
for (const s of ['moss', 'fern', 'ivy']) await still(`seed-${s}.png`, { ...small, seed: s })
for (const d of [1, 2, 3]) await still(`density-${d}.png`, { ...small, seed: 'fern', density: d })
for (const r of [24, 56, 120]) await still(`reach-${r}.png`, { ...small, seed: 'fern', reach: r })
for (const [i, p] of [0, 0.35, 0.7, 1].entries()) await still(`progress-${i}.png`, { ...small, seed: 'fern', density: 3, progress: p })
for (const [i, p] of [0, 0.33, 0.66].entries()) await still(`glow-phase-${i}.png`, { ...small, seed: 'fern', density: 3, glow: true, lightPhase: p })

// colour sets (geometry is the same in each)
const palettes = {
  rose: { flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a', vine: '#3f6a30', glow: '#ffd27a' },
  sunset: { flowers: ['#f08a3c', '#e5533d', '#f2c14e'], leaf: '#6b7a2e', vine: '#7a5a2a', glow: '#ffb36b' },
  mono: { flowers: '#e9e6dc', leaf: '#8a8f86', vine: '#b4b8ae', glow: '#ffffff' },
}
for (const [n, colors] of Object.entries(palettes)) await still(`colors-${n}.png`, { ...small, seed: 'fern', density: 3, colors })

// GIFs: grow-once files, and glow files that loop forever
const gif = async (name, o) => writeFile(out(name), await renderAnimation({ format: 'gif', fps: 15, ...o }))
await gif('grow-hero.gif', { ...hero, width: 480, height: 240 })
await gif('glow-hero.gif', { ...hero, width: 480, height: 240, glow: true })
await gif('glow-about.gif', { ...about, glow: true })
await gif('glow-card.gif', { ...card, glow: true, density: 3 })
await gif('glow-reach.gif', { seed: 'hero', width: 400, height: 220, variant: 'burst', density: 3, reach: 120, glow: true })
await gif('colors-rose.gif', { ...card, density: 3, glow: true, colors: palettes.rose })
