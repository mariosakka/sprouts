# @mariosakka/sprouts-vue

A decorative Vue overlay that grows curved, leafy vines and flowers around its parent element, deterministic per `seed`. Requires Vue 3.5+. Part of [Sprouts](https://github.com/mariosakka/sprouts).

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-about.gif)

## Install

```sh
npm install @mariosakka/sprouts-vue
```

## Quick start

```vue
<script setup lang="ts">
import { Sprouts } from '@mariosakka/sprouts-vue'
</script>

<template>
  <div class="card" style="position: relative">
    <Sprouts seed="about" variant="corners" :density="2" />
    Content
  </div>
</template>
```

The overlay is an SVG that is bigger than its parent by `reach` on every side, and it ships no CSS. Put it in a `position: relative` parent that has a size, and offset it by the reach (56px by default):

```css
.sprouts { position: absolute; top: -56px; left: -56px; pointer-events: none; }
```

It is `aria-hidden`; it does not read `prefers-reduced-motion` for you (see below).

## Props

| Prop | Type | Default | What it does |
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

```vue
<Sprouts seed="about" glow />
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

### Your own colours

```vue
<Sprouts seed="fern" :colors="{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a' }" />
```

![the same sprouts in rose](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png)

### A wide hero

A larger `reach` lets the vines wander far from the box. Offset the overlay by the same amount (`-120px`).

```vue
<Sprouts seed="hero" variant="burst" :density="3" :reach="120" glow />
```

### One seed per list item

A stable id as the seed gives every card its own vines, identical on every visit.

```vue
<li v-for="post in posts" :key="post.id" class="card">
  <Sprouts :seed="post.id" variant="corners" :density="1" />
  {{ post.title }}
</li>
```

### Reduced motion

```vue
<script setup lang="ts">
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
</script>

<template>
  <div class="card"><Sprouts seed="about" :static="still" /></div>
</template>
```

### Restart when the seed changes

The component does not restart on its own once it has finished (or when any prop changes). Remount it with `key`:

```vue
<Sprouts :key="seed" :seed="seed" />
```

## Learn more

- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): concepts and placement.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages, every option side by side, and recipes for the other packages.
- [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts) holds the geometry; this package only draws it.

MIT licensed.
