# Examples

Every picture here is a Chrome render of the real output around a real component.

## On real pages

The sprouts are drawn around a real element, measured from the page (the card, form or panel itself), with `glow` on. Each GIF shows the vines growing, then the light looping.

### Landing hero

Sprouts burst out around the headline and buttons. Options: `burst`, density 3, reach 90.

![Landing hero growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.gif)

### Pricing card

Highlight the recommended plan without touching the layout. Options: `corners`, density 3, reach 40.

![Pricing card growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.gif)

### Profile card

The vine wraps the card edge. Options: `wrap`, density 2, reach 44.

![Profile card growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-profile.gif)

### Sign-in form

A garland along the top of the form. Options: `edge`, density 2.

![Sign-in form growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-login.gif)

### 404 page

Vines hang from the top around the message. Options: `hang`, density 2, reach 90.

![404 page growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-notfound.gif)

### Empty state

Sprouts climb the side of an empty panel. Options: `climb`, density 2.

![Empty state growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-dashboard.gif)

Regenerate them with `npm run build && node scripts/render-ui.ts` (needs Chrome).

## Every option, side by side

Every picture below is a Chrome render of the core output around a real component (a 240x150 notification card).

**Seed** — a different string, a different garden (and the same string always gives the same one):

| seed: "moss" | seed: "fern" | seed: "ivy" |
| --- | --- | --- |
| ![moss](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-moss.png) | ![fern](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-fern.png) | ![ivy](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-ivy.png) |

**Variant** — where the vines grow from (`corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame`, `top`, `bottom`, `sides`; `auto` picks one of the first six from the seed):

| corners | edge | wrap |
| --- | --- | --- |
| ![corners](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-corners.png) | ![edge](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-edge.png) | ![wrap](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-wrap.png) |

| hang | climb | burst |
| --- | --- | --- |
| ![hang](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-hang.png) | ![climb](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-climb.png) | ![burst](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-burst.png) |

The four newer layouts:

| `frame` | `top` | `bottom` | `sides` |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-frame.png" alt="frame" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-top.png" alt="top" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-bottom.png" alt="bottom" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-sides.png" alt="sides" width="220"> |

**Density** — about 3-4, 6-9 or 10-14 flowers:

| density: 1 | density: 2 | density: 3 |
| --- | --- | --- |
| ![density 1](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/density-1.png) | ![density 2](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/density-2.png) | ![density 3](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/density-3.png) |

**Reach** — how far the vines extend past the box (the image grows with it):

| reach: 24 | reach: 56 (default) | reach: 120 |
| --- | --- | --- |
| ![reach 24](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/reach-24.png) | ![reach 56](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/reach-56.png) | ![reach 120](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/reach-120.png) |

**Progress** — the growth at 0, 0.35, 0.7 and 1. The live components animate this for you; the renderer and core let you pick any frame:

| progress: 0 | progress: 0.35 | progress: 0.7 | progress: 1 |
| --- | --- | --- | --- |
| ![progress 0](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/progress-0.png) | ![progress 1](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/progress-1.png) | ![progress 2](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/progress-2.png) | ![progress 3](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/progress-3.png) |

**Light position** — with `glow: true` the lights sit at a different place for each `lightPhase`:

| lightPhase: 0 | lightPhase: 0.33 | lightPhase: 0.66 |
| --- | --- | --- |
| ![glow phase 0](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-0.png) | ![glow phase 1](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-1.png) | ![glow phase 2](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-2.png) |

## Colours

`colors` repaints the sprouts and never changes their shape: the same seed with three colour sets. Each value is `#rgb` or `#rrggbb`.

| rose | sunset | mono |
| --- | --- | --- |
| ![rose](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png) | ![sunset](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-sunset.png) | ![mono](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-mono.png) |

- **rose**: `{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a', vine: '#3f6a30', glow: '#ffd27a' }`
- **sunset**: `{ flowers: ['#f08a3c', '#e5533d', '#f2c14e'], leaf: '#6b7a2e', vine: '#7a5a2a', glow: '#ffb36b' }`
- **mono**: `{ flowers: '#e9e6dc', leaf: '#8a8f86', vine: '#b4b8ae', glow: '#ffffff' }`

Use the object as the `colors` prop or input (see each package), or under `"colors"` in `sprouts.config.json`. With the light on:

![rose glow](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.gif)

## Styles

`style` changes what grows, never where the vines go. A preset name, or an object that overrides any setting:

| `'meadow'` | `{ flowers: 'none' }` | `{ flowers: ['daisy'], petals: { count: 9, sharp: 1, width: 0.6 } }` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-meadow.png" alt="Meadow preset" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-no-flowers.png" alt="Vines and leaves only" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-petals.png" alt="Narrow pointed daisies" width="220"> |

### Art styles

| `'ink'` | `'sketch'` | `'flat'` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-ink.png" alt="Ink" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-sketch.png" alt="Sketch" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-flat.png" alt="Flat" width="220"> |

Only the drawing changes, never the layout.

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

### Spikes

| `spikes: 'thorns'` | `spikes: 'prickles'` | `spikes: 'barbs'` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-thorns.png" alt="Thorns" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-prickles.png" alt="Prickles" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-barbs.png" alt="Barbs" width="220"> |

`'thorny'` combines barbs, thicker vines, smaller leaves and no flowers:

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-thorny.png" alt="The thorny preset" width="260">

### Aura

`style: { aura: { flowers: true, size: 1.4, intensity: 0.6 } }` adds a soft glow behind every flower and a faint halo along each stem; `color` tints it and `light: { size }` scales the halo around the travelling light.

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/style-aura.png" alt="Flowers with an ambient aura" width="260">

Every picture here uses the same seed. Details in the [core README](https://github.com/mariosakka/sprouts/blob/main/packages/core/README.md#styles).

## Light

With `glow` each sprout's light starts as soon as that sprout has grown and then travels along its stems on its own timing, while the flowers sway gently; they loop until the component unmounts. For visitors who prefer reduced motion the components draw one still frame automatically; `ignoreReducedMotion` animates anyway.

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

`aura: false` drops the soft halo around the light:

| aura (default) | `aura: false` |
| --- | --- |
| ![light with aura](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-phase-1.png) | ![light without aura](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/aura-off.png) |

## Recipes

The framework recipes (a seed per list item, reduced motion, a wide hero) are in each package's README: [Vue](../packages/vue/README.md), [React](../packages/react/README.md), [Angular](../packages/angular/README.md). The core and renderer READMEs cover [SVG files and scrubbing](../packages/core/README.md) and the [CLI](../packages/renderer/README.md).
