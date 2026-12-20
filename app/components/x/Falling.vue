<template>
  <section ref="root" class="xch xfall" data-mood="blush">
    <div class="stage xfall-stage">
      <div class="xfall-space" aria-hidden="true">
        <span v-for="(m, i) in bubbles" :key="i" class="xfall-b" :class="m.who" :style="{ left: m.x + '%', top: m.y + '%' }">{{ m.t }}</span>
      </div>
      <div ref="phone" class="xfall-phone"><XFrame :m="media.falling" kind="phone" :caption="false" /></div>
      <div class="xfall-copy">
        <p class="mono tagline"><span>Chapter 02</span><i /><span>Falling</span></p>
        <h2 class="f1">The notes were <em>the excuse.</em></h2>
        <p class="lead f2">After that it was every day. Which chapter, which deadline, which lecturer was impossible. Somewhere in there the questions stopped being about school.</p>
      </div>
      <p class="f3">Nobody said when it changed. <em>It just had.</em></p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const phone = ref<HTMLElement>()
const texts = [
  ['him', 'did you get chapter four?'], ['her', 'class is at 8. why'], ['him', 'send the slides'], ['her', 'have you eaten?'],
  ['him', 'see you at the library'], ['her', 'assignment due friday'], ['him', 'lecturer is late again'], ['her', 'are you outside?'],
  ['him', 'exam tomorrow'], ['her', 'call me when you’re free'], ['him', 'I made it home'], ['her', 'study date?'],
  ['him', 'good night'], ['her', 'good night 💜']
]
// scatter around the centre, never on top of it
const bubbles = texts.map(([who, t], i) => {
  const a = i * 2.39996
  const r = 30 + ((i * 37) % 19)
  return { who, t, x: Math.round((50 + Math.cos(a) * r * 1.15) * 100) / 100, y: Math.round((50 + Math.sin(a) * r * 0.9) * 100) / 100 }
})

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=260%' : '+=170%', pin: true, anticipatePin: 1, scrub: 1 } })
  tl.from(phone.value!, { scale: 0.6, rotate: -10, y: 120, opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
    .from(q('.tagline, .f1'), { opacity: 0, y: 30, duration: 0.8, stagger: 0.2, ease: 'power2.out' }, 0.2)
  // messages come up out of the depth, past you
  q('.xfall-b').forEach((b: Element, i: number) => {
    tl.fromTo(b, { z: -1400, opacity: 0 }, { z: 260, duration: 3, ease: 'power1.in' }, 0.4 + i * 0.32)
      .to(b, { keyframes: { opacity: [0, 1, 1, 0.9, 0] }, duration: 3, ease: 'none' }, 0.4 + i * 0.32)
  })
  tl.from(q('.f2'), { opacity: 0, y: 24, duration: 0.8 }, 2.2)
    .to(q('.f1, .f2, .tagline'), { opacity: 0.15, duration: 0.6 }, 4.4)
    .from(q('.f3'), { opacity: 0, scale: 0.9, duration: 0.9, ease: 'power2.out' }, 4.6)
    .to(phone.value!, { rotate: 6, scale: 1.08, duration: 2 }, 3.6)
    .to({}, { duration: 0.6 })
})
</script>
