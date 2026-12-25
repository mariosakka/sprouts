# @mariosakka/sprouts

[![npm](https://img.shields.io/npm/v/@mariosakka/sprouts.svg)](https://www.npmjs.com/package/@mariosakka/sprouts)
[![CI](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/sprouts/blob/main/LICENSE)

**Deterministic botanical SVG art.** Curved vines, leaves and five kinds of flowers that grow around a box, as a plain SVG string. The same `seed` always draws the same picture, so output is stable across renders, frameworks and builds. This framework-free core powers the Vue, React, Angular and renderer packages.

![Sprouts around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-hero.gif)

**[Try it live: playground and examples →](https://mariosakka.github.io/sprouts/)**

- **Ten layouts:** `corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame`, `top`, `bottom` and `sides`, or `auto` to pick one of the first six from the seed.
- **Deterministic:** the same `seed` always draws the same garden, on every render, framework and build.
- **Light:** with `glow`, a light travels along each sprout as soon as it has grown, with an optional `aura`.
- **Themeable:** repaint the vines, leaves, flowers and light with `colors`, and change what grows with `style`.
- **Typed:** TypeScript declarations for every entry point.
- **Pure:** no DOM, clock or network; a function from options to an SVG string, so it also runs on the server and in tests.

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
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'frame' \| 'top' \| 'bottom' \| 'sides' \| 'auto'` | `'auto'` | Where the vines grow from; `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | About 3-4, 6-9 or 10-14 flowers |
| `reach` | `number` | `56` | How far the vines extend past the box, in px (min 12) |
| `glow` | `boolean` | `false` | Each sprout's light starts as soon as that sprout has grown and keeps travelling along its stems; the flowers sway |
| `aura` | `boolean` | `true` | The soft halo around the travelling light. `false` keeps only the thin bright line |
| `lightSpeed` | `number` | `1` | How fast the light travels, 0.25 to 4 times the normal speed (needs `glow`). It also runs from a vine into the stems and branches of its plants. Invalid values throw a `RangeError` |
| `style` | `'botanical' \| 'meadow' \| 'thorny' \| 'ink' \| 'sketch' \| 'flat' \| 'autumn' \| 'night' \| 'pastel' \| 'lush' \| 'delicate' \| 'woodcut' \| 'watercolor' \| 'neon' \| 'blueprint' \| 'glass' \| { preset?, flowers?, petals?, vines?, leaves?, draw?, aura? }` | `'botanical'` | A preset or your own settings: which `flowers` grow (`'none'` for vines and leaves only, or a list of species) the `petals` shape, spikes on the `vines`, the `leaves` and the art style `draw` ([Styles](#styles)). Invalid values throw a `RangeError` |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | teal, blue and gold | Repaint with `#rgb`/`#rrggbb`; `flowers` takes one colour or a list. Invalid values throw a `RangeError` |

`renderSproutsSvg` also takes the frame position:

| Option | Default | What it does |
| --- | --- | --- |
| `progress` | `1` | Growth, 0 to 1 |
| `phase` | `0` | Flower sway and light position, 0 to 1 (wraps). One turn is 14 s of sway and 6 light passes |
| `lightPhase` | follows `phase` | Moves the lights through one pass counted from the end of the growth, 0 to 1 (wraps); use it to loop frames without the sway |

## Layouts

`variant` picks where the vines grow from.

| `corners` | `edge` | `wrap` |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-corners.png" alt="corners" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-edge.png" alt="edge" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-wrap.png" alt="wrap" width="220"> |
| **`hang`** | **`climb`** | **`burst`** |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-hang.png" alt="hang" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-climb.png" alt="climb" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-burst.png" alt="burst" width="220"> |

## Examples

### Write an SVG file

```ts
import { writeFile } from 'node:fs/promises'
import { renderSproutsSvg } from '@mariosakka/sprouts'

await writeFile('hero.svg', renderSproutsSvg({ seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }))
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/core-hero.png" alt="hero.svg" width="600">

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

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-1.png" alt="A still frame with the light part-way along the vines" width="360">

### Live in the browser, no framework

`mountSprouts(el, options)` is what the Vue, React and Angular components use. It sizes the sprouts to `el`'s parent, animates them, and returns a function that stops it:

```ts
import { mountSprouts } from '@mariosakka/sprouts'

const stop = mountSprouts(document.querySelector('.sprouts')!, { seed: 'hero', glow: true })
// later: stop()
```

It takes the same options as `renderSproutsSvg` except `width` and `height`, plus `static` (one finished frame), `ignoreReducedMotion` (by default visitors who prefer reduced motion get one still frame) and `fps` (5 to 60, default 30). It pauses while the parent is scrolled out of view. Browser only; call it after the element is in the page.

## Styles

`style` is a preset name, or an object that can start from a preset and override any field. The default (`'botanical'`) is the picture you already know.

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: 'meadow' })
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: { flowers: 'none' } }) // vines and leaves only
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: { flowers: ['daisy'], petals: { count: 9, sharp: 1, width: 0.6 } } })
```

| `'meadow'` | `{ flowers: 'none' }` | `{ flowers: ['daisy'], petals: { count: 9, sharp: 1, width: 0.6 } }` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-meadow.png" alt="Meadow preset" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-no-flowers.png" alt="Vines and leaves only" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-petals.png" alt="Narrow pointed daisies" width="220"> |

- `flowers`: `'none'` or a list of `bloom`, `cornflower`, `bell`, `forgetmenot`, `daisy`.
- `petals`: `count` (1 to 40 per layer), `layers` (1 to 3), `width` (a multiplier, 0.2 to 4), `sharp` and `skew` (0 to 1), `spread` (20 to 360 degrees).
- `vines`: `spikes` (`'none'`, `'thorns'`, `'prickles'` or `'barbs'`), `spikeDensity` (0.25 to 4) and `width` (a multiplier, 0.5 to 3). Spikes grow with the vine.
- `leaves`: `'none'` or `{ size }` (a multiplier, 0.3 to 1.3).
- `'thorny'` is vines with barbs and no flowers: `{ flowers: 'none', vines: { spikes: 'barbs', width: 1.3 }, leaves: { size: 0.8 } }`.
- `draw`: `fill` (`'gradient'`, `'flat'`, `'wash'` for translucent watercolour washes drawn twice, or `'none'` for line art), `outline` (an outline on petals and leaves), `outlineColor` (`'dark'`, the default, or `'bright'` for light line art on dark pages), `line` (a multiplier on every line width, 0.5 to 3) and `wobble` (hand-drawn jitter, 0 to 1). `fill: 'none'` is always outlined.
- `aura`: `flowers` (`true` draws a soft glow behind every flower and a faint halo along each plant stem; default `false`), `color` (`#rgb` or `#rrggbb`; default each flower's own glow colour), `size` (a multiplier, 0.5 to 3) and `intensity` (opacity, 0 to 1, default 0.35). `light: { size }` (0.5 to 3) scales the halo around the travelling light (the `aura` option). It works with every fill and never moves the layout.
- `'ink'` is outlined line art, `'sketch'` is flat colour with a wobbly outline, `'flat'` is solid colour with no gradients or glow.
- `'autumn'`, `'night'` and `'pastel'` set colours (your `colors` option still wins, field by field); `'lush'`, `'delicate'` and `'woodcut'` change vine, leaf, petal and line weights.
- `'watercolor'` is soft translucent washes with a hand-drawn edge; `'glass'` is stained glass with jewel colours and thick dark outlines; `'neon'` (bright line art) and `'blueprint'` (pale lines) are meant for a dark and a blue page.
- `SPROUT_STYLES` holds the presets as plain data, so you can inspect or spread them. The same seed keeps its vines whatever the style.

### Art styles

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: 'ink' })
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: { preset: 'flat', draw: { outline: true, line: 1.5 } } })
```

| `'ink'` | `'sketch'` | `'flat'` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-ink.png" alt="Ink" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-sketch.png" alt="Sketch" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-flat.png" alt="Flat" width="220"> |

Art styles only change how things are drawn: the layout is the same as the default for a seed.

### More looks

| `autumn` | `night` | `pastel` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-autumn.png" alt="autumn" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-night.png" alt="night" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-pastel.png" alt="pastel" width="220"> |

| `lush` | `delicate` | `woodcut` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-lush.png" alt="lush" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-delicate.png" alt="delicate" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-woodcut.png" alt="woodcut" width="220"> |

| `watercolor` | `neon` | `blueprint` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-watercolor.png" alt="watercolor" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-neon.png" alt="neon" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-blueprint.png" alt="blueprint" width="220"> |

| `glass` |
| --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-glass.png" alt="glass" width="220"> |

### Aura

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: { aura: { flowers: true, size: 1.4, intensity: 0.6 } } })
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-aura.png" alt="Flowers with an ambient aura" width="260">

### Spikes

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: { flowers: 'none', vines: { spikes: 'barbs' } } })
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, style: 'thorny' })
```

| `spikes: 'thorns'` | `spikes: 'prickles'` | `spikes: 'barbs'` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-thorns.png" alt="Thorns" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-prickles.png" alt="Prickles" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-barbs.png" alt="Barbs" width="220"> |

## Colours

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, colors: { flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a', vine: '#3f6a30', glow: '#ffd27a' } })
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png" alt="The same sprouts in rose" width="360">

Set `aura` to `false` for a thin line of light without the halo. More sets in the [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#colours).

## Documentation

- [Live demo](https://mariosakka.github.io/sprouts/): the playground, real pages, layouts and colours, running in your browser.
- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): which package to pick, the concepts and how to place the overlay.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages, every option side by side, colours and the light.
- [Performance](https://github.com/mariosakka/sprouts/blob/main/docs/performance.md) and [roadmap](https://github.com/mariosakka/sprouts/blob/main/docs/roadmap.md).

## Other packages

| Package | Use it for |
| --- | --- |
| [`@mariosakka/sprouts-vue`](https://www.npmjs.com/package/@mariosakka/sprouts-vue) | A live overlay in Vue 3.5+ |
| [`@mariosakka/sprouts-react`](https://www.npmjs.com/package/@mariosakka/sprouts-react) | A live overlay in React 18 and 19 |
| [`@mariosakka/sprouts-angular`](https://www.npmjs.com/package/@mariosakka/sprouts-angular) | A standalone component for Angular 20+ |
| **`@mariosakka/sprouts`** (this package) | The SVG string and the geometry, framework-free |
| [`@mariosakka/sprouts-renderer`](https://www.npmjs.com/package/@mariosakka/sprouts-renderer) | GIF/WebP files from Node and the `sprouts render` CLI |

The framework packages already include the core, so install just one of them.

## Status

Published from one shared version (1.x). Layout and rendering are pure functions covered by unit tests; `mountSprouts` is tested in real Chrome. See the [changelog](https://github.com/mariosakka/sprouts/blob/main/CHANGELOG.md) for what changed, and the [known issues](https://github.com/mariosakka/sprouts/blob/main/docs/known-issues.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](https://github.com/mariosakka/sprouts/blob/main/CONTRIBUTING.md) and [AGENTS.md](https://github.com/mariosakka/sprouts/blob/main/AGENTS.md); run `npm run check` before pushing. Security reports: [SECURITY.md](https://github.com/mariosakka/sprouts/blob/main/SECURITY.md).

## License

[MIT](https://github.com/mariosakka/sprouts/blob/main/LICENSE)
