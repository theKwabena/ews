<template>
  <div>
    <ClientOnly><XSky /></ClientOnly>
    <div class="grain" aria-hidden="true" />
    <XIntro />
    <XNav />
    <XGuide />
    <div id="smooth-wrapper">
      <div id="smooth-content">
        <main>
          <XHero />
          <XPrologue />
          <XNotes />
          <XFalling />
          <XApart />
          <XSameTown />
          <XPulled />
          <XForever />
          <XInvite />
          <XRoad />
          <XMoments />
          <Rsvp />
        </main>
        <XEnd />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ScrollTrigger } from 'gsap/ScrollTrigger'

onMounted(() => {
  if (import.meta.dev) (window as any).__ST = ScrollTrigger
  // song two comes in on "Forever, starting now"; scrolling back above it brings song one back
  const entered = useEntered()
  const stop = watch(entered, (v) => {
    if (!v) return
    stop()
    nextTick(() => {
      const st = ScrollTrigger.create({ trigger: '.xfor', start: 'top 55%', onEnter: () => selectSong(1), onLeaveBack: () => selectSong(0) })
      selectSong(st.scroll() >= st.start ? 1 : 0)
    })
  })
})
</script>
