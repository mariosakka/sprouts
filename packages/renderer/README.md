# @mariosakka/sprouts-renderer

Pre-render [Sprouts](https://github.com/mariosakka/sprouts) to transparent GIF or WebP files, from Node or the `sprouts render` CLI, so a page can use a plain `<img>` with no JavaScript. Uses [sharp](https://sharp.pixelplumbing.com/).

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-card.gif)

## Install

```sh
npm install --save-dev @mariosakka/sprouts-renderer
```

## CLI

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

`--config` defaults to `sprouts.config.json`. Each asset needs `output`, `format` (`gif` or `webp`), `width`, `height` and `seed`. Optional: `variant`, `density`, `reach`, `glow`, `aura`, `colors` and `fps` (default 20).

## API

```ts
import { writeFile } from 'node:fs/promises'
import { renderAnimation } from '@mariosakka/sprouts-renderer'

await writeFile('hero.gif', await renderAnimation({ format: 'gif', seed: 'hero', width: 600, height: 300 }))
```

`renderAnimation` takes the [core options](https://www.npmjs.com/package/@mariosakka/sprouts) plus `format`, `fps` and `holdMs` (how long the final frame is held, default 350 ms; ignored with `glow`), and resolves to a `Buffer`. The image is `width + 2 * reach` by `height + 2 * reach` pixels.

## Two kinds of file

| | Plays | Use it for |
| --- | --- | --- |
| default | grows once, then holds the last frame | a hero that settles |
| `"glow": true` | grows, then the light travels one full cycle, then starts again, **forever** (a GIF cannot loop only part of itself) | a living decoration |

```json
{ "output": "public/sprouts/glow.gif", "format": "gif", "width": 320, "height": 200, "seed": "card", "variant": "corners", "density": 3, "glow": true }
```

![a grow-once GIF](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/grow-hero.gif)

Use the file as an ordinary image, and position it `reach` pixels outside the content so the vines wrap it:

```html
<img src="/sprouts/glow.gif" alt="" style="position: absolute; top: -56px; left: -56px; pointer-events: none" />
```

GIF has a 256-colour palette and is larger than WebP; prefer WebP where browsers allow it.

## Learn more

- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): concepts and which package to use.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages and every option side by side.

MIT licensed.
