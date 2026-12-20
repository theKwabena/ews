<template>
  <section id="moments" ref="root" class="xch xmom" data-mood="blush">
    <div class="stage xmom-stage">
      <header class="xmom-head">
        <p class="mono tagline"><span>Moments</span><i /></p>
        <h2>Prints from <em>the drawer.</em></h2>
      </header>
      <div ref="track" class="xmom-track">
        <div v-for="(m, i) in media.moments" :key="i" class="xmom-item" :class="`k${i % 4}`">
          <XFrame :m="m" :kind="kinds[i % kinds.length]" />
        </div>
        <div class="xmom-end"><p class="hw-him">more soon.</p></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const track = ref<HTMLElement>()
const kinds = ['polaroid', 'plain', 'stamp', 'arch', 'polaroid', 'film', 'oval'] as const

useScene(root, ({ reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const dist = () => Math.max(0, track.value!.scrollWidth - innerWidth + innerWidth * 0.08)
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: () => `+=${dist() + innerHeight * 0.5}`, pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true } })
  tl.from(q('.xmom-head > *'), { opacity: 0, y: 20, stagger: 0.1, duration: 0.1 }, 0)
    .to(track.value!, { x: () => -dist(), duration: 1 }, 0.05)
  q('.xmom-item').forEach((el: Element, i: number) => tl.fromTo(el, { y: i % 2 ? 60 : -40, rotate: i % 2 ? 4 : -3 }, { y: i % 2 ? -30 : 30, rotate: i % 2 ? -2 : 3, duration: 1 }, 0.05))
})
</script>
