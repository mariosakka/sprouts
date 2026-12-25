import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, input } from '@angular/core'
import { mountSprouts, type Density, type SproutColors, type SproutStyle, type StyleName, type Variant } from '@mariosakka/sprouts'

@Component({
  selector: 'sprouts',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'sprouts', '[style.z-index]': "layer() === 'under' ? -1 : null" },
})
export class SproutsComponent {
  readonly seed = input<string | number>(1)
  readonly variant = input<Variant | 'auto'>('auto')
  readonly density = input<Density>(2)
  readonly reach = input<number | undefined>(undefined)
  readonly glow = input(false)
  readonly colors = input<SproutColors | undefined>(undefined)
  readonly aura = input(true)
  readonly lightSpeed = input<number | undefined>(undefined)
  /** A preset name or a style object. Not called `style`: Angular reads `[style]` as a style binding. */
  readonly sproutStyle = input<StyleName | SproutStyle | undefined>(undefined)
  readonly static = input(false)
  /** Animate even when the visitor prefers reduced motion; by default they get one still frame. */
  readonly ignoreReducedMotion = input(false)
  /** `'under'` puts the sprouts behind the parent's content and sets `isolation: isolate` on the parent element. */
  readonly layer = input<'over' | 'under'>('over')

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    afterRenderEffect((onCleanup) => {
      const parent = el.parentElement
      if (!parent || this.layer() !== 'under') return
      const before = parent.style.isolation
      parent.style.isolation = 'isolate'
      onCleanup(() => { parent.style.isolation = before })
    })
    // afterRenderEffect only runs in the browser (SSR-safe) and re-runs when any input changes.
    afterRenderEffect((onCleanup) => {
      const stop = mountSprouts(el, { seed: this.seed(), variant: this.variant(), density: this.density(), reach: this.reach(), glow: this.glow(), colors: this.colors(), aura: this.aura(), lightSpeed: this.lightSpeed(), style: this.sproutStyle(), static: this.static(), ignoreReducedMotion: this.ignoreReducedMotion() })
      onCleanup(stop)
    })
  }
}
