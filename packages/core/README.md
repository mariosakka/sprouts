# @mariosakka/sprouts

Deterministic botanical SVG art: curved vines, leaves and five kinds of flowers that grow around a box. The same `seed` always draws the same picture, so output is stable across renders, frameworks and builds. This framework-free core powers the Vue, React, Angular and renderer packages. Part of [Sprouts](https://github.com/mariosakka/sprouts).

![Sprouts around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-hero.gif)

## Install

```sh
npm install @mariosakka/sprouts
```

## Quick start

```ts
import { layoutSprouts, renderSproutsSvg } from '@mariosakka/sprouts'

// one frame as an SVG string; progress 0..1 is how much of the growth has played
const svg = renderSproutsSvg({ seed: 'hello', width: 320, height: 200, progress: 1 })

// the geometry and timings only; layout.total is the ms the full growth takes
const layout = layoutSprouts({ seed: 'hello', width: 320, height: 200 })
```

The SVG is `width + 2 * reach` by `height + 2 * reach`, so place it offset by `-reach`. `SPROUT_VARIANTS` lists the variants.

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `seed` | `string \| number` | required | Same seed, same output |
| `width`, `height` | `number` | required | Size of the box the sprouts surround |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'auto'` | `'auto'` | Where the vines grow from; `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | About 3-4, 6-9 or 10-14 flowers |
| `reach` | `number` | `56` | How far the vines extend past the box, in px (min 12) |
| `glow` | `boolean` | `false` | Each sprout's light starts as soon as that sprout has grown, independently of the others |
| `aura` | `boolean` | `true` | The soft halo around the travelling light. `false` keeps only the thin bright line |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | teal, blue and gold | Repaint with `#rgb`/`#rrggbb`; `flowers` takes one colour or a list. Invalid values throw a `RangeError` |

`renderSproutsSvg` also takes the frame position:

| Option | Default | What it does |
| --- | --- | --- |
| `progress` | `1` | Growth, 0 to 1 |
| `phase` | `0` | Flower sway and light position, 0 to 1 (wraps). One turn is 14 s of sway and 6 light passes |
| `lightPhase` | follows `phase` | Moves the lights through one pass counted from the end of the growth, 0 to 1 (wraps); use it to loop frames without the sway |

## Recipes

### Write an SVG file

```ts
import { writeFile } from 'node:fs/promises'
import { renderSproutsSvg } from '@mariosakka/sprouts'

await writeFile('hero.svg', renderSproutsSvg({ seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }))
```

![hero.svg](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/core-hero.png)

### Scrub the growth

`progress` is just a number: drive it from a slider, scroll position or a test.

```ts
const box = document.querySelector('#box')!
const slider = document.querySelector<HTMLInputElement>('#progress')!
slider.addEventListener('input', () => {
  box.innerHTML = renderSproutsSvg({ seed: 7, width: 320, height: 200, progress: Number(slider.value) })
})
```

### Animate the light

`phase` wraps at every whole number, so time works directly:

```ts
const tick = (now: number) => {
  box.innerHTML = renderSproutsSvg({ seed: 'hero', width: 480, height: 240, variant: 'burst', density: 3, glow: true, phase: now / 14000 })
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
```

To place the lights at one spot of the loop, pass `lightPhase` instead (the frame should be fully grown):

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, density: 3, glow: true, lightPhase: 0.33 })
```

![a still frame with the light part-way along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-1.png)

### Your own colours

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, colors: { flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a', vine: '#3f6a30', glow: '#ffd27a' } })
```

![the same sprouts in rose](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png)

## Learn more

- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): concepts and which package to use.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages and every option side by side.

MIT licensed.
