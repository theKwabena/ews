<template>
  <section ref="root" class="xch xfor" data-mood="gold">
    <div class="stage xfor-stage">
      <div class="xfor-year" aria-hidden="true">{{ year }}</div>
      <div class="xfor-oval">
        <XFrame :m="media.forever" kind="oval" :caption="false" />
        <svg class="xfor-thread" viewBox="0 0 400 500" aria-hidden="true">
          <path ref="thread" d="M200 8 C 330 8 392 130 392 250 C 392 380 320 492 200 492 C 80 492 8 380 8 250 C 8 120 70 8 200 8 C 214 8 224 -6 214 -16 C 204 -26 192 -12 204 -2 C 216 10 240 18 250 30" />
        </svg>
      </div>
      <div class="xfor-copy">
        <p class="mono tagline"><span>The last chapter</span><i /><span>For now</span></p>
        <h2 class="xfor-title"><span class="ln"><span>Forever,</span></span><span class="ln"><span><em>starting now.</em></span></span></h2>
        <p class="lead r1">{{ numberWord(yearsTogether()) }} years after a text about lecture notes, we're getting married. <b>Come to Sandema.</b></p>
        <div class="xfor-nums r2">
          <div v-for="n in nums" :key="n.l"><b :data-to="n.v">0</b><small class="mono">{{ n.l }}</small></div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const thread = ref<SVGPathElement>()
const year = new Date(wedding.date).getUTCFullYear()
const nums = [
  { v: yearsTogether(), l: 'years since the text' },
  { v: 1, l: 'lecture neither of us understood' },
  { v: 1, l: 'year in the same town' },
  { v: 1, l: 'yes' }
]

useScene(root, ({ desktop, reduce }) => {
  if (reduce) {
    root.value!.querySelectorAll<HTMLElement>('.xfor-nums b').forEach((b) => (b.textContent = b.dataset.to!))
    return
  }
  const q = gsap.utils.selector(root.value!)
  const L = thread.value!.getTotalLength()
  gsap.set(thread.value!, { strokeDasharray: L, strokeDashoffset: L })
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=200%' : '+=150%', pin: true, anticipatePin: 1, scrub: 1 } })
  tl.from(q('.xfor-year'), { yPercent: 30, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
    .from(q('.xfor-oval .fr'), { scale: 0.7, opacity: 0, duration: 1, ease: 'power2.out' }, 0.2)
    .to(thread.value!, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.inOut' }, 0.8)
    .from(q('.xfor-title .ln > span'), { yPercent: 115, rotate: 3, stagger: 0.25, duration: 0.9, ease: 'power3.out' }, 1.2)
    .from(q('.tagline, .r1'), { opacity: 0, y: 20, stagger: 0.2, duration: 0.6 }, 2.0)
    .from(q('.r2'), { opacity: 0, y: 20, duration: 0.6 }, 2.8)
  q('.xfor-nums b').forEach((b: HTMLElement) => {
    const o = { v: 0 }
    tl.to(o, { v: Number(b.dataset.to), duration: 0.8, onUpdate: () => (b.textContent = String(Math.round(o.v))) }, 3.0)
  })
  tl.to({}, { duration: 0.6 })
})
</script>
