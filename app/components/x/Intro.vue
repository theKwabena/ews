<template>
  <div v-if="!done" ref="root" class="intro" :class="{ waiting }" @pointerdown="open">
    <div ref="stage" class="in-stage" aria-hidden="true">
      <div ref="book" class="book">
        <div class="bk-page">
          <p ref="pDate" class="bk-kicker">An invitation</p>
          <div ref="pNames" class="bk-names"><span>{{ wedding.couple[0] }}</span><i>&amp;</i><span>{{ wedding.couple[1] }}</span></div>
          <p ref="pWhen" class="bk-when">{{ when }} · {{ wedding.venue.town }}</p>
        </div>
        <div ref="cover" class="bk-cover">
          <div class="bk-front">
            <div class="bk-label">
              <span>Lecture notes</span>
              <b>Year three</b>
              <small>{{ wedding.yearMet }}</small>
            </div>
          </div>
          <div class="bk-back">
            <p ref="hisLine" class="hw-him">did you even understand what he said?</p>
            <p ref="herLine" class="hw-her">honestly? no</p>
          </div>
        </div>
      </div>
    </div>
    <button ref="tap" type="button" class="in-tap" :tabindex="waiting ? 0 : -1" @click="open" @keydown.enter.prevent="open" @keydown.space.prevent="open">
      <span class="in-ring" aria-hidden="true"><i /><i /></span>
      <span class="in-tap-t">Tap to open</span>
      <span v-if="sound.ready" class="in-tap-s mono">Sound on · best with headphones</span>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * The opening. A notebook from 2021 rises and waits for one guided tap (which also lets the
 * music start). Then it opens by itself: a note in the margin, our names, and it falls away.
 */
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const entered = useEntered()
const done = ref(false)
const root = ref<HTMLElement>()
const stage = ref<HTMLElement>()
const book = ref<HTMLElement>()
const cover = ref<HTMLElement>()
const hisLine = ref<HTMLElement>()
const herLine = ref<HTMLElement>()
const pNames = ref<HTMLElement>()
const pDate = ref<HTMLElement>()
const pWhen = ref<HTMLElement>()
const tap = ref<HTMLElement>()
const waiting = ref(false)
let opened = false
let resume = () => {}
function open() {
  if (opened || !waiting.value) return
  opened = true
  waiting.value = false
  unlockSound()
  resume()
}
const when = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.date)).replace(/\//g, ' · ')

let tl: gsap.core.Timeline | undefined
const hurry = () => tl && tl.timeScale(3.2)

onMounted(() => {
  prepareSound()
  const finish = () => {
    entered.value = true
    site.smoother?.paused(false)
    document.documentElement.classList.remove('locked')
  }
  const ask = () => {
    waiting.value = true
    nextTick(() => tap.value?.focus({ preventScroll: true }))
  }
  document.documentElement.classList.add('locked')
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    resume = () => gsap.to(root.value!, { opacity: 0, duration: 0.6, onStart: finish, onComplete: () => (done.value = true) })
    ask()
    return
  }

  const narrow = innerWidth < 760
  const fonts = (document as any).fonts?.ready ?? Promise.resolve()
  const reveal = (el: Element, d = 0.9) => gsap.fromTo(el, { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)', duration: d, ease: 'power1.inOut' })

  fonts.then(() => {
    // the notebook rises, then waits for the guest's tap
    gsap.from(book.value!, { y: 60, rotateX: 38, opacity: 0, duration: 1.2, ease: 'power3.out', onComplete: ask })
    resume = () => {
      setTimeout(() => {
        addEventListener('wheel', hurry, { passive: true })
        addEventListener('touchstart', hurry, { passive: true })
        addEventListener('keydown', hurry)
      }, 500)
      tl = gsap.timeline({
        onComplete: () => {
          removeEventListener('wheel', hurry)
          removeEventListener('touchstart', hurry)
          removeEventListener('keydown', hurry)
          done.value = true
        }
      })
      tl.to(cover.value!, { rotateY: -168, duration: 1.5, ease: 'power3.inOut' }, 0)
        .to(book.value!, { xPercent: 50, rotateX: 10, duration: 1.5, ease: 'power3.inOut' }, 0)
        .add(reveal(hisLine.value!, 1.0), 1.2)
        .add(reveal(herLine.value!, 0.6), 2.1)
        .from(pDate.value!, { opacity: 0, y: 6, duration: 0.5 }, 1.5)
        .add(reveal(pNames.value!, 1.3), 1.7)
        .from(pWhen.value!, { opacity: 0, y: 6, duration: 0.6 }, 2.5)
        // fall into the page
        .add(finish, 3.9)
        .to(stage.value!, { scale: narrow ? 3.2 : 2.6, y: '6vh', duration: 1.3, ease: 'power3.in' }, 3.7)
        .to(root.value!, { opacity: 0, duration: 0.7, ease: 'power1.in' }, 4.25)
    }
  })
})
onBeforeUnmount(() => {
  tl?.kill()
  removeEventListener('wheel', hurry)
  removeEventListener('touchstart', hurry)
  removeEventListener('keydown', hurry)
})
</script>
