<template>
  <div
    v-show="mode !== 'hidden'"
    ref="el"
    class="dock"
    :class="{ awake, dragging, playing: mode === 'play' }"
    :style="dockStyle"
    role="region"
    aria-label="Story playback and sound"
    @pointerdown="onDown"
    @pointerenter="wake"
    @focusin="wake"
  >
    <span class="dock-grip" aria-hidden="true" title="Drag to move"><i /><i /><i /><i /><i /><i /></span>

    <template v-if="mode === 'play'">
      <button type="button" class="dock-main" aria-label="Pause and take over" @click="takeOver"><span class="dock-ic">❚❚</span></button>
      <span class="dock-t">Playing<small>{{ touch ? 'Swipe' : 'Scroll' }} to take over</small></span>
      <span class="dock-spd" role="group" aria-label="Playback speed">
        <button type="button" aria-label="Slower" :disabled="si === 0" @click="setSpeed(-1)">−</button>
        <b aria-live="polite">{{ SPEEDS[si] }}×</b>
        <button type="button" aria-label="Faster" :disabled="si === SPEEDS.length - 1" @click="setSpeed(1)">+</button>
      </span>
    </template>
    <template v-else>
      <button type="button" class="dock-main" :aria-label="atEnd ? 'Play the story from the start' : 'Play the story'" @click="play"><span class="dock-ic play">▶</span></button>
      <span class="dock-t">{{ atEnd ? 'Replay the story' : 'Play the story' }}<small>You're reading at your pace</small></span>
    </template>

    <button v-if="sound.ready" type="button" class="dock-snd" :class="{ off: !sound.on }" :aria-pressed="sound.on" :aria-label="sound.on ? 'Turn sound off' : 'Turn sound on'" @click="onSound">
      <span class="eq" aria-hidden="true"><i /><i /><i /></span>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * The playback dock. The story plays itself by default at a reading pace; any scroll, swipe,
 * key or tap elsewhere hands control to the guest, and ▶ gives it back. Speed, pause and sound
 * live here. It rests faint so it never hides the words, wakes on hover/touch, and can be dragged
 * anywhere (the spot is remembered).
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const entered = useEntered()
const mode = ref<'hidden' | 'play' | 'manual'>('hidden')
const atEnd = ref(false)
const touch = ref(false)
const el = ref<HTMLElement>()
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2]
const si = ref(1) // 0.75×: a reading pace
const awake = ref(false)
const dragging = ref(false)
const offset = reactive({ x: 0, y: 0 }) // px from the default bottom-right / bottom-centre spot
const dockStyle = computed(() => ({ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }))

let raf = 0, pos = 0, last = 0, wanted: 'play' | 'manual' = 'play', sleepT: ReturnType<typeof setTimeout> | undefined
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
const fromDock = (e: Event) => !!el.value && e.target instanceof Node && el.value.contains(e.target)
const busy = () => {
  const a = document.activeElement
  return !!a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)
}
function wake() {
  awake.value = true
  clearTimeout(sleepT)
  sleepT = setTimeout(() => { if (!dragging.value) awake.value = false }, 3200)
}
function takeOver() { wanted = 'manual'; wake() }
function play() {
  wanted = 'play'
  pos = scrollY
  if (pos >= stopAt() - 2) pos = 0 // replay from the top
  wake()
}
function onSound() {
  if (!sound.unlocked) unlockSound()
  else toggleSound()
  wake()
}
const userActed = (e: Event) => {
  if (fromDock(e)) return
  if (wanted === 'play') wanted = 'manual'
}
function setSpeed(d: number) {
  si.value = Math.max(0, Math.min(SPEEDS.length - 1, si.value + d))
  try { localStorage.setItem('es-speed2', String(si.value)) } catch {}
  wake()
}

/* ── dragging: anywhere on the dock except its buttons ── */
let sx = 0, sy = 0, ox = 0, oy = 0, moved = false
function clampOffset() {
  if (!el.value) return
  const r = el.value.getBoundingClientRect()
  if (!r.width) return // hidden: nothing to measure yet
  const m = 8
  if (r.left < m) offset.x += m - r.left
  if (r.right > innerWidth - m) offset.x -= r.right - (innerWidth - m)
  if (r.top < m) offset.y += m - r.top
  if (r.bottom > innerHeight - m) offset.y -= r.bottom - (innerHeight - m)
}
function onDown(e: PointerEvent) {
  wake()
  if ((e.target as HTMLElement).closest('button')) return
  e.preventDefault()
  dragging.value = true
  moved = false
  sx = e.clientX; sy = e.clientY; ox = offset.x; oy = offset.y
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp, { once: true })
  addEventListener('pointercancel', onUp, { once: true })
}
function onMove(e: PointerEvent) {
  const dx = e.clientX - sx, dy = e.clientY - sy
  if (!moved && Math.hypot(dx, dy) < 4) return
  moved = true
  offset.x = ox + dx
  offset.y = oy + dy
}
function onUp() {
  removeEventListener('pointermove', onMove)
  dragging.value = false
  nextTick(() => {
    clampOffset()
    try { localStorage.setItem('es-dock', JSON.stringify(offset)) } catch {}
  })
  wake()
}

const tick = (now: number) => {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(0.05, (now - (last || now)) / 1000)
  last = now
  const end = stopAt()
  atEnd.value = scrollY >= end - 2
  if (wanted === 'play') {
    if (pos >= end - 1) { wanted = 'manual'; return }
    if (busy()) { wanted = 'manual'; return }
    mode.value = 'play'
    const base = innerHeight * (innerWidth < 821 ? 0.2 : 0.15)
    pos = Math.min(end, pos + base * SPEEDS[si.value] * dt)
    scrollSet(pos)
    return
  }
  mode.value = 'manual'
}

const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
const onResize = () => clampOffset()
// once it's on screen, make sure a remembered spot still fits this screen
watch(mode, (m, old) => { if (old === 'hidden' && m !== 'hidden') nextTick(clampOffset) })
onMounted(() => {
  touch.value = matchMedia('(pointer: coarse)').matches
  try {
    const v = localStorage.getItem('es-speed2'); if (v !== null && +v >= 0 && +v < SPEEDS.length) si.value = +v
    const o = JSON.parse(localStorage.getItem('es-dock') || 'null'); if (o) Object.assign(offset, o)
  } catch {}
  addEventListener('resize', onResize)
  const start = () => {
    wanted = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'manual' : 'play'
    pos = scrollY
    raf = requestAnimationFrame(tick)
    evs.forEach((e) => addEventListener(e, userActed, { passive: true }))
    wake()
  }
  if (entered.value) start()
  else { const stop = watch(entered, (v) => { if (v) { stop(); setTimeout(start, 5600) /* after the opening names are written */ } }) }
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(sleepT)
  removeEventListener('resize', onResize)
  removeEventListener('pointermove', onMove)
  evs.forEach((e) => removeEventListener(e, userActed))
})
</script>
