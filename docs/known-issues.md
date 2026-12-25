# Known issues

GIF is limited to a 256-colour palette and is generally larger than WebP. Use WebP when browser support permits.

The Vue and React components, and the `mountSprouts` they share, are tested in real Chrome; the Angular wrapper is only type-checked and built in CI.

A live frame is a full SVG string (about 260 KB at density 3 with `glow`) that the browser parses on every animation frame. The components cap this at 30 frames a second and pause off-screen, but a page with many animated sprouts is still heavy; use `static`, `density: 1` or a rendered GIF/WebP there (see [performance](performance.md)).

The live components ship no CSS; see the [guide](guide.md).
