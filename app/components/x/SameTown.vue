<template>
  <section ref="root" class="xch xtown" data-mood="dawn">
    <div class="stage xtown-stage">
      <div class="xtown-copy">
        <p class="mono tagline"><span>Chapter 04</span><i /><span>National service</span></p>
        <h2 class="t1">Then the year <em>rearranged itself.</em></h2>
        <p class="lead t2">Service sent me on to a new posting, and the teaching assistant place I'd been holding found its way to her.</p>
        <p class="lead t3">So for a whole year we were in the same town again, and <b>neither of us had planned it.</b></p>
      </div>
      <div class="xtown-right">
        <div ref="screen" class="xtown-screen">
          <span class="xtown-rod" aria-hidden="true" />
          <div class="xtown-sheet"><XFrame :m="media.sameTown" kind="screen" /></div>
        </div>
        <div class="xtown-meet" aria-hidden="true">
          <span class="dot e">E</span><span class="track" /><span class="dot s">S</span>
        </div>
        <div class="xtown-cal" aria-live="off">
          <span class="mono">Month</span>
          <b ref="month">{{ months[0] }}</b>
          <span class="mono"><i ref="count">1</i> of 12 · same town</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const screen = ref<HTMLElement>()
const month = ref<HTMLElement>()
const count = ref<HTMLElement>()
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const o = { m: 0 }
  let last = -1
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=230%' : '+=160%', pin: true, anticipatePin: 1, scrub: 1 } })
  tl.from(q('.tagline, .t1'), { opacity: 0, y: 26, stagger: 0.2, duration: 0.7 }, 0)
    // the classroom screen pulls down
    .from(q('.xtown-rod'), { scaleX: 0, duration: 0.5 }, 0.2)
    .from(q('.xtown-sheet'), { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power2.out' }, 0.6)
    .from(q('.t2'), { opacity: 0, y: 20, duration: 0.7 }, 1.0)
    // two dots find the same place
    .fromTo(q('.dot.e'), { left: '0%' }, { left: '50%', duration: 1.6, ease: 'power2.inOut' }, 1.6)
    .fromTo(q('.dot.s'), { left: '100%' }, { left: '50%', duration: 1.6, ease: 'power2.inOut' }, 1.6)
    .to(q('.dot.s'), { xPercent: -30, duration: 0.3 }, 3.1)
    .to(q('.dot.e'), { xPercent: -70, duration: 0.3 }, 3.1)
    .from(q('.t3'), { opacity: 0, y: 20, duration: 0.7 }, 2.6)
    .from(q('.xtown-cal'), { opacity: 0, y: 20, duration: 0.5 }, 3.0)
    .to(o, {
      m: 11, duration: 3, onUpdate: () => {
        const i = Math.round(o.m)
        if (i === last) return
        last = i
        month.value!.textContent = months[i]
        count.value!.textContent = String(i + 1)
        gsap.fromTo(month.value!, { rotateX: -80, opacity: 0.2 }, { rotateX: 0, opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: true })
      }
    }, 3.2)
    .to({}, { duration: 0.6 })
})
</script>
