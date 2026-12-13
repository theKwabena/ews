<template>
  <div v-if="!done" class="loader" aria-hidden="true">
    <div ref="top" class="pane t" />
    <div ref="bot" class="pane b" />
    <div ref="mid" class="mid">
      <div class="nm">{{ wedding.couple[0] }}<i>&amp;</i>{{ wedding.couple[1] }}</div>
      <svg viewBox="0 0 300 20"><path ref="line" d="M0 10 C 40 -6, 70 26, 110 10 S 190 -6, 230 10 S 280 22, 300 10" /></svg>
      <span class="mono">Threading the loom</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const entered = useEntered()
const top = ref<HTMLElement>()
const bot = ref<HTMLElement>()
const mid = ref<HTMLElement>()
const line = ref<SVGPathElement>()
const done = ref(false)

onMounted(() => {
  document.documentElement.style.overflow = 'hidden'
  const len = line.value!.getTotalLength()
  gsap.set(line.value!, { strokeDasharray: len, strokeDashoffset: len })
  const draw = gsap.to(line.value!, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' })
  const fonts = (document as any).fonts?.ready ?? Promise.resolve()
  Promise.all([fonts, draw.then()]).then(() => {
    const tl = gsap.timeline({ onComplete: () => (done.value = true) })
    tl.add(() => {
      entered.value = true
      document.documentElement.style.overflow = ''
    }, 0.25)
      .to(mid.value!, { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' }, 0)
      .to(top.value!, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, 0.25)
      .to(bot.value!, { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, 0.25)
  })
})
</script>
