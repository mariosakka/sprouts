import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { mountSprouts, type Density, type SproutColors, type SproutStyle, type StyleName, type Variant } from '@mariosakka/sprouts'
export const Sprouts = defineComponent({
  name: 'Sprouts', props: { seed: { type: [String, Number], default: 1 }, variant: { type: String as PropType<Variant | 'auto'>, default: 'auto' }, density: { type: Number as PropType<Density>, default: 2 }, reach: Number, glow: Boolean, colors: Object as PropType<SproutColors>, aura: { type: Boolean, default: true }, lightSpeed: Number, sproutStyle: [String, Object] as PropType<StyleName | SproutStyle>, static: Boolean, ignoreReducedMotion: Boolean, layer: { type: String as PropType<'over' | 'under'>, default: 'over' } },
  setup(props) {
    const el = ref<HTMLDivElement>()
    let stop = () => {}
    const options = () => ({ seed: props.seed, variant: props.variant, density: props.density, reach: props.reach, glow: props.glow, colors: props.colors, aura: props.aura, lightSpeed: props.lightSpeed, style: props.sproutStyle, static: props.static, ignoreReducedMotion: props.ignoreReducedMotion })
    const mount = () => { stop(); if (el.value) stop = mountSprouts(el.value, options()) }
    let restore = () => {}
    const isolate = () => { restore(); restore = () => {}; const parent = el.value?.parentElement; if (parent && props.layer === 'under') { const before = parent.style.isolation; parent.style.isolation = 'isolate'; restore = () => { parent.style.isolation = before } } }
    onMounted(() => { mount(); isolate() })
    // Any prop change restarts the animation, so a finished one regrows for the new seed or style.
    watch(() => JSON.stringify(options()), mount)
    watch(() => props.layer, isolate)
    onBeforeUnmount(() => { stop(); restore() })
    return () => h('div', { ref: el, class: 'sprouts', 'aria-hidden': 'true', style: props.layer === 'under' ? { zIndex: -1 } : undefined })
  },
})
