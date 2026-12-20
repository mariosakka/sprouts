# Sprouts

Curved vines, leaves and flowers that grow around any box on your page, with light that travels along the stems. Deterministic per `seed`, so the same string always draws the same garden. Live in Vue, React and Angular, or pre-rendered to GIF/WebP.

![Sprouts growing around a card, with light travelling along the stems](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-hero.gif)

## Packages

| Package | Use it for | Install |
| --- | --- | --- |
| [`@mariosakka/sprouts-vue`](packages/vue) | A live overlay in Vue 3.5+ | `npm i @mariosakka/sprouts-vue` |
| [`@mariosakka/sprouts-react`](packages/react) | A live overlay in React 18 and 19 | `npm i @mariosakka/sprouts-react` |
| [`@mariosakka/sprouts-angular`](packages/angular) | A standalone component for Angular 20+ | `npm i @mariosakka/sprouts-angular` |
| [`@mariosakka/sprouts`](packages/core) | The SVG string and the geometry, framework-free | `npm i @mariosakka/sprouts` |
| [`@mariosakka/sprouts-renderer`](packages/renderer) | GIF/WebP files from Node and the `sprouts render` CLI | `npm i -D @mariosakka/sprouts-renderer` |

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

Vue and Angular work the same way; see their READMEs. `variant` picks the layout, `density` the number of flowers, `reach` how far the vines wander, and `colors` repaints everything.

## On real pages

| **Landing hero** `burst` | **Pricing** `corners` | **Profile** `wrap` |
| --- | --- | --- |
| ![Landing hero](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.png) | ![Pricing](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-pricing.png) | ![Profile](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-profile.png) |
| **Sign-in** `edge` | **404** `hang` | **Empty state** `climb` |
| ![Sign-in](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-login.png) | ![404](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-notfound.png) | ![Empty state](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-dashboard.png) |

[All the examples](docs/examples.md), with GIFs, every option side by side and the colour sets.

## Documentation

- [Guide](docs/guide.md): which package to pick, the concepts and how to place the overlay.
- [Examples](docs/examples.md): real pages, every option, colours and the light.
- [Known issues](docs/known-issues.md), [performance](docs/performance.md) and [roadmap](docs/roadmap.md).
- [Contributing](CONTRIBUTING.md) and [testing](docs/testing.md).

## Development

```sh
npm install
npm run check          # type checks, lint, tests and builds for every package
node scripts/render-screenshots.mjs && node scripts/render-ui.mjs   # regenerate docs/images (needs Chrome, after npm run build)
```

`npm install` also installs the local git hook (`npm run prepare` re-runs it).

## Releases

Packages share one version. Release Please opens a release PR from Conventional Commits; CI runs on that commit and the PR is merged only if it passes. Merging creates the `v<version>` tag and GitHub release and dispatches the trusted-publishing workflow, which checks the tag against every package manifest and publishes the five packages in dependency order. Publishing is dispatch-only, so an old GitHub release cannot republish an existing npm version.

MIT licensed.
