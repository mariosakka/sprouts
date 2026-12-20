# @mariosakka/sprouts-angular

A decorative Angular overlay that grows curved, leafy vines and flowers around its parent element, deterministic per `seed`. Requires Angular 20 or newer (signal inputs; zoneless-friendly and SSR-safe). Part of [Sprouts](https://github.com/mariosakka/sprouts).

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-about.gif)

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
  template: `<div class="card" style="position: relative"><sprouts seed="about" variant="corners" [density]="2" />Content</div>`,
})
export class CardComponent {}
```

The overlay is an SVG that is bigger than its parent by `reach` on every side, and it ships no CSS. Put it in a `position: relative` parent that has a size, and offset it by the reach (56px by default):

```css
.sprouts { position: absolute; top: -56px; left: -56px; pointer-events: none; }
```

It is `aria-hidden`; it does not read `prefers-reduced-motion` for you (see below).

## Inputs

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `seed` | `string \| number` | `1` | Same seed, same sprouts |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'auto'` | `'auto'` | Where the vines grow from; `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | About 3-4, 6-9 or 10-14 flowers |
| `reach` | `number` | `56` | How far the vines extend past the parent, in px (min 12) |
| `glow` | `boolean` | `false` | Each sprout's light starts as soon as that sprout has grown and keeps travelling along its stems; the flowers sway. With `static` it is one still frame |
| `aura` | `boolean` | `true` | The soft halo around the travelling light. `false` keeps only the thin bright line |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | teal, blue and gold | Repaint with `#rgb`/`#rrggbb`; `flowers` takes one colour or a list. [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#colours) |
| `static` | `boolean` | `false` | Skip the animation and show the final frame |

## Recipes

### Light along the vines

```html
<sprouts seed="about" [glow]="true" />
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

### Your own colours

```html
<sprouts seed="fern" [colors]="{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a' }" />
```

![the same sprouts in rose](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png)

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

```html
// component class
readonly still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// template
<div class="card"><sprouts seed="about" [static]="still" /></div>
```

## Learn more

- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): concepts and placement.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages, every option side by side, and recipes for the other packages.
- [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts) holds the geometry; this package only draws it.

MIT licensed.
