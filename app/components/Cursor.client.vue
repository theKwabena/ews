<template>
  <div ref="dot" class="cursor" aria-hidden="true" />
</template>

<script setup lang="ts">
import { gsap } from 'gsap'

const dot = ref<HTMLElement>()

onMounted(() => {
  if (!matchMedia('(pointer: fine)').matches) return
  document.body.classList.add('has-cursor')
  const x = gsap.quickTo(dot.value!, 'x', { duration: 0.18, ease: 'power3' })
  const y = gsap.quickTo(dot.value!, 'y', { duration: 0.18, ease: 'power3' })
  const move = (e: PointerEvent) => { dot.value!.style.opacity = '1'; x(e.clientX); y(e.clientY) }
  const over = (e: Event) => {
    const hot = (e.target as HTMLElement).closest?.('a, button, input, textarea, summary, label, .print, .chip, .flip')
    dot.value!.classList.toggle('big', !!hot)
  }
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerover', over, { passive: true })
  onBeforeUnmount(() => {
    removeEventListener('pointermove', move)
    removeEventListener('pointerover', over)
    document.body.classList.remove('has-cursor')
  })
})
</script>
