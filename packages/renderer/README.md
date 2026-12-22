# @mariosakka/sprouts-renderer

[![npm](https://img.shields.io/npm/v/@mariosakka/sprouts-renderer.svg)](https://www.npmjs.com/package/@mariosakka/sprouts-renderer)
[![CI](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/sprouts/blob/main/LICENSE)

**Pre-rendered Sprouts.** Render [Sprouts](https://github.com/mariosakka/sprouts) to transparent GIF or WebP files, from Node or the `sprouts render` CLI, so a page can use a plain `<img>` with no JavaScript. Uses [sharp](https://sharp.pixelplumbing.com/).

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-card.gif)

**[Try it live: playground and examples →](https://mariosakka.github.io/sprouts/)**

- **No runtime:** the output is an ordinary image, so it works in email, Markdown, static sites and anywhere JavaScript does not.
- **Two kinds of file:** grow once and hold, or grow and then keep a light travelling forever.
- **Deterministic:** the same options always render the same frames.
- **Themeable:** repaint the vines, leaves, flowers and light with `colors`.
- **Typed:** TypeScript declarations for the API.
- **Scriptable:** one JSON config renders every asset in a build step.

## Install

```sh
npm install --save-dev @mariosakka/sprouts-renderer
```

## Quick start

Create `sprouts.config.json`:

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

`--config` defaults to `sprouts.config.json`. Use the file as an ordinary image, and position it `reach` pixels outside the content so the vines wrap it:

```html
<img src="/sprouts/hero.webp" alt="" style="position: absolute; top: -56px; left: -56px; pointer-events: none" />
```

## Use it in code

```ts
import { writeFile } from 'node:fs/promises'
import { renderAnimation } from '@mariosakka/sprouts-renderer'

await writeFile('hero.gif', await renderAnimation({ format: 'gif', seed: 'hero', width: 600, height: 300 }))
```

`renderAnimation` takes the [core options](https://www.npmjs.com/package/@mariosakka/sprouts) plus `format`, `fps` and `holdMs` (how long the final frame is held, default 350 ms; ignored with `glow`), and resolves to a `Buffer`. The image is `width + 2 * reach` by `height + 2 * reach` pixels.

## Options

Each asset needs `output`, `format`, `width`, `height` and `seed`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `output` | `string` | required | File to write (CLI only) |
| `format` | `'gif' \| 'webp'` | required | File type |
| `fps` | `number` | `20` | Frames per second |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'frame' \| 'top' \| 'bottom' \| 'sides' \| 'auto'` | `'auto'` | Where the vines grow from; `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | About 3-4, 6-9 or 10-14 flowers |
| `reach` | `number` | `56` | How far the vines extend past the box, in px (min 12) |
| `glow` | `boolean` | `false` | Each sprout's light starts as soon as that sprout has grown and keeps travelling along its stems; the flowers sway |
| `aura` | `boolean` | `true` | The soft halo around the travelling light. `false` keeps only the thin bright line |
| `lightSpeed` | `number` | `1` | How fast the light travels, 0.25 to 4 times the normal speed (needs `glow`). It also runs from a vine into the stems and branches of its plants. Invalid values throw a `RangeError` |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | teal, blue and gold | Repaint with `#rgb`/`#rrggbb`; `flowers` takes one colour or a list. Invalid values throw a `RangeError` |
| `style` | `StyleName \| SproutStyle` | `'botanical'` | A preset or your own settings (flowers, petals, spikes, leaves, art style); in the config file it is `"style": "thorny"` or an object. See [Styles](https://github.com/mariosakka/sprouts/blob/main/packages/core/README.md#styles) |

## Examples

### Two kinds of file

| | Plays | Use it for |
| --- | --- | --- |
| default | grows once, then holds the last frame | a hero that settles |
| `"glow": true` | grows, then the light travels one full cycle, then starts again, **forever** (a GIF cannot loop only part of itself) | a living decoration |

```json
{ "output": "public/sprouts/glow.gif", "format": "gif", "width": 320, "height": 200, "seed": "card", "variant": "corners", "density": 3, "glow": true }
```

| Grows once | Glows forever |
|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/grow-hero.gif" alt="A grow-once GIF" width="420"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-card.gif" alt="A glowing GIF" width="420"> |

### Your own colours

```json
{ "output": "public/sprouts/rose.gif", "format": "gif", "width": 240, "height": 150, "seed": "fern", "glow": true, "colors": { "flowers": ["#e8799a", "#f4b6c8"], "leaf": "#4f7a3a" } }
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.gif" alt="The same sprouts in rose" width="360">

GIF has a 256-colour palette and is larger than WebP; prefer WebP where browsers allow it.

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
| [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts) | The SVG string and the geometry, framework-free |
| **`@mariosakka/sprouts-renderer`** (this package) | GIF/WebP files from Node and the `sprouts render` CLI |

The framework packages already include the core, so install just one of them.

## Status

Early (0.x), published from one shared version. GIF is limited to 256 colours and is larger than WebP. See the [changelog](https://github.com/mariosakka/sprouts/blob/main/CHANGELOG.md) for what changed, and the [known issues](https://github.com/mariosakka/sprouts/blob/main/docs/known-issues.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](https://github.com/mariosakka/sprouts/blob/main/CONTRIBUTING.md) and [AGENTS.md](https://github.com/mariosakka/sprouts/blob/main/AGENTS.md); run `npm run check` before pushing. Security reports: [SECURITY.md](https://github.com/mariosakka/sprouts/blob/main/SECURITY.md).

## License

[MIT](https://github.com/mariosakka/sprouts/blob/main/LICENSE)
