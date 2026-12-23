import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { isLower } from './lib/semver.ts'

const workspaces: Record<string, string> = {
  '@mariosakka/sprouts': 'packages/core/package.json',
  '@mariosakka/sprouts-vue': 'packages/vue/package.json',
  '@mariosakka/sprouts-react': 'packages/react/package.json',
  '@mariosakka/sprouts-angular': 'packages/angular/package.json',
  '@mariosakka/sprouts-renderer': 'packages/renderer/package.json'
}

const packageName = process.argv[2]
const manifestPath = workspaces[packageName]
if (!manifestPath) throw new Error(`Unknown publishable workspace: ${packageName ?? '(missing)'}`)

const { version } = JSON.parse(await readFile(manifestPath, 'utf8'))
const registry = `https://registry.npmjs.org/${encodeURIComponent(packageName)}/${version}`
const response = await fetch(registry)

if (response.ok) {
  console.log(`${packageName}@${version} already exists; skipping.`)
  process.exit(0)
}
if (response.status !== 404) throw new Error(`Could not check ${packageName}@${version}: ${response.status} ${response.statusText}`)

// Never publish a release below what is already `latest`: that is a rollback (a stale tag, a bad merge, a hand-edited version).
const packument = await fetch(`https://registry.npmjs.org/${encodeURIComponent(packageName)}`, { headers: { accept: 'application/vnd.npm.install-v1+json' } })
if (packument.ok) {
  const latest = ((await packument.json()) as { 'dist-tags'?: { latest?: string } })['dist-tags']?.latest
  if (latest && isLower(version, latest)) throw new Error(`Refusing to publish ${packageName}@${version}: the registry's latest is ${latest}. Publishing an older version would roll the package back.`)
} else if (packument.status !== 404) throw new Error(`Could not read ${packageName}: ${packument.status} ${packument.statusText}`)

const result = spawnSync('npm', ['publish', '--workspace', packageName, '--access', 'public'], { stdio: 'inherit', shell: process.platform === 'win32' })
if (result.status !== 0) process.exit(result.status ?? 1)
