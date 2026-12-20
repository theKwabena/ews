<template>
  <section id="moments" ref="root" class="xch xmom" data-mood="blush">
    <div class="stage xmom-stage">
      <header class="xmom-head">
        <p class="mono tagline"><span>Moments</span><i /></p>
        <h2>Prints from <em>the drawer.</em></h2>
      </header>
      <div ref="track" class="xmom-track">
        <div v-for="(m, i) in media.moments" :key="i" class="xmom-item" :class="`k${i % 4}`">
          <XFrame :m="m" :kind="kinds[i % kinds.length]" />
        </div>
        <div class="xmom-end"><p class="hw-him">more soon.</p></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import { media } from '~~/shared/media'

const root = ref<HTMLElement>()
const track = ref<HTMLElement>()
const kinds = ['polaroid', 'plain', 'stamp', 'arch', 'polaroid', 'film', 'oval'] as const

useScene(root, ({ reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const dist = () => Math.max(0, track.value!.scrollWidth - innerWidth + innerWidth * 0.08)
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: 'top top', end: () => `+=${dist() + innerHeight * 0.5}`, pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true } })
  tl.from(q('.xmom-head > *'), { opacity: 0, y: 20, stagger: 0.1, duration: 0.1 }, 0)
    .to(track.value!, { x: () => -dist(), duration: 1 }, 0.05)
  q('.xmom-item').forEach((el: Element, i: number) => tl.fromTo(el, { y: i % 2 ? 60 : -40, rotate: i % 2 ? 4 : -3 }, { y: i % 2 ? -30 : 30, rotate: i % 2 ? -2 : 3, duration: 1 }, 0.05))
  st = tl.scrollTrigger
})

/*
 * The gallery moves sideways, so let people move it sideways: trackpad swipes / shift+wheel,
 * a horizontal finger swipe, or dragging with the mouse. All of it is turned into the page's
 * own scroll, so the story, autoplay and the sky stay in step.
 */
let st: ScrollTrigger | undefined
const live = () => !!st?.isActive
const push = (dx: number) => window.scrollBy(0, dx * 1.15)
function onWheel(e: WheelEvent) {
  if (!live()) return
  const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0)
  if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return
  e.preventDefault()
  push(dx)
}
let tx = 0, ty = 0, axis: '' | 'x' | 'y' = ''
function onTouchStart(e: TouchEvent) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; axis = '' }
function onTouchMove(e: TouchEvent) {
  if (!live()) return
  const x = e.touches[0].clientX, y = e.touches[0].clientY
  if (!axis) {
    if (Math.hypot(x - tx, y - ty) < 6) return
    axis = Math.abs(x - tx) > Math.abs(y - ty) ? 'x' : 'y'
  }
  if (axis !== 'x') return
  e.preventDefault()
  push(tx - x)
  tx = x; ty = y
}
let mx = 0, mdrag = false
function onMouseDown(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0 || !live()) return
  mdrag = true; mx = e.clientX
  root.value!.classList.add('grabbing')
}
function onMouseMove(e: PointerEvent) { if (mdrag) { push(mx - e.clientX); mx = e.clientX } }
function onMouseUp() { mdrag = false; root.value?.classList.remove('grabbing') }
onMounted(() => {
  const r = root.value!
  r.addEventListener('wheel', onWheel, { passive: false })
  r.addEventListener('touchstart', onTouchStart, { passive: true })
  r.addEventListener('touchmove', onTouchMove, { passive: false })
  r.addEventListener('pointerdown', onMouseDown)
  addEventListener('pointermove', onMouseMove)
  addEventListener('pointerup', onMouseUp)
})
onBeforeUnmount(() => {
  removeEventListener('pointermove', onMouseMove)
  removeEventListener('pointerup', onMouseUp)
})
</script>
