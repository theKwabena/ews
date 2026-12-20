<template>
  <section id="top" ref="root" class="hero" data-scene="hero">
    <div class="wrap">
      <p class="mono kicker hh">An invitation · {{ shortDate }}</p>
      <h1 class="names" :aria-label="`${wedding.couple[0]} and ${wedding.couple[1]}`">
        <span class="line"><span>{{ wedding.couple[0] }}</span></span>
        <span class="line amp"><span><i>&amp;</i>{{ wedding.couple[1] }}</span></span>
      </h1>
      <p class="tag hh">We took the long way round.</p>
      <a class="btn watch hh" href="/experience"><span class="play" aria-hidden="true" />Watch our story <small>3 min · headphones</small></a>
      <dl class="facts hh">
        <div><dt>When</dt><dd>{{ dateLabel }}</dd></div>
        <div><dt>Where</dt><dd>{{ wedding.venue.town }}, Upper East</dd></div>
        <div>
          <dt>Until then</dt>
          <dd class="count" aria-live="off">{{ units[0].v }}<small>d</small>{{ units[1].v }}<small>h</small>{{ units[2].v }}<small>m</small>{{ units[3].v }}<small>s</small></dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const entered = useEntered()
const root = ref<HTMLElement>()
const target = new Date(wedding.date).getTime()
const now = ref(0) // 0 until mounted, so the server HTML and first client render match
const dateLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(target)
const shortDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(target).replace(/\//g, '.')
const units = computed(() => {
  if (!now.value) return [{ v: '–' }, { v: '––' }, { v: '––' }, { v: '––' }]
  let s = Math.max(0, Math.floor((target - now.value) / 1000))
  const d = Math.floor(s / 86400); s %= 86400
  const h = Math.floor(s / 3600); s %= 3600
  const m = Math.floor(s / 60)
  return [{ v: d }, { v: String(h).padStart(2, '0') }, { v: String(m).padStart(2, '0') }, { v: String(s % 60).padStart(2, '0') }]
})

let timer: any
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
  const inner = root.value!.querySelectorAll('.names .line > span')
  const hh = root.value!.querySelectorAll('.hh')
  gsap.set(inner, { yPercent: 115, rotate: 3 })
  gsap.set(hh, { opacity: 0, y: 16 })
  watch(entered, (v) => {
    if (!v) return
    gsap.timeline({ delay: 0.55 })
      .to(inner, { yPercent: 0, rotate: 0, duration: 1.5, ease: 'expo.out', stagger: 0.14 })
      .to(hh, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.5)
  }, { immediate: true })
})
onBeforeUnmount(() => clearInterval(timer))
</script>
