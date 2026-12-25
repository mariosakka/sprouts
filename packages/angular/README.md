# @mariosakka/sprouts-angular

[![npm](https://img.shields.io/npm/v/@mariosakka/sprouts-angular.svg)](https://www.npmjs.com/package/@mariosakka/sprouts-angular)
[![CI](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/sprouts/blob/main/LICENSE)

**Sprouts for Angular.** A decorative overlay that grows curved, leafy vines and flowers around its parent element, with light travelling along the stems. Requires Angular 20 or newer (signal inputs; zoneless-friendly and SSR-safe).

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-about.gif)

**[Try it live: playground and examples →](https://mariosakka.github.io/sprouts/)**

- **Ten layouts:** `corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame`, `top`, `bottom` and `sides`, or `auto` to pick one of the first six from the seed.
- **Deterministic:** the same `seed` always draws the same garden, on every render, framework and build.
- **Light:** with `glow`, a light travels along each sprout as soon as it has grown, with an optional `aura`.
- **Themeable:** repaint the vines, leaves, flowers and light with `colors`.
- **Typed:** TypeScript declarations for every entry point.
- **Unobtrusive:** an `aria-hidden` SVG that ships no CSS and never blocks clicks.

## Install

```sh
npm install @mariosakka/sprouts-angular
```

## Quick start

```ts
import { Component } from '@angular/core'
import { SproutsComponent } from '@mariosakka/sprouts-angular'

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [SproutsComponent],
  template: `<div class="card" style="position: relative"><sprouts seed="about" variant="corners" [glow]="true" />Content</div>`,
})
export class CardComponent {}
```

The overlay is an SVG bigger than its parent by `reach` on every side, and it ships no CSS. Put it in a `position: relative` parent that has a size, and offset it by the reach (56px by default):

```css
.sprouts { position: absolute; top: -56px; left: -56px; pointer-events: none; }
```

It is `aria-hidden`; it reads `prefers-reduced-motion` and draws one still frame for visitors who prefer less motion (see [Reduced motion](#reduced-motion)).

## Inputs

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `seed` | `string \| number` | `1` | Same seed, same sprouts |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'frame' \| 'top' \| 'bottom' \| 'sides' \| 'auto'` | `'auto'` | Where the vines grow from; `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | About 3-4, 6-9 or 10-14 flowers |
| `reach` | `number` | `56` | How far the vines extend past the parent, in px (min 12) |
| `glow` | `boolean` | `false` | Each sprout's light starts as soon as that sprout has grown and keeps travelling along its stems; the flowers sway. With `static` it is one still frame |
| `aura` | `boolean` | `true` | The soft halo around the travelling light. `false` keeps only the thin bright line |
| `lightSpeed` | `number` | `1` | How fast the light travels, 0.25 to 4 times the normal speed (needs `glow`). It also runs from a vine into the stems and branches of its plants. Invalid values throw a `RangeError` |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | teal, blue and gold | Repaint with `#rgb`/`#rrggbb`; `flowers` takes one colour or a list. Invalid values throw a `RangeError` |
| `sproutStyle` | `StyleName \| SproutStyle` | `'botanical'` | A preset (`'meadow'`, `'thorny'`, `'ink'`, `'sketch'`, `'flat'`, `'autumn'`, `'night'`, `'pastel'`, `'lush'`, `'delicate'`, `'woodcut'`, `'watercolor'`, `'neon'`, `'blueprint'`, `'glass'`) or your own settings: flowers, petals, spikes, leaves, art style and the ambient `aura`. See [Styles](https://github.com/mariosakka/sprouts/blob/main/packages/core/README.md#styles) |
| `static` | `boolean` | `false` | Skip the animation and show the final frame |
| `ignoreReducedMotion` | `boolean` | `false` | Animate even when the visitor prefers reduced motion; by default they get one still frame |
| `layer` | `'over' \| 'under'` | `'over'` | `'under'` puts the sprouts behind your UI instead of over it. See [Behind your UI](#behind-your-ui) |

## Behind your UI

By default the sprouts sit over their parent's content. Pass `layer="under"` to put them behind it, so your card, text and buttons cover the vines:

```
<sprouts seed="about" layer="under" />
```

This sets `z-index: -1` on the sprouts element and `isolation: isolate` on its parent element, so the vines stay above the parent's own background but below its children. The parent's inline `isolation` is restored when the component unmounts or `layer` goes back to `'over'`. Two things to know: the parent becomes a stacking context (its `z-index`, `opacity` and `transform` stacking behave accordingly), and the sprouts element needs `position: absolute` (see the [guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md#placing-the-overlay-vue-react-angular)) for `z-index` to apply. Give your content a background, or it shows the vines through it.

## Layouts

`variant` picks where the vines grow from.

| `corners` | `edge` | `wrap` |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-corners.png" alt="corners" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-edge.png" alt="edge" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-wrap.png" alt="wrap" width="220"> |
| **`hang`** | **`climb`** | **`burst`** |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-hang.png" alt="hang" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-climb.png" alt="climb" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-burst.png" alt="burst" width="220"> |

## Examples

### Light along the vines

```html
<sprouts seed="about" [glow]="true" />
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

### A wide hero

A larger `reach` lets the vines wander far from the box. Offset the overlay by the same amount (`-120px`).

```html
<sprouts seed="hero" variant="burst" [density]="3" [reach]="120" [glow]="true" />
```

### One seed per list item

A stable id as the seed gives every card its own vines, identical on every visit.

```html
@for (post of posts; track post.id) {
  <li class="card"><sprouts [seed]="post.id" variant="corners" [density]="1" />{{ post.title }}</li>
}
```

### Reduced motion

Visitors who prefer reduced motion get one finished frame automatically (the lights and sway stay off). Set `[ignoreReducedMotion]="true"` to animate for them too:

```html
<div class="card"><sprouts seed="about" [ignoreReducedMotion]="true" /></div>
```

## Colours

```html
<sprouts seed="fern" [colors]="{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a' }" />
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png" alt="The same sprouts in rose" width="360">

Set `aura` to `false` for a thin line of light without the halo. More sets in the [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#colours).

## Examples on real pages

| Landing hero | Pricing |
|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.gif" alt="Landing hero" width="420"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.gif" alt="Pricing" width="420"> |

More in the [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md).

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
| **`@mariosakka/sprouts-angular`** (this package) | A standalone component for Angular 20+ |
| [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts) | The SVG string and the geometry, framework-free |
| [`@mariosakka/sprouts-renderer`](https://www.npmjs.com/package/@mariosakka/sprouts-renderer) | GIF/WebP files from Node and the `sprouts render` CLI |

The framework packages already include the core, so install just one of them.

## Status

Published from one shared version (1.x). The live component is a thin wrapper around the same `mountSprouts` the Vue and React components use, which is tested in real Chrome; the Angular wrapper itself is type-checked and built in CI. It ships no CSS. See the [changelog](https://github.com/mariosakka/sprouts/blob/main/CHANGELOG.md) for what changed, and the [known issues](https://github.com/mariosakka/sprouts/blob/main/docs/known-issues.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](https://github.com/mariosakka/sprouts/blob/main/CONTRIBUTING.md) and [AGENTS.md](https://github.com/mariosakka/sprouts/blob/main/AGENTS.md); run `npm run check` before pushing. Security reports: [SECURITY.md](https://github.com/mariosakka/sprouts/blob/main/SECURITY.md).

## License

[MIT](https://github.com/mariosakka/sprouts/blob/main/LICENSE)
