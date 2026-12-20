<template>
  <div ref="el" class="guide" :class="{ on: mode !== 'hidden', playing: mode === 'play', manual: mode === 'manual' }" role="region" aria-label="Story playback">
    <template v-if="mode === 'play'">
      <span class="guide-ico" aria-hidden="true"><i /></span>
      <span class="guide-t">Playing the story<small>{{ touch ? 'Swipe' : 'Scroll' }} anytime to take over</small></span>
      <span class="guide-ctl" role="group" aria-label="Playback speed">
        <button type="button" aria-label="Slower" :disabled="si === 0" @click="setSpeed(-1)">−</button>
        <b aria-live="polite">{{ SPEEDS[si] }}×</b>
        <button type="button" aria-label="Faster" :disabled="si === SPEEDS.length - 1" @click="setSpeed(1)">+</button>
        <button type="button" class="pause" aria-label="Pause and take over" @click="takeOver">❚❚</button>
      </span>
    </template>
    <button v-else-if="mode === 'manual'" type="button" class="guide-play" @click="play">
      <span class="guide-pi" aria-hidden="true">▶</span>
      <span class="guide-t">Play the story<small>You're scrolling yourself</small></span>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * The story plays itself by default, gently, until the register.
 * Any scroll, swipe, key or tap elsewhere hands control to the guest;
 * the ▶ button gives it back. While playing there's speed control and a pause.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const entered = useEntered()
const mode = ref<'hidden' | 'play' | 'manual'>('hidden')
const touch = ref(false)
const el = ref<HTMLElement>()
const SPEEDS = [0.5, 0.75, 1, 1.5, 2]
const si = ref(2)

let raf = 0, pos = 0, last = 0, wanted: 'play' | 'manual' = 'play'
const scrollSet = (y: number) => {
  window.scrollTo(0, y)
  // pin in this same frame instead of waiting for the scroll event, so sections lock without a bump
  ScrollTrigger.update()
}
const stopAt = () => {
  const r = document.querySelector<HTMLElement>('#rsvp')
  if (!r) return Infinity
  let y = 0, n: HTMLElement | null = r
  while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
  return y - innerHeight * 0.1
}
const fromGuide = (e: Event) => !!el.value && e.target instanceof Node && el.value.contains(e.target)
const busy = () => {
  const a = document.activeElement
  return !!a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)
}
function takeOver() { wanted = 'manual' }
function play() {
  wanted = 'play'
  pos = scrollY
  // starting again from the register? go back to the top of the story
  if (pos >= stopAt() - 2) pos = 0
}
const userActed = (e: Event) => {
  if (fromGuide(e)) return
  if (wanted === 'play') wanted = 'manual'
}
function setSpeed(d: number) {
  si.value = Math.max(0, Math.min(SPEEDS.length - 1, si.value + d))
  try { localStorage.setItem('es-speed', String(si.value)) } catch {}
}

const tick = (now: number) => {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(0.05, (now - (last || now)) / 1000)
  last = now
  const end = stopAt()
  if (wanted === 'play') {
    if (pos >= end - 1) { wanted = 'manual'; mode.value = 'hidden'; return }
    if (busy()) { wanted = 'manual'; return }
    mode.value = 'play'
    const base = innerHeight * (innerWidth < 821 ? 0.2 : 0.15)
    pos = Math.min(end, pos + base * SPEEDS[si.value] * dt)
    scrollSet(pos)
    return
  }
  // in the guest's hands: offer the play button until they reach the register
  mode.value = scrollY < end - 2 ? 'manual' : 'hidden'
}

const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
onMounted(() => {
  touch.value = matchMedia('(pointer: coarse)').matches
  try { const v = localStorage.getItem('es-speed'); if (v !== null && +v >= 0 && +v < SPEEDS.length) si.value = +v } catch {}
  const start = () => {
    wanted = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'manual' : 'play'
    pos = scrollY
    raf = requestAnimationFrame(tick)
    evs.forEach((e) => addEventListener(e, userActed, { passive: true }))
  }
  if (entered.value) start()
  else { const stop = watch(entered, (v) => { if (v) { stop(); setTimeout(start, 2600) } }) }
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  evs.forEach((e) => removeEventListener(e, userActed))
})
</script>
