# Examples

Every snippet is a complete recipe. Copy it, then adjust the seed and CSS.

## On real pages

The sprouts are drawn around a real element, measured from the page (the card, form or panel itself), with `glow` on. Each one is a Chrome render of a small mock page; the GIF shows the vines growing, then the light looping.

### Landing hero

Sprouts burst out around the headline and buttons. Options: `burst`, density 3, reach 90.

![Landing hero still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.png)

![Landing hero growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.gif)

### Pricing card

Highlight the recommended plan without touching the layout. Options: `corners`, density 3.

![Pricing card still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.png)

![Pricing card growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.gif)

### Profile card

The vine wraps the card edge. Options: `wrap`, density 2, reach 44.

![Profile card still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-profile.png)

![Profile card growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-profile.gif)

### Sign-in form

A garland along the top of the form. Options: `edge`, density 2.

![Sign-in form still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-login.png)

![Sign-in form growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-login.gif)

### 404 page

Vines hang from the top around the message. Options: `hang`, density 2, reach 90.

![404 page still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-notfound.png)

![404 page growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-notfound.gif)

### Empty state

Sprouts climb the side of an empty panel. Options: `climb`, density 2.

![Empty state still](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-dashboard.png)

![Empty state growing and glowing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-dashboard.gif)

Regenerate them with `npm run build && node scripts/render-ui.mjs` (needs Chrome).

## Gallery: what the options do

Every picture below is a Chrome render of the core output around a real component (a 240x150 notification card).

**Seed** — a different string, a different garden (and the same string always gives the same one):

| seed: "moss" | seed: "fern" | seed: "ivy" |
| --- | --- | --- |
| ![moss](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-moss.png) | ![fern](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-fern.png) | ![ivy](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/seed-ivy.png) |

**Variant** — where the vines grow from (`corners`, `edge`, `wrap`, `hang`, `climb`, `burst`; `auto` picks one from the seed):

| corners | edge | wrap |
| --- | --- | --- |
| ![corners](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-corners.png) | ![edge](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-edge.png) | ![wrap](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-wrap.png) |

| hang | climb | burst |
| --- | --- | --- |
| ![hang](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-hang.png) | ![climb](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-climb.png) | ![burst](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-burst.png) |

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

```vue
<Sprouts seed="fern" :colors="{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a' }" />
```

```ts
renderSproutsSvg({ seed: 'fern', width: 240, height: 150, colors: { flowers: '#e8799a' } })
```

In `sprouts.config.json` use the same object under `"colors"`. Moving glow:

![rose glow](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.gif)

## Light travelling along the vines (any framework)

`glow` sends short bright pulses along every stem once it has grown, and the flowers sway gently. They loop until the component unmounts, and `static` freezes them mid-vine for reduced motion.

```vue
<!-- Vue -->
<Sprouts seed="about" glow />
```

```tsx
// React
<Sprouts seed="about" glow />
```

```html
<!-- Angular -->
<sprouts seed="about" [glow]="true" />
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-about.gif)

A hero with a wide reach (remember the matching CSS offset of `-120px`):

```tsx
<Sprouts seed="hero" variant="burst" density={3} reach={120} glow />
```

![glowing hero with wide reach](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

Reduced motion keeps the glow but stops it moving: `<Sprouts glow static={still} />`.

## Drive the lights yourself (core)

`phase` wraps every whole number (one turn is 14 s of flower sway and 6 light passes), so time works directly:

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

## Respect reduced motion (any framework)

Skip the grow animation for users who ask for less motion.

```ts
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
```

Then pass it as the `static` prop/input: `<Sprouts :static="still" />` (Vue), `<Sprouts static={still} />` (React), `[static]="still"` (Angular).

## One seed per item in a list

A stable id as the seed gives each card its own vines, identical on every visit.

```vue
<!-- Vue -->
<li v-for="post in posts" :key="post.id" class="card">
  <Sprouts :seed="post.id" variant="corners" :density="1" />
  {{ post.title }}
</li>
```

```tsx
// React
{posts.map((post) => (
  <li key={post.id} className="card">
    <Sprouts seed={post.id} variant="corners" density={1} />
    {post.title}
  </li>
))}
```

```html
<!-- Angular -->
@for (post of posts; track post.id) {
  <li class="card"><sprouts [seed]="post.id" variant="corners" [density]="1" />{{ post.title }}</li>
}
```

## Restart the animation when the seed changes in Vue

The Vue component reads its props while growing, but does not restart after it finishes. Force a fresh mount with `key`:

```vue
<Sprouts :key="seed" :seed="seed" />
```

## Render an SVG file from Node (core)

```ts
import { writeFile } from 'node:fs/promises'
import { renderSproutsSvg } from '@mariosakka/sprouts'

await writeFile('hero.svg', renderSproutsSvg({ seed: 'hero', width: 600, height: 300, variant: 'burst', density: 3 }))
```

![hero.svg](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/core-hero.png)

## Scrub the growth yourself (core)

`progress` is just a number, so you can drive it from scroll, a slider or a test.

```ts
import { renderSproutsSvg } from '@mariosakka/sprouts'

const box = document.querySelector('#box')!
const slider = document.querySelector<HTMLInputElement>('#progress')!
slider.addEventListener('input', () => {
  box.innerHTML = renderSproutsSvg({ seed: 7, width: 320, height: 200, progress: Number(slider.value) })
})
```

## Several assets at once (renderer CLI)

`sprouts.config.json`:

```json
{
  "assets": [
    { "output": "public/sprouts/hero.webp", "format": "webp", "width": 800, "height": 400, "seed": "hero", "variant": "burst", "density": 3 },
    { "output": "public/sprouts/card.gif", "format": "gif", "width": 320, "height": 200, "seed": "card", "variant": "corners", "fps": 15 }
  ]
}
```

```sh
npx sprouts render --config sprouts.config.json
```

Use the resulting file as an ordinary `<img>`. The animation plays once and holds its last frame.

![hero.webp / card.gif](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/renderer-hero.png)

![grow-once GIF](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/grow-hero.gif)


## Glowing GIFs (renderer)

Add `"glow": true` to an asset. The file then **loops forever**: it grows, the lights travel one full cycle, and it starts again (a GIF cannot loop only part of itself). Without `glow`, files grow once and hold the last frame.

```json
{ "assets": [{ "output": "public/sprouts/glow.gif", "format": "gif", "width": 320, "height": 200, "seed": "card", "variant": "corners", "density": 3, "glow": true }] }
```

![glow GIF](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-card.gif)

From code: `await renderAnimation({ format: 'gif', seed: 'card', width: 320, height: 200, glow: true })`.
