<template>
  <section id="story" ref="root" class="xch xnotes" data-mood="paper">
    <div class="stage xnotes-stage">
      <div class="xnotes-copy">
        <p class="mono tagline"><span>Chapter 01</span><i /><span>Year three · {{ wedding.yearMet }}</span></p>
        <h2 class="c-h">“Did you <em>even understand</em> what he said?”</h2>
        <p class="lead c-l">Third year. I'd lost the plot in a lecture, so I texted a girl from my class and asked for her notes. Then I asked whether she'd understood a word the lecturer said.</p>
        <p class="lead c-l"><b>She laughed. So did I.</b> She sent the notes.</p>
      </div>
      <div ref="page" class="xnotes-page">
        <div class="pg-holes" aria-hidden="true"><i v-for="n in 7" :key="n" /></div>
        <div class="pg-body">
          <p class="pg-date hw-her">Thursday · Lecture 7</p>
          <svg class="pg-scribble" viewBox="0 0 420 210" aria-hidden="true" preserveAspectRatio="none">
            <path v-for="(d, i) in lines" :key="i" class="sc" :d="d" />
            <path class="sc box" d="M300 128 L402 124 L404 168 L298 171 Z" />
            <path class="sc arrow" d="M250 150 C 270 140 282 142 296 146 M288 139 L297 146 L287 152" />
          </svg>
          <p class="pg-word w1 hw-her">see slide 14</p>
          <p class="pg-word w2 hw-her">important!!</p>
          <p class="pg-word w3 hw-her">???</p>
          <div class="pg-margin">
            <p ref="his" class="hw-him pg-his">did you even understand what he said?</p>
            <p ref="her" class="hw-her pg-her">honestly? no. I just wrote everything down</p>
            <p ref="him2" class="hw-him pg-him2">ok. we're in this together then</p>
          </div>
        </div>
        <div ref="pol" class="xnotes-pol"><XFrame :m="media.notes" kind="polaroid" /></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const page = ref<HTMLElement>()
const his = ref<HTMLElement>()
const her = ref<HTMLElement>()
const him2 = ref<HTMLElement>()
const pol = ref<HTMLElement>()
// handwriting-ish scribbles standing in for lecture notes
const lines = [
  'M8 20 C 40 14, 70 26, 104 18 S 170 24, 210 17 S 280 22, 330 18',
  'M8 52 C 30 46, 60 58, 96 50 S 150 56, 188 49 S 240 55, 262 50',
  'M24 84 C 50 78, 84 90, 120 82 S 186 88, 230 81 S 300 86, 360 82',
  'M24 116 C 46 110, 76 122, 110 114 S 160 120, 200 113',
  'M8 150 C 34 144, 64 156, 98 148 S 160 154, 236 148',
  'M8 186 C 40 180, 70 192, 112 184 S 180 190, 226 183 S 300 188, 400 184'
]
const write = (el: Element) => ({ clipPath: 'inset(-30% 0% -30% 0)', duration: 1, ease: 'none' })

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  q('.sc').forEach((p: any) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }) })
  gsap.set([his.value!, her.value!, him2.value!, ...q('.pg-word'), q('.pg-date')[0]], { clipPath: 'inset(-30% 100% -30% 0)' })
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: root.value!, start: 'top top', end: desktop ? '+=240%' : '+=160%', pin: true, anticipatePin: 1, scrub: 0.8 }
  })
  tl.from(q('.c-h, .c-l, .tagline'), { opacity: 0, y: 30, stagger: 0.25, duration: 0.8, ease: 'power2.out' }, 0)
    .from(page.value!, { rotate: desktop ? -8 : -4, y: 80, opacity: 0, duration: 1, ease: 'power2.out' }, 0)
    .to(q('.pg-date')[0], write(q('.pg-date')[0]), 0.6)
  q('.sc:not(.box):not(.arrow)').forEach((p: any, i: number) => tl.to(p, { strokeDashoffset: 0, duration: 0.55 }, 1 + i * 0.4))
  tl.to(q('.w1')[0], write(q('.w1')[0]), 1.7)
    .to(q('.sc.arrow')[0], { strokeDashoffset: 0, duration: 0.4 }, 2.8)
    .to(q('.sc.box')[0], { strokeDashoffset: 0, duration: 0.5 }, 3.1)
    .to(q('.w2')[0], write(q('.w2')[0]), 3.3)
    .to(q('.w3')[0], { ...write(q('.w3')[0]), duration: 0.4 }, 3.6)
    // the margin
    .to(his.value!, { ...write(his.value!), duration: 1.4 }, 4.2)
    .to(her.value!, { ...write(her.value!), duration: 1.4 }, 5.8)
    .to(him2.value!, { ...write(him2.value!), duration: 1.2 }, 7.3)
    .from(pol.value!, { y: -260, x: 80, rotate: 28, opacity: 0, duration: 1.2, ease: 'power3.out' }, 8.2)
    .to({}, { duration: 1 })
})
</script>
