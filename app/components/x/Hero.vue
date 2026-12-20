<template>
  <section id="top" ref="root" class="xh" data-mood="dawn">
    <div class="xh-stage">
      <img ref="fTR" class="xh-flora tr" src="/media/flora-tr.jpg" alt="" aria-hidden="true" draggable="false" />
      <img ref="fBL" class="xh-flora bl" src="/media/flora-bl.jpg" alt="" aria-hidden="true" draggable="false" />

      <div ref="sheet" class="xh-sheet">
        <p class="xh-fam hh">The families of <b>{{ wedding.families[0] }}</b> and <b>{{ wedding.families[1] }}</b><br />invite you to the wedding of</p>

        <h1 class="xh-names" :aria-label="`${wedding.couple[0]} and ${wedding.couple[1]}`">
          <span ref="n1" class="xh-n n1">{{ wedding.couple[0] }}</span>
          <span ref="amp" class="xh-amp"><i /><em>&amp;</em><i /></span>
          <span ref="n2" class="xh-n n2">{{ wedding.couple[1] }}</span>
          <i ref="nib" class="xh-nib" aria-hidden="true" />
        </h1>

        <svg class="xh-thread" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          <path ref="thread" d="M4 34 C 90 10, 170 54, 250 32 S 330 6, 300 26 S 296 50, 318 40 S 420 14, 596 30" />
        </svg>

        <div class="xh-when hh" role="text" :aria-label="`${weekday}, ${dayMonthYear}, ${time}`">
          <span class="xh-rule" aria-hidden="true"><i /><i /><i /></span>
          <span class="xh-wd">{{ weekday }}</span>
          <span class="xh-day"><small>{{ month }}</small><b>{{ day }}</b><small>{{ year }}</small></span>
          <span class="xh-tm">{{ time }}</span>
          <span class="xh-rule r" aria-hidden="true"><i /><i /><i /></span>
        </div>

        <p class="xh-venue hh"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12Z" /><circle cx="12" cy="10" r="2.6" /></svg>{{ wedding.venue.name }}, {{ wedding.venue.town }}</p>

        <p class="xh-count mono hh" aria-live="off"><b>{{ units[0] }}</b> days <b>{{ units[1] }}</b> hrs <b>{{ units[2] }}</b> min <b>{{ units[3] }}</b> sec to go</p>

        <p class="xh-tag hh"><em>Here’s how it happened.</em><i aria-hidden="true" /></p>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * The opening: the printed flyer, come alive. Paper flowers from the flyer bloom into the corners,
 * the families' line fades up, the names are written in by a glowing pen, a purple thread ties
 * itself under them, and the date settles into the flyer's ornament row. Scrolling away, the
 * flowers drift off the page and the sheet lifts.
 */
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const root = ref<HTMLElement>()
const sheet = ref<HTMLElement>()
const fTR = ref<HTMLElement>()
const fBL = ref<HTMLElement>()
const n1 = ref<HTMLElement>()
const n2 = ref<HTMLElement>()
const amp = ref<HTMLElement>()
const nib = ref<HTMLElement>()
const thread = ref<SVGPathElement>()

const target = new Date(wedding.date).getTime()
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(target)
const weekday = fmt({ weekday: 'long' })
const month = fmt({ month: 'short' })
const day = fmt({ day: 'numeric' })
const year = fmt({ year: 'numeric' })
const dayMonthYear = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).format(target)

const now = ref(0)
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
  const len = thread.value!.getTotalLength()
  gsap.set(thread.value!, { strokeDasharray: len, strokeDashoffset: len })

  // the pen: a glowing nib rides along the leading edge of each name as it is written
  const write = (el: HTMLElement, dur: number) => {
    const t = gsap.timeline()
    const box = () => {
      const h = el.closest('.xh-names')!.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      return { x0: r.left - h.left, x1: r.right - h.left, y: r.top - h.top + r.height * 0.55 }
    }
    const b = box()
    t.set(nib.value!, { x: b.x0, y: b.y, opacity: 1 })
      .fromTo(el, { clipPath: 'inset(-60% 100% -60% -12%)' }, { clipPath: 'inset(-60% -12% -60% -12%)', duration: dur, ease: 'power1.inOut', clearProps: 'clipPath' }, 0)
      .to(nib.value!, { x: b.x1, duration: dur, ease: 'power1.inOut' }, 0)
      .to(nib.value!, { y: `+=${desktop ? 18 : 10}`, duration: dur / 6, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0)
    return t
  }

  gsap.timeline({ delay: 0.15 })
    .from(fTR.value!, { opacity: 0, scale: 0.7, rotate: -14, xPercent: 18, yPercent: -12, filter: 'blur(14px)', duration: 2.2, ease: 'expo.out' }, 0)
    .from(fBL.value!, { opacity: 0, scale: 0.7, rotate: 12, xPercent: -18, yPercent: 12, filter: 'blur(14px)', duration: 2.2, ease: 'expo.out' }, 0.15)
    .from(q('.xh-fam'), { opacity: 0, y: 16, duration: 1, ease: 'power3.out' }, 0.4)
    .add(write(n1.value!, 1.25), 0.8)
    .from(amp.value!.querySelector('em'), { opacity: 0, scale: 0.4, rotate: -30, duration: 0.7, ease: 'back.out(2.2)' }, 1.95)
    .from(amp.value!.querySelectorAll('i'), { scaleX: 0, duration: 0.8, ease: 'power2.out' }, 1.95)
    .add(write(n2.value!, 1.25), 2.15)
    .to(nib.value!, { opacity: 0, scale: 2.4, duration: 0.5 }, 3.4)
    .to(thread.value!, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 3.0)
    .from(q('.xh-when > :not(.xh-rule)'), { opacity: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.07 }, 3.3)
    .from(q('.xh-venue, .xh-count, .xh-tag'), { opacity: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 3.6)
    .from(q('.xh-rule'), { scaleX: 0, duration: 1.2, ease: 'power2.out' }, 3.3)

  // the flowers keep breathing
  gsap.to(fTR.value!, { rotate: 2.5, y: 8, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 })
  gsap.to(fBL.value!, { rotate: -2.5, y: -8, duration: 6.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })

  // leaving: the flowers drift off the page, the sheet lifts and softens
  gsap.timeline({ scrollTrigger: { trigger: root.value!, start: 'top top', end: 'bottom top', scrub: 0.8 } })
    .to(fTR.value!, { xPercent: 45, yPercent: -30, rotate: 18, ease: 'none' }, 0)
    .to(fBL.value!, { xPercent: -45, yPercent: 30, rotate: -18, ease: 'none' }, 0)
    .to(sheet.value!, { y: desktop ? -90 : -60, scale: 0.94, opacity: 0.15, ease: 'none' }, 0)
    .to(q('.xh-tag'), { opacity: 0, ease: 'none' }, 0)
})
</script>
