<template>
  <section ref="root" class="xch xpull" data-mood="paper">
    <div class="stage xpull-stage">
      <div class="xpull-copy">
        <p class="mono tagline"><span>Chapter 05</span><i /><span>Pulled back</span></p>
        <h2 class="p1">We kept going our separate ways. <em>Life kept bringing us back.</em></h2>
        <p class="lead p2">Her master's. My job. School and work had a way of putting us in the same place, however hard we tried otherwise.</p>
      </div>
      <div class="xpull-orbit" aria-hidden="true">
        <span ref="a" class="orb her">{{ wedding.bride[0] }}</span>
        <svg class="xpull-tether" viewBox="0 0 100 10" preserveAspectRatio="none"><path ref="tether" d="M0 5 Q 50 5 100 5" /></svg>
        <span ref="b" class="orb him">{{ wedding.groom[0] }}</span>
      </div>
      <div ref="strip" class="xpull-strip">
        <XFrame v-for="(m, i) in media.pulled" :key="i" :m="m" kind="film" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const a = ref<HTMLElement>()
const b = ref<HTMLElement>()
const tether = ref<SVGPathElement>()
const strip = ref<HTMLElement>()

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const far = desktop ? 34 : 30
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=230%' : '+=160%', pin: true, anticipatePin: 1, scrub: 1 } })
  tl.from(q('.tagline, .p1'), { opacity: 0, y: 26, stagger: 0.2, duration: 0.7 }, 0)
    .from(q('.p2'), { opacity: 0, y: 20, duration: 0.7 }, 0.9)
    .fromTo(strip.value!, { xPercent: 12 }, { xPercent: -22, duration: 6 }, 0)
  // three times they drift apart; three times they're pulled back
  for (let k = 0; k < 3; k++) {
    const t0 = 0.6 + k * 1.7
    const d = far * (0.7 + k * 0.15)
    tl.to(a.value!, { x: `-${d}vw`, duration: 1, ease: 'power1.out' }, t0)
      .to(b.value!, { x: `${d}vw`, duration: 1, ease: 'power1.out' }, t0)
      .to(q('.xpull-tether'), { width: `${d * 2}vw`, duration: 1, ease: 'power1.out' }, t0)
      .to(tether.value!, { attr: { d: 'M0 5 Q 50 9.5 100 5' }, duration: 1, ease: 'power1.out' }, t0)
      .to([a.value!, b.value!], { x: 0, duration: 0.7, ease: 'back.in(1.4)' }, t0 + 1)
      .to(q('.xpull-tether'), { width: '0vw', duration: 0.7, ease: 'back.in(1.4)' }, t0 + 1)
      .to(tether.value!, { attr: { d: 'M0 5 Q 50 5 100 5' }, duration: 0.7, ease: 'back.in(1.4)' }, t0 + 1)
  }
  tl.to([a.value!, b.value!], { scale: 1.15, duration: 0.3 }, 5.7).to({}, { duration: 0.4 })
})
</script>
