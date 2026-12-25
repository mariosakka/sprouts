# Performance ledger

Measured on the core at 1.0 (Node, `density: 3`, `glow`, one frame of `renderSproutsSvg`, average of 20):

| Box | Frame time | SVG size | Full growth |
| --- | --- | --- | --- |
| 390x240 | about 10 ms | about 260 KB | about 5.2 s |
| 960x540 | about 7 ms | about 340 KB | about 5.8 s |

The size is mostly geometry (about a thousand paths, 80 KB of path data at density 3) plus per-stem attributes; gradients are only about 24 KB, so there is no cheap way to shrink a frame. What costs on a phone is parsing it again on every animation frame, so the live components (through `mountSprouts`) draw at most 30 frames a second, pause while scrolled out of view and, for visitors who prefer reduced motion, draw one frame and stop. Use `static` (one frame), fewer flowers (`density: 1`) or a rendered GIF/WebP when that still matters. Compiled assets eliminate runtime layout and animation work; live mode remains opt-in. Refresh this table before each release.
