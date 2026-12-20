<template>
  <section ref="root" class="xpro" data-mood="dawn">
    <p class="xpro-line">
      <span v-for="(w, i) in words" :key="i" class="w" :class="{ hi: w.hi }">{{ w.t }} </span>
    </p>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
const root = ref<HTMLElement>()
const words = 'It started with a text about|lecture notes.|It did not end there.'.split('|').flatMap((part, k) => part.split(' ').map((t) => ({ t, hi: k === 1 })))
useScene(root, ({ reduce }) => {
  if (reduce) return
  gsap.fromTo(root.value!.querySelectorAll('.w'), { opacity: 0.12, filter: 'blur(6px)' }, {
    opacity: 1, filter: 'blur(0px)', stagger: 0.12, ease: 'none',
    scrollTrigger: { trigger: root.value!, start: 'top 70%', end: 'bottom 55%', scrub: 0.6 }
  })
})
</script>
