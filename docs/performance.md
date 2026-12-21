# Performance ledger

Measured on the core at 0.5 (the lights changed in 0.8, but the per-frame cost is the same order) (Node, `density: 3`, `glow`, one frame of `renderSproutsSvg`, average of 20):

| Box | Frame time | SVG size | Full growth |
| --- | --- | --- | --- |
| 390x240 | about 8 ms | about 300 KB | about 5.2 s |
| 960x540 | about 6 ms | about 320 KB | about 5.8 s |

Every flower carries its own gradients, so a frame is large; a live component rewrites it with `innerHTML` on each animation frame. Use `static` (one frame), fewer flowers (`density: 1`) or a rendered GIF/WebP when that matters. Compiled assets eliminate runtime layout and animation work; live mode remains opt-in. Refresh this table before each release.
