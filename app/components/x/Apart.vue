<template>
  <section ref="root" class="xch xapart" data-mood="night">
    <div class="stage xapart-stage">
      <div class="xapart-year" aria-hidden="true">2022</div>
      <div ref="left" class="xapart-half l">
        <XFrame :m="media.apartHer" kind="stamp" />
        <p class="xapart-name">{{ wedding.bride }}</p>
      </div>
      <div ref="right" class="xapart-half r">
        <XFrame :m="media.apartHim" kind="stamp" />
        <p class="xapart-name">{{ wedding.groom }}</p>
      </div>
      <i class="xapart-line" aria-hidden="true" />
      <div class="xapart-copy">
        <p class="mono tagline"><span>Chapter 03</span><i /><span>Graduation</span></p>
        <h2 class="a1">We graduated, and life pulled us <span ref="far" class="far">far</span> apart.</h2>
        <p class="lead a2">She lives far from me. I live far from her. We said the sensible things, and I think we both believed them.</p>
        <p class="a3"><b>That was it.</b> That's what we thought.</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const left = ref<HTMLElement>()
const right = ref<HTMLElement>()
const far = ref<HTMLElement>()

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=220%' : '+=160%', pin: true, anticipatePin: 1, scrub: 1 } })
  const spread = desktop ? 22 : 10
  tl.fromTo(left.value!, { x: 0, rotate: -2 }, { x: `-${spread}vw`, rotate: -6, duration: 3, ease: 'power2.inOut' }, 0.6)
    .fromTo(right.value!, { x: 0, rotate: 2 }, { x: `${spread}vw`, rotate: 5, duration: 3, ease: 'power2.inOut' }, 0.6)
    .fromTo(q('.xapart-line'), { scaleX: 0 }, { scaleX: 1, duration: 3, ease: 'power2.inOut' }, 0.6)
    .from(q('.xapart-year'), { opacity: 0, scale: 0.8, duration: 1 }, 0)
    .from(q('.tagline, .a1'), { opacity: 0, y: 26, stagger: 0.2, duration: 0.7 }, 0.2)
    .fromTo(far.value!, { letterSpacing: '0em' }, { letterSpacing: desktop ? '0.6em' : '0.35em', duration: 3, ease: 'power2.inOut' }, 0.6)
    .from(q('.a2'), { opacity: 0, y: 20, duration: 0.7 }, 2.4)
    .from(q('.a3'), { opacity: 0, y: 20, duration: 0.7 }, 3.4)
    .to({}, { duration: 0.8 })
})
</script>
