import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, input } from '@angular/core'
import { layoutSprouts, renderSproutsSvg, type Density, type SproutColors, type SproutStyle, type StyleName, type Variant } from '@mariosakka/sprouts'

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
      const { seed, variant, density, reach } = { seed: this.seed(), variant: this.variant(), density: this.density(), reach: this.reach() }
      const still = this.static(), glow = this.glow(), colors = this.colors(), aura = this.aura(), lightSpeed = this.lightSpeed(), style = this.sproutStyle()
      const start = performance.now()
      let id = 0
      const box = { seed, variant, density, reach, glow, colors, aura, lightSpeed, style, width: el.parentElement?.clientWidth || 320, height: el.parentElement?.clientHeight || 200 }
      const total = layoutSprouts(box).total
      const draw = (now: number) => {
        const progress = still ? 1 : Math.min(1, (now - start) / total)
        el.innerHTML = renderSproutsSvg({ ...box, phase: still ? 0.05 : (now - start) / 14000, progress })
        if (progress < 1 || (glow && !still)) id = requestAnimationFrame(draw)
      }
      id = requestAnimationFrame(draw)
      onCleanup(() => cancelAnimationFrame(id))
    })
  }
}
