import { execFileSync } from 'node:child_process'
import { isLower } from './lib/semver.ts'

const base = process.argv[2]
if (!base || /^0+$/.test(base)) process.exit(0)

let changed
try {
  changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' }).trim().split(/\r?\n/).filter(Boolean)
} catch {
  process.exit(0)
}

// A pull request must never lower the version: releases only move forward (Release Please bumps it, nobody edits it down).
const versionAt = (rev: string): string | undefined => {
  try {
    return JSON.parse(execFileSync('git', ['show', `${rev}:package.json`], { encoding: 'utf8' })).version
  } catch {
    return undefined
  }
}
const before = versionAt(base)
const after = versionAt('HEAD')
if (before && after && isLower(after, before)) {
  console.error(`package.json version went down (${before} -> ${after}). Versions only move forward.`)
  process.exit(1)
}

const implementationChanged = changed.some((path) => /^packages\/[^/]+\/(src\/|package\.json$)/.test(path) && !/\.test\.(ts|tsx)$/.test(path))
const docsChanged = changed.some((path) => path === 'README.md' || path === 'CHANGELOG.md' || path.startsWith('docs/') || /^packages\/[^/]+\/README\.md$/.test(path))
if (implementationChanged && !docsChanged) {
  console.error('Package implementation changed without updating a README.md or docs/. Add documentation or use a separate docs commit.')
  process.exit(1)
}
