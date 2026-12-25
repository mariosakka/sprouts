# Sprouts

[![npm](https://img.shields.io/npm/v/@mariosakka/sprouts.svg)](https://www.npmjs.com/package/@mariosakka/sprouts)
[![CI](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/sprouts/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/sprouts/blob/main/LICENSE)

**Living vines and flowers around any box on your page.** Curved vines, leaves and flowers grow around a card, a hero or a whole page, with light travelling along the stems. Deterministic per `seed`, so the same string always draws the same garden. Live in Vue, React and Angular, or pre-rendered to GIF/WebP.

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-hero.gif)

**[Try it live: playground and examples →](https://mariosakka.github.io/sprouts/)**

- **Live or pre-rendered:** components for Vue, React and Angular, a framework-free SVG core, and GIF/WebP files for places without JavaScript.
- **Ten layouts:** `corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame`, `top`, `bottom` and `sides`, or `auto` to pick one of the first six from the seed.
- **Deterministic:** the same `seed` always draws the same garden, on every render, framework and build.
- **Light:** with `glow`, a light travels along each sprout as soon as it has grown, with an optional `aura`.
- **Themeable:** repaint the vines, leaves, flowers and light with `colors`.
- **Typed:** TypeScript declarations for every package.

## Packages

| Package | Use it for | Install |
| --- | --- | --- |
| [`@mariosakka/sprouts-vue`](https://www.npmjs.com/package/@mariosakka/sprouts-vue) | A live overlay in Vue 3.5+ | `npm i @mariosakka/sprouts-vue` |
| [`@mariosakka/sprouts-react`](https://www.npmjs.com/package/@mariosakka/sprouts-react) | A live overlay in React 18 and 19 | `npm i @mariosakka/sprouts-react` |
| [`@mariosakka/sprouts-angular`](https://www.npmjs.com/package/@mariosakka/sprouts-angular) | A standalone component for Angular 20+ | `npm i @mariosakka/sprouts-angular` |
| [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts) | The SVG string and the geometry, framework-free | `npm i @mariosakka/sprouts` |
| [`@mariosakka/sprouts-renderer`](https://www.npmjs.com/package/@mariosakka/sprouts-renderer) | GIF/WebP files from Node and the `sprouts render` CLI | `npm i -D @mariosakka/sprouts-renderer` |

The framework packages already include the core, so install just one of them.

## Quick start

```tsx
import { Sprouts } from '@mariosakka/sprouts-react'

export const Card = () => (
  <div className="card" style={{ position: 'relative' }}>
    <Sprouts seed="about" variant="corners" glow />
    Content
  </div>
)
```

Vue and Angular work the same way; see their READMEs. The overlay ships no CSS: put it in a `position: relative` parent and offset it by `reach` (56px by default).

| Option | What it does |
| --- | --- |
| `seed` | Same seed, same sprouts |
| `variant` | `corners`, `edge`, `wrap`, `hang`, `climb`, `burst`, `frame`, `top`, `bottom`, `sides` or `auto` |
| `density` | `1`, `2` or `3`: about 3-4, 6-9 or 10-14 flowers |
| `reach` | How far the vines extend past the box, in px |
| `glow`, `aura` | Travelling light, and its soft halo |
| `colors` | Repaint the vines, leaves, flowers and light |
| `layer` | Vue, React, Angular: `'under'` puts the sprouts behind your UI (sets `isolation: isolate` on the parent) |

The full tables are in each package README.

## Layouts

| `corners` | `edge` | `wrap` |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-corners.png" alt="corners" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-edge.png" alt="edge" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-wrap.png" alt="wrap" width="220"> |
| **`hang`** | **`climb`** | **`burst`** |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-hang.png" alt="hang" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-climb.png" alt="climb" width="220"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/variant-burst.png" alt="burst" width="220"> |

## On real pages

| **Landing hero** `burst` | **Pricing** `corners` | **Profile** `wrap` |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.png" alt="Landing hero" width="260"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.png" alt="Pricing" width="260"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-profile.png" alt="Profile" width="260"> |
| **Sign-in** `edge` | **404** `hang` | **Empty state** `climb` |
| <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-login.png" alt="Sign-in" width="260"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-notfound.png" alt="404" width="260"> | <img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-dashboard.png" alt="Empty state" width="260"> |

### Colours

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/colors-rose.png" alt="The same sprouts in rose" width="360">

```tsx
<Sprouts seed="fern" colors={{ flowers: ['#e8799a', '#f4b6c8'], leaf: '#4f7a3a' }} />
```

### Pre-rendered files

```sh
npx sprouts render --config sprouts.config.json
```

<img src="https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-card.gif" alt="A pre-rendered glowing GIF" width="420">

## Documentation

- [Live demo](https://mariosakka.github.io/sprouts/): the playground, real pages, layouts and colours, running in your browser.
- [Guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md): which package to pick, the concepts and how to place the overlay.
- [Examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md): real pages, every option side by side, colours and the light.
- [Performance](https://github.com/mariosakka/sprouts/blob/main/docs/performance.md) and [roadmap](https://github.com/mariosakka/sprouts/blob/main/docs/roadmap.md).

## Development

```sh
npm install
npm run check          # type checks, lint, tests and builds for every package
node scripts/render-screenshots.ts && node scripts/render-ui.ts   # regenerate docs/images (needs Chrome, after npm run build)
```

`npm install` also installs the local git hook (`npm run prepare` re-runs it).

### Releases

Packages share one version. Release Please opens a release PR from Conventional Commits; CI runs on that commit and the PR is merged only if it passes. Merging creates the `v<version>` tag and GitHub release and dispatches the trusted-publishing workflow, which checks the tag against every package manifest and publishes the five packages in dependency order. Publishing is dispatch-only, so an old GitHub release cannot republish an existing npm version.

## Status

Published from one shared version (1.x). The Vue and React components and the shared `mountSprouts` are tested in real Chrome; the Angular wrapper is type-checked and built in CI. The components ship no CSS. See the [changelog](https://github.com/mariosakka/sprouts/blob/main/CHANGELOG.md) for what changed, and the [known issues](https://github.com/mariosakka/sprouts/blob/main/docs/known-issues.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](https://github.com/mariosakka/sprouts/blob/main/CONTRIBUTING.md) and [AGENTS.md](https://github.com/mariosakka/sprouts/blob/main/AGENTS.md); run `npm run check` before pushing. Security reports: [SECURITY.md](https://github.com/mariosakka/sprouts/blob/main/SECURITY.md).

## License

[MIT](https://github.com/mariosakka/sprouts/blob/main/LICENSE)
