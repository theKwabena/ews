<template>
  <section id="top" ref="root" class="xh" data-mood="dawn">
    <div class="xh-stage">
      <p class="mono xh-kick hh">An invitation · {{ shortDate }}</p>
      <div ref="frame" class="xh-frame"><XFrame :m="media.hero" kind="arch" :caption="false" /></div>
      <h1 class="xh-names" :aria-label="`${wedding.couple[0]} and ${wedding.couple[1]}`">
        <span ref="n1" class="xh-n n1"><span v-for="(c, i) in wedding.couple[0]" :key="i" class="ch">{{ c }}</span></span>
        <span ref="amp" class="xh-amp">&amp;</span>
        <span ref="n2" class="xh-n n2"><span v-for="(c, i) in wedding.couple[1]" :key="i" class="ch">{{ c }}</span></span>
      </h1>
      <p class="xh-tag hh">are getting married. <em>We took the long way round.</em></p>
      <dl class="xh-facts hh">
        <div><dt class="mono">When</dt><dd>{{ dateLabel }}</dd></div>
        <div><dt class="mono">Where</dt><dd>{{ wedding.venue.town }}, Upper East</dd></div>
        <div><dt class="mono">Until then</dt><dd class="count" aria-live="off">{{ units[0] }}<small>d</small> {{ units[1] }}<small>h</small> {{ units[2] }}<small>m</small> {{ units[3] }}<small>s</small></dd></div>
      </dl>
      <div class="xh-cue mono hh" aria-hidden="true"><span>Scroll slowly</span><i /></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const frame = ref<HTMLElement>()
const n1 = ref<HTMLElement>()
const n2 = ref<HTMLElement>()
const amp = ref<HTMLElement>()
const target = new Date(wedding.date).getTime()
const now = ref(0)
const dateLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(target)
const shortDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(target).replace(/\//g, '.')
const units = computed(() => {
  if (!now.value) return ['–', '––', '––', '––']
  let s = Math.max(0, Math.floor((target - now.value) / 1000))
  const d = Math.floor(s / 86400); s %= 86400
  const h = Math.floor(s / 3600); s %= 3600
  const m = Math.floor(s / 60)
  return [String(d), String(h).padStart(2, '0'), String(m).padStart(2, '0'), String(s % 60).padStart(2, '0')]
})
let timer: any
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  // arrival: letters rise as the opening falls away
  gsap.timeline()
    .from(frame.value!, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0 0)', duration: 1.6, ease: 'expo.out' }, 0)
    .from(q('.fr-media img, .fr-media video'), { scale: 1.35, duration: 2.2, ease: 'expo.out' }, 0)
    .from(q('.ch'), { yPercent: 110, opacity: 0, rotate: 8, duration: 1.3, ease: 'expo.out', stagger: 0.05 }, 0.2)
    .from(amp.value!, { scale: 0, rotate: -40, duration: 1.2, ease: 'back.out(2)' }, 0.7)
    .from(q('.hh'), { opacity: 0, y: 18, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.8)
  // leaving: the names drift to either side of the frame, as if pulled apart
  gsap.timeline({ scrollTrigger: { trigger: root.value!, start: 'top top', end: 'bottom top', scrub: 0.8 } })
    .to(n1.value!, { xPercent: desktop ? -40 : -18, y: -40, ease: 'none' }, 0)
    .to(n2.value!, { xPercent: desktop ? 40 : 18, y: -40, ease: 'none' }, 0)
    .to(amp.value!, { scale: 1.6, opacity: 0, ease: 'none' }, 0)
    .to(frame.value!, { scale: 1.12, y: 60, ease: 'none' }, 0)
    .to(q('.hh'), { opacity: 0, y: -30, ease: 'none' }, 0)
})
</script>
