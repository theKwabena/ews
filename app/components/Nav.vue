<template>
  <header>
    <nav class="nav" :class="{ solid }">
      <a href="#top" class="mono-logo" aria-label="Back to top" @click.prevent="go('top')"><svg class="logo-heart" viewBox="0 0 64 64" aria-hidden="true">
          <defs><linearGradient id="nav-hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f58fb5" /><stop offset=".6" stop-color="#d9559a" /><stop offset="1" stop-color="#8a45c4" /></linearGradient></defs>
          <path d="M32 55C11 40 8 25 15 17c6-6 14-4 17 3 3-7 11-9 17-3 7 8 4 23-17 38z" fill="url(#nav-hg)" stroke="#2b1745" stroke-width="3.8" stroke-linejoin="round" />
        </svg></a>
      <ul>
        <li v-for="l in links" :key="l.id"><a class="l" :class="{ on: active === l.id }" :href="'#' + l.id" @click.prevent="go(l.id)">{{ l.label }}</a></li>
        <li><a class="btn solid" href="#rsvp" @click.prevent="go('rsvp')">RSVP</a></li>
      </ul>
      <div ref="bar" class="progress" />
    </nav>
    <div class="counter" aria-hidden="true"><span>{{ String(index + 1).padStart(2, '0') }}/{{ chapters.length }}</span><i /><span>{{ chapters[index].label }}</span></div>
  </header>
</template>

<script setup lang="ts">
import { wedding } from '~~/shared/wedding'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const links = [
  { id: 'story', label: 'Our story' },
  { id: 'details', label: 'The day' },
  { id: 'journey', label: 'The road' },
  { id: 'gallery', label: 'Photographs' }
]
const chapters = [
  { id: 'top', label: 'Hello' },
  { id: 'met', label: '2021' },
  { id: 'apart', label: '2022' },
  { id: 'twist', label: 'The slot' },
  { id: 'together', label: 'Again' },
  { id: 'forever', label: String(new Date(wedding.date).getUTCFullYear()) },
  { id: 'details', label: 'The day' },
  { id: 'journey', label: 'The road' },
  { id: 'gallery', label: 'Photographs' },
  { id: 'rsvp', label: 'RSVP' }
]
const solid = ref(false)
const bar = ref<HTMLElement>()
const active = ref('top')
const index = ref(0)
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

onMounted(() => {
  const onScroll = () => {
    solid.value = scrollY > 60
    const max = document.documentElement.scrollHeight - innerHeight
    if (bar.value) bar.value.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
  }
  addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => removeEventListener('scroll', onScroll))
  setTimeout(() => {
    chapters.forEach((c, i) => {
      const el = document.getElementById(c.id)
      if (!el) return
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (s) => {
          if (!s.isActive) return
          index.value = i
          active.value = ['met', 'apart', 'twist', 'together', 'forever'].includes(c.id) ? 'story' : c.id
        }
      })
    })
  }, 700)
})
</script>
