# @mariosakka/sprouts-react

Live React overlay that grows deterministic botanical SVG sprouts around its parent element. Decorative only (`aria-hidden`). Requires React 18 or 19.

```sh
npm install @mariosakka/sprouts-react
```

```tsx
import { Sprouts } from '@mariosakka/sprouts-react'

export const Card = () => (
  <div className="card" style={{ position: 'relative' }}>
    <Sprouts seed="about" variant="corners" density={2} />
    Content
  </div>
)
```

Place it inside a `position: relative` parent that has a size. The overlay ships no CSS, so offset it by the reach (default 56px) to let the vines grow around the parent:

```css
.sprouts { position: absolute; top: -56px; left: -56px; pointer-events: none; }
```

Use your own `reach` value in place of 56 if you set one. More recipes (reduced motion, one seed per list item) are in the [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md) and the [guide](https://github.com/mariosakka/sprouts/blob/main/docs/guide.md).

More on real pages (hero, pricing, profile, login, 404, dashboard) in [docs/examples.md](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#on-real-pages).

![landing hero with glowing sprouts](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/ui-hero.gif)

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `seed` | `string \| number` | `1` | Same seed, same sprouts |
| `variant` | `'corners' \| 'edge' \| 'wrap' \| 'hang' \| 'climb' \| 'burst' \| 'auto'` | `'auto'` | `auto` picks one from the seed |
| `density` | `1 \| 2 \| 3` | `2` | How many flowers: about 3-4, 6-9 or 10-14 |
| `reach` | `number` | `56` | How far vines extend past the parent |
| `glow` | `boolean` | `false` | Light pulses keep travelling along the grown stems, and the flowers sway gently. `static` shows one still frame |
| `colors` | `{ vine?, leaf?, flowers?, glow? }` | built-in teal, blue and gold | Repaint the sprouts with `#rgb`/`#rrggbb` colours: `flowers` is one colour or a list (each flower takes the next). Geometry does not change. See [examples](https://github.com/mariosakka/sprouts/blob/main/docs/examples.md#colours) |
| `static` | `boolean` | `false` | Skip the grow animation and show the final frame |

## Examples

Final frames of the examples below:

![react about example](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/react-about.png)
![react hero example](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/react-hero.png)

One seed per list item, so every card keeps its own look:

```tsx
{posts.map((post) => (
  <li key={post.id} className="card">
    <Sprouts seed={post.id} variant="corners" density={1} />
    {post.title}
  </li>
))}
```

Skip the animation for users who prefer reduced motion:

```tsx
import { Sprouts } from '@mariosakka/sprouts-react'

const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const Card = () => (
  <div className="card" style={{ position: 'relative' }}>
    <Sprouts seed="about" static={still} />
  </div>
)
```

Changing `seed`, `variant`, `density`, `reach` or `static` restarts the growth automatically:

```tsx
const [seed, setSeed] = useState(1)

<button onClick={() => setSeed((n) => n + 1)}>Regrow</button>
<Sprouts seed={seed} />
```

A wider reach for a hero section (remember the matching CSS offset):

```tsx
<Sprouts seed="hero" variant="burst" density={3} reach={120} />
```

```css
.hero .sprouts { position: absolute; top: -120px; left: -120px; pointer-events: none; }
```

Lights that travel along the stems once they have grown (the pulses and the sway loop until the component unmounts; `static` freezes them mid-vine):

```tsx
<Sprouts seed="about" glow />
```

![lights travelling along the vines](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-about.gif)

Combine it with a wide reach for a hero:

```tsx
<Sprouts seed="hero" variant="burst" density={3} reach={120} glow />
```

![glowing hero sprouts with a wide reach](https://raw.githubusercontent.com/mariosakka/sprouts/main/docs/images/glow-reach.gif)

Part of [Sprouts](https://github.com/mariosakka/sprouts). MIT licensed. Geometry comes from [`@mariosakka/sprouts`](https://www.npmjs.com/package/@mariosakka/sprouts).
