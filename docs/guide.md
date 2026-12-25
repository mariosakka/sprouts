# Sprouts guide

Sprouts draws decorative vines that grow around a box. Everything is derived from a `seed`, so the same inputs always produce the same picture. That makes it safe for server rendering, snapshot tests and pre-rendered assets.

## Which package do I need?

| I want to... | Install |
| --- | --- |
| Animate sprouts around an element in Vue 3 | `@mariosakka/sprouts-vue` |
| ...in React 18 or 19 | `@mariosakka/sprouts-react` |
| ...in Angular 20 or newer | `@mariosakka/sprouts-angular` |
| Get the SVG string and draw it myself | `@mariosakka/sprouts` |
| Ship a GIF or WebP file instead of live SVG | `@mariosakka/sprouts-renderer` |

The framework packages depend on the core, so you never install both.

## Concepts

- **Seed**: any string or number. Use something stable per card or page (an id, a slug) so each one gets its own look that never changes between visits.
- **Variant**: where the vines grow from. `corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame` (all around), `top`, `bottom`, `sides`, or `auto` (default), which picks one of the first six from the seed.
- **Density**: `1`, `2` or `3`, giving about 3-4, 6-9 or 10-14 flowers on curved, leafy vines.
- **Reach**: how far, in pixels, vines extend past the box (default 56, minimum 12). The SVG is `width + 2 * reach` by `height + 2 * reach`, with its origin at `-reach`.
- **Progress**: 0 to 1, how much of the growth has played. `layoutSprouts(...).total` is how many milliseconds the full growth takes (a few seconds); the live components animate it over that time and stop at 1.
- **Style**: `style` is a preset name (`'botanical'`, the default, 'meadow', 'thorny', 'ink', 'sketch', 'flat', 'autumn', 'night', 'pastel', 'lush', 'delicate', 'woodcut', 'watercolor', 'neon', 'blueprint' or 'glass') or an object with `preset`, `flowers` ('none' or a list of species) `petals` (count, layers, width, sharp, skew, spread), `vines` (spikes, spikeDensity, width) `leaves` ('none' or a size), `draw` (fill, outline, outlineColor, line, wobble) and `aura` (flowers, color, size, intensity, light.size: a soft glow behind every flower and along the stems, and the size of the halo around the travelling light). Without it you get the classic picture; vines and leaves keep their shape whatever you choose. In the Vue, React and Angular components the prop is `sproutStyle` (Vue and Angular treat `style` as the element style); in the renderer config it is `"style"`.
- **Colours**: `colors: { vine, leaf, flowers, glow }` repaints the stems, leaves, petals and the light (hex only; invalid values throw a `RangeError`). It never changes the geometry, so a seed keeps its shape in any colour. `flowers` takes one colour or a list; each flower uses the next one.
- **Glow**: `glow: true` sends short light pulses along the stems, each one starting as soon as its own sprout has grown, independently of the others. They are driven by `phase` (0 to 1, wraps; one turn is 14 s, which also sways the flowers) or by `lightPhase` alone, and the live components advance `phase` for you. `aura: false` removes the soft halo around the light and leaves a thin bright line. Rendered GIF/WebP files with `glow` loop forever.

## Placing the overlay (Vue, React, Angular)

The components measure their parent and render an SVG that is bigger than it by `reach` on every side. They ship no CSS, so position the overlay yourself inside a `position: relative` parent:

```css
.sprouts {
  position: absolute;
  top: -56px;  /* minus your reach */
  left: -56px;
  pointer-events: none;
}
```

The parent needs a real size (set a width and height, or let content define it). If a component renders at the 320 by 200 fallback, the parent had no measurable size at mount time.

### Behind your UI

`layer="under"` (Vue, React, Angular; default `'over'`) puts the sprouts behind the parent's content. The component sets `z-index: -1` on its root and `isolation: isolate` on its parent element (`parentElement`), so the vines stay above the parent's own background but below its children. The parent's previous inline `isolation` is restored on unmount or when `layer` returns to `'over'`. The parent becomes a stacking context, and the overlay needs `position: absolute` as above.

## Accessibility and motion

The overlay is `aria-hidden` and decorative. The components read `prefers-reduced-motion` and draw one still frame for visitors who prefer less motion; pass `ignoreReducedMotion` (`ignore-reduced-motion` in Vue templates) to animate anyway. They also cap live animation at 30 frames a second and pause while scrolled out of view.

## Limits

See [known issues](known-issues.md).

## Types

Every package ships compiled declarations (`dist/index.d.ts`) and no TypeScript source, so your build type-checks against the declarations only. They are emitted by `tsc` after `vite build`; build `@mariosakka/sprouts` first, because the other packages resolve its declarations.

## npm search keywords

Every package lists the same core keywords (`sprouts`, `svg`, `animation`, `generative-art`, `typescript`, and so on) plus its own (`react`, `vue`, `gif`). npm search matches on them, so keep the shared set identical when adding a package.
