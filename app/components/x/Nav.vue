<template>
  <header class="xnav" :class="{ on: entered }">
    <a href="#top" class="xnav-mark" aria-label="Back to the top" @click.prevent="go('#top')">
      <span class="xnav-names">{{ wedding.couple[0] }} <i>&amp;</i> {{ wedding.couple[1] }}</span>
      <span class="xnav-date mono">{{ date }}</span>
    </a>
    <span class="xnav-bar" aria-hidden="true"><b ref="bar" /></span>
    <button v-if="sound.unlocked" type="button" class="xnav-snd" :class="{ off: !sound.on }" :aria-pressed="sound.on" :aria-label="sound.on ? 'Mute music' : 'Play music'" @click="toggleSound">
      <span class="eq" aria-hidden="true"><i /><i /><i /></span><span class="mono">{{ sound.on ? 'Sound' : 'Muted' }}</span>
    </button>
    <a href="#rsvp" class="xnav-rsvp mono" @click.prevent="go('#rsvp')">RSVP</a>
  </header>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
const date = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' }).format(new Date(wedding.date)).replace(/\//g, ' · ')
const entered = useEntered()
const bar = ref<HTMLElement>()
const go = (sel: string) => {
  if (site.smoother) site.smoother.scrollTo(sel, true, 'top top')
  else document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' })
}
let st: any
onMounted(() => {
  st = gsap.to(bar.value!, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
})
onBeforeUnmount(() => st?.scrollTrigger?.kill())
</script>
