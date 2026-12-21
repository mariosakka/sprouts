# Contributing

Thanks for helping. Sprouts is an npm workspace: `packages/core` (geometry and SVG), the `vue`, `react` and `angular` adapters, and `renderer` (GIF/WebP, CLI).

## Setup

```sh
npm install   # also installs the git hooks
npm run check # typecheck, lint, tests, build
```

Node 22.18+ or 24 is required (`engines` plus `engine-strict` in `.npmrc` make `npm install` fail on older versions): the scripts in `scripts/` are TypeScript, run directly with Node's type stripping (`node scripts/<name>.ts`).

The pre-push hook runs typecheck, lint, tests and `gitleaks`, so install [gitleaks](https://github.com/gitleaks/gitleaks).

## Rules

- Strict TypeScript. Geometry must stay deterministic: the same seed gives the same output.
- Keep tests with behavior changes.
- Public APIs live only in package entry points. Do not leak renderer internals.
- A change to package source or a manifest must also touch `README.md` or `docs/` (CI enforces this). Packages ship compiled `.d.ts` files in `dist`; `npm run build` builds core first.
- Never commit credentials, agent workspaces or generated media. The exception is the README/docs screenshots and GIFs in `docs/images/`; regenerate them with `npm run build && node scripts/render-screenshots.ts`.

## Commits and releases

Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, ...). Release Please builds release PRs from them, so do not bump versions by hand. Details: [README](README.md) and [docs/testing.md](docs/testing.md).

npm shows each package README as it was when that version was published, while GitHub shows `main`. A `docs:` commit makes no release, so it never reaches npm. Use `fix(docs):` for a change to `packages/*/README.md` that should be on npm, and keep their links and images absolute (a test checks this). Changes to the root README or `docs/` only need `docs:`.

## Pull requests

Branch from `main`, keep the change focused, make sure `npm run check` passes, and describe what changed and why.
