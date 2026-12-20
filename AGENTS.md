# Sprouts

- Use strict TypeScript; keep geometry deterministic for a seed.
- Run `npm run check` before committing. Keep tests with behavior changes.
- Public APIs live only in package entry points. Do not leak renderer internals.
- Never commit generated media, except the README/docs screenshots and GIFs in `docs/images/` (regenerate with `node scripts/render-screenshots.mjs` after `npm run build`). Never commit credentials, or agent workspaces.
- See README.md and docs/testing.md for commands and release rules.
