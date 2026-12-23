# Testing

`npm run check` runs type checks, linting, unit tests, and builds every package. Core tests cover the garden geometry (layouts, flowers, growth timeline), the SVG renderers (flower, plant, whole frame), colours and determinism per seed; renderer tests inspect encoded animated WebP metadata. The documentation contract test verifies that the README lists every published package and all supported live adapters, and that the package READMEs use only absolute links and images so npm renders them like GitHub. Vue, React, and Angular adapters currently receive strict type checks and package-build validation; there are no component lifecycle tests yet.

CI also runs `scripts/check-docs-sync.ts`: a package source or manifest change must include a change to `README.md`, `CHANGELOG.md` (so release PRs pass) or `docs/`. This keeps user-facing documentation aligned without forcing documentation edits for tests-only changes.

The release contract test requires the workspace and every publishable package to share a version. Release Please updates those manifests from Conventional Commits; the publish workflow rejects a `v<version>` tag that does not match them. It checks the npm registry before each package publish, so retrying a partially completed release only publishes the missing packages.

The release contract test also pins every package's entry fields: `exports` (with `types` first), plus `main`, `module` and `types` pointing at `dist`, and `"type": "module"`. `exports` is what modern tools read; the plain fields are for registries and older tooling that look for them (npm.io, for one, reports "no ES module support" without `module`).

Releases only move forward. `scripts/publish-workspace.ts` refuses to publish a version below the registry's `latest` for that package (a rollback), and `scripts/check-docs-sync.ts` fails CI when a pull request lowers `package.json`'s version. The release contract test also requires `.release-please-manifest.json` to match the workspace version.
