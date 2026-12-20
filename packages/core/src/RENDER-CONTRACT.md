# Port contract (temporary, delete when the port is done)

Goal: the garden from ../my-portfolio/src/garden (Vue) as framework-free TypeScript in packages/core. Pure geometry is in src/garden (already copied, compiles). Rendering is src/render: functions that return SVG *strings* for one frame.

Rules for every render function:
- Pure and deterministic: same input, same string. No DOM, no window, no Date, no Math.random.
- Output must look identical in a browser and in librsvg (sharp), which the GIF/WebP renderer uses. So: SVG *attributes* only (`transform="rotate(..) scale(..)"`, `opacity`, `stroke-dashoffset`), never CSS `style` transforms, CSS animations/transitions, CSS variables, `transform-box`, `transform-origin`, or `pathLength` (librsvg ignores it: use the real curve length in px for dashes).
- Gradient ids are prefixed with the caller's `uid`. Each function emits the <defs> it needs.
- Match the Vue originals exactly: same geometry, colours, easing, timing (src/garden/timeline.ts phase/petalPhase/easeOut/ramp), stroke widths, opacities.
- Public API stays in packages/core/src/index.ts only. Strict TypeScript, NodeNext (relative imports end in .js).
- Do not touch ../my-portfolio (read only). Do not commit. Do not edit files you do not own.
