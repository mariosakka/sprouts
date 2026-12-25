import { createElement, useEffect, useRef } from 'react'
import { mountSprouts, type Density, type SproutColors, type SproutStyle, type StyleName, type Variant } from '@mariosakka/sprouts'
export interface SproutsProps { seed?: string | number; variant?: Variant | 'auto'; density?: Density; reach?: number; glow?: boolean; colors?: SproutColors; aura?: boolean; lightSpeed?: number; /** A preset name or a style object; named sproutStyle to match the Vue and Angular props. */ sproutStyle?: StyleName | SproutStyle; static?: boolean; /** Animate even when the visitor prefers reduced motion; by default they get one still frame. */ ignoreReducedMotion?: boolean; /** `'under'` puts the sprouts behind the parent's content and sets `isolation: isolate` on the parent element. */ layer?: 'over' | 'under' }
export function Sprouts({ seed = 1, variant = 'auto', density = 2, reach, glow = false, colors, aura = true, lightSpeed, sproutStyle, static: still = false, ignoreReducedMotion = false, layer = 'over' }: SproutsProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = ref.current; return el ? mountSprouts(el, { seed, variant, density, reach, glow, colors, aura, lightSpeed, style: sproutStyle, static: still, ignoreReducedMotion }) : undefined }, [seed, variant, density, reach, glow, JSON.stringify(colors), aura, lightSpeed, JSON.stringify(sproutStyle), still, ignoreReducedMotion])
  useEffect(() => { const parent = ref.current?.parentElement; if (!parent || layer !== 'under') return; const before = parent.style.isolation; parent.style.isolation = 'isolate'; return () => { parent.style.isolation = before } }, [layer])
  return createElement('div', { ref, className: 'sprouts', 'aria-hidden': true, style: layer === 'under' ? { zIndex: -1 } : undefined })
}
