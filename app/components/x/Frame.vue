<template>
  <figure class="fr" :class="`fr-${kind}`" :style="{ '--ratio': m.ratio }">
    <div class="fr-media">
      <video v-if="m.type === 'video'" ref="vid" :src="m.src" :poster="m.poster" :style="{ objectPosition: m.pos }" muted loop playsinline preload="metadata" :aria-label="m.alt" />
      <img v-else :src="m.src" :style="{ objectPosition: m.pos }" :alt="m.alt" loading="lazy" draggable="false" />
    </div>
    <figcaption v-if="m.caption && caption">{{ m.caption }}</figcaption>
    <i v-if="kind === 'polaroid' || kind === 'stamp'" class="fr-tape" aria-hidden="true" />
  </figure>
</template>

<script setup lang="ts">
import type { Media } from '~~/shared/media'
const props = withDefaults(defineProps<{ m: Media; kind?: 'polaroid' | 'phone' | 'arch' | 'screen' | 'film' | 'oval' | 'stamp' | 'plain'; caption?: boolean }>(), { kind: 'plain', caption: true })
const vid = ref<HTMLVideoElement>()
let io: IntersectionObserver | undefined
onMounted(() => {
  if (props.m.type !== 'video' || !vid.value) return
  io = new IntersectionObserver(([e]) => (e.isIntersecting ? vid.value?.play().catch(() => {}) : vid.value?.pause()), { threshold: 0.2 })
  io.observe(vid.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>
