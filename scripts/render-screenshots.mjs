// Renders the final frame of each README example to docs/images/<package>-<name>.png (run: npm run build && node scripts/render-screenshots.mjs).
import sharp from 'sharp'
import { renderSproutsSvg } from '../packages/core/dist/index.js'

const examples = {
  core: { hero: { seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }, card: { seed: 'card-1', width: 320, height: 200, density: 3 } },
  react: { about: { seed: 'about', width: 320, height: 200, variant: 'corners', density: 2 }, hero: { seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3, reach: 120 } },
  vue: { about: { seed: 'about', width: 320, height: 200, variant: 'corners', density: 2 }, hero: { seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3, reach: 120 } },
  angular: { about: { seed: 'about', width: 320, height: 200, variant: 'corners', density: 2 }, hero: { seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3, reach: 120 } },
  renderer: { hero: { seed: 'hero', width: 800, height: 400, variant: 'burst', density: 3 }, card: { seed: 'card', width: 320, height: 200, variant: 'corners', density: 2 }, about: { seed: 'about', width: 400, height: 240, variant: 'edge', density: 2 } },
}

for (const [pkg, items] of Object.entries(examples)) {
  for (const [name, o] of Object.entries(items)) {
    // a card behind the sprouts shows what they grow around
    const svg = renderSproutsSvg(o).replace(/(<svg[^>]*>)/, `$1<rect width="${o.width}" height="${o.height}" rx="8" fill="#fff" stroke="#d8d4cc"/>`)
    await sharp(Buffer.from(svg)).flatten({ background: '#f6f4ef' }).png().toFile(`docs/images/${pkg}-${name}.png`)
  }
}
