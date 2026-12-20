# @mariosakka/sprouts

Deterministic botanical SVG art. The same `seed` always produces the same vines, so output is stable across renders, frameworks and builds. Framework-free core used by the Vue, React, Angular and renderer packages.

```sh
npm install @mariosakka/sprouts
```

```ts
import { layoutSprouts, renderSproutsSvg } from '@mariosakka/sprouts'

// SVG string for one frame; progress 0..1 is how far the growth has played
const svg = renderSproutsSvg({ seed: 'hello', width: 320, height: 200, progress: 1 })

// Just the geometry and timings
const layout = layoutSprouts({ seed: 'hello', width: 320, height: 200 })
```

More on real pages (hero, pricing, profile, login, 404, dashboard) in [docs/examples.md](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#on-real-pages).

![landing hero with glowing sprouts](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.gif)

## Options

| Option | Type | Default | Notes |
| --- | --- | --- | --- |
| `seed` | `string \| number` | required | Same seed, same output |
| `width`, `height` | `number` | required | Size of the box the sprouts surround |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'auto'` | `'auto'` | `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | How many flowers: about 3-4, 6-9 or 10-14 |
| `reach` | `number` | `56` | How far vines extend past the box (min 12) |
| `progress` | `number` | `1` | Frame position, 0 to 1 (`renderSproutsSvg` only) |
| `glow` | `boolean` | `false` | Light pulses travel along every fully grown stem |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | built-in teal, blue and gold | Repaint the sprouts with `#rgb`/`#rrggbb` colours: `flowers` is one colour or a list (each flower takes the next). Geometry does not change. See [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#colours) |
| `phase` | `number` | `0` | Idle sway and light position, 0 to 1 (wraps). One turn is 14 s of sway and 6 light passes (`renderSproutsSvg` only) |
| `lightPhase` | `number` | `phase` x 6 | Position of one light pass, 0 to 1 (wraps). Set it to loop the lights without the sway (`renderSproutsSvg` only) |

The SVG is sized `width + 2 * reach` by `height + 2 * reach`, so position it offset by `-reach`. `SPROUT_VARIANTS` lists the variants.

## Examples

Final frames of the examples below:

![core hero example](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/core-hero.png)
![core card example](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/core-card.png)

Write an SVG file from Node:

```ts
import { writeFile } from 'node:fs/promises'
import { renderSproutsSvg } from '@mariosakka/sprouts'

await writeFile('hero.svg', renderSproutsSvg({ seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }))
```

Scrub the growth with a slider (or scroll position, or a test):

```ts
import { renderSproutsSvg } from '@mariosakka/sprouts'

const box = document.querySelector('#box')!
const slider = document.querySelector<HTMLInputElement>('#progress')!
slider.addEventListener('input', () => {
  box.innerHTML = renderSproutsSvg({ seed: 7, width: 320, height: 200, progress: Number(slider.value) })
})
```

Inspect the geometry and timings without drawing anything:

```ts
import { layoutSprouts } from '@mariosakka/sprouts'

const { variant, vines, plants, total } = layoutSprouts({ seed: 'card-1', width: 320, height: 200, density: 3 })
console.log(variant, vines.length, plants.length, `${total} ms`)
```

Make light travel along the stems. `glow` draws a short bright dash on each grown stem; `phase` moves it (and sways the flowers), and it loops every whole number, so drive it from time (one turn is 14 s):

```ts
import { renderSproutsSvg } from '@mariosakka/sprouts'

const box = document.querySelector('#box')!
const tick = (now: number) => {
  box.innerHTML = renderSproutsSvg({ seed: 'hero', width: 480, height: 240, variant: 'burst', density: 3, glow: true, phase: now / 14000 })
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-hero.gif)

A still frame with the lights caught mid-vine (no animation loop needed):

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, density: 3, glow: true, lightPhase: 0.33 })
```

![still frame with lights on the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-1.png)

Part of [Sprouts](https://github.com/mariosakka/sprouts). MIT licensed. For framework components see `-vue`, `-react` and `-angular`; for GIF/WebP files see `-renderer`.

More recipes: [guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md) and [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md).
