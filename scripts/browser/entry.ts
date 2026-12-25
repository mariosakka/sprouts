// Bundled into one script for the browser tests: core mount plus the Vue and React components, driven from the page.
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createApp, h, reactive } from 'vue'
import { mountSprouts } from '../../packages/core/src/index.ts'
import { Sprouts as ReactSprouts } from '../../packages/react/src/index.ts'
import { Sprouts as VueSprouts } from '../../packages/vue/src/index.ts'

type Props = Record<string, unknown>

const mountVue = (host: HTMLElement, initial: Props) => {
  const props = reactive({ ...initial })
  const app = createApp({ render: () => h(VueSprouts, props) })
  app.mount(host)
  return { set: (p: Props) => Object.assign(props, p), unmount: () => app.unmount() }
}

const mountReact = (host: HTMLElement, initial: Props) => {
  const root = createRoot(host)
  const render = (p: Props) => flushSync(() => root.render(createElement(ReactSprouts, p)))
  render(initial)
  return { set: render, unmount: () => flushSync(() => root.unmount()) }
}

Object.assign(window, { sprouts: { mountSprouts, mountVue, mountReact } })
