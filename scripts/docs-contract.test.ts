import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const read = (path: string) => readFileSync(resolve(import.meta.dirname, '..', path), 'utf8')

test('README documents every published package and supported live adapter', () => {
  const readme = read('README.md')
  for (const name of ['@mariosakka/sprouts', '@mariosakka/sprouts-vue', '@mariosakka/sprouts-react', '@mariosakka/sprouts-angular', '@mariosakka/sprouts-renderer']) {
    expect(readme).toContain(`\`${name}\``)
  }
  for (const framework of ['Vue', 'React', 'Angular']) expect(readme).toContain(framework)
})

test('current test strategy and release status are documented', () => {
  expect(read('docs/testing.md')).toContain('type checks, linting, unit tests, and builds')
  expect(read('docs/roadmap.md')).toContain('Release automation')
})

test('package READMEs only use absolute links and images, so npm renders them like GitHub', () => {
  for (const pkg of ['core', 'vue', 'react', 'angular', 'renderer']) {
    const links = [...read(`packages/${pkg}/README.md`).matchAll(/!?\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]!)
    expect(links.filter((l) => !/^(https?:|#|mailto:)/.test(l)), pkg).toEqual([])
  }
})

test('the project site is indexable: canonical link, sitemap and robots agree with the homepage', () => {
  const home = (JSON.parse(read('packages/core/package.json')) as { homepage: string }).homepage
  expect(read('site/index.html')).toContain(`<link rel="canonical" href="${home}">`)
  expect(read('site/sitemap.xml')).toContain(`<loc>${home}</loc>`)
  expect(read('site/robots.txt')).toContain(`Sitemap: ${home}sitemap.xml`)
})
