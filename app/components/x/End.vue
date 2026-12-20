<template>
  <footer id="end" ref="root" class="xend" data-mood="dusk">
    <div class="xend-book" aria-hidden="true">
      <div class="xend-page"><p class="hw-him">see you there.</p><p class="hw-her">don't be late 💜</p></div>
      <div ref="cover" class="xend-cover">
        <div class="bk-label"><span>{{ wedding.couple[0] }} &amp; {{ wedding.couple[1] }}</span><b>{{ shortDate }}</b><small>{{ wedding.venue.town }}</small></div>
      </div>
    </div>
    <p class="xend-title">End of notes.</p>
    <p class="mono">{{ wedding.hashtag }} · {{ wedding.venue.town }} · {{ shortDate }}</p>
    <div class="acts">
      <a class="btn solid" :href="share" target="_blank" rel="noopener">Share on WhatsApp</a>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
const root = ref<HTMLElement>()
const cover = ref<HTMLElement>()
const shortDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' }).format(new Date(wedding.date)).replace(/\//g, '.')
const full = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.date))
const siteUrl = useSiteConfig().url
const share = computed(() => `https://wa.me/?text=${encodeURIComponent(`${wedding.couple[0]} & ${wedding.couple[1]} are getting married on ${full} at ${wedding.venue.name}, ${wedding.venue.town}. Details and RSVP: ${siteUrl}`)}`)

useScene(root, ({ reduce }) => {
  if (reduce) return
  gsap.timeline({ scrollTrigger: { trigger: root.value!, start: 'top 85%', end: 'center 60%', scrub: 1 } })
    .fromTo(cover.value!, { rotateY: -160 }, { rotateY: 0, ease: 'power2.inOut' })
    .from(root.value!.querySelectorAll('.xend-title, .mono, .acts'), { opacity: 0, y: 20, stagger: 0.1 }, 0.6)
})
</script>
