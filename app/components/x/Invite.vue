<template>
  <div id="details" ref="root">
    <section ref="pinEl" class="xch xinv" data-mood="blush">
      <div class="stage xinv-stage">
        <p class="mono tagline xinv-tag"><span>The day</span><i /><span>You're invited</span></p>
        <div ref="env" class="env">
          <div class="env-back" />
          <div ref="card" class="inv-card">
            <p class="mono">Together with their families</p>
            <p class="inv-names">{{ wedding.couple[0] }} <i>&amp;</i> {{ wedding.couple[1] }}</p>
            <p class="inv-req">request the pleasure of your company at their wedding</p>
            <div class="inv-when">
              <span>{{ weekday }}</span><b>{{ day }}</b><span>{{ month }} {{ year }}</span>
            </div>
            <p class="inv-where">{{ wedding.venue.name }}<br /><span>{{ wedding.venue.town }}, {{ wedding.venue.region }}</span></p>
            <p class="mono inv-time">Ceremony at {{ time }}</p>
          </div>
          <div class="env-front" />
          <div ref="flap" class="env-flap"><span class="env-seal">E<i>&amp;</i>S</span></div>
        </div>
      </div>
    </section>

    <section class="xtt" data-mood="paper">
      <div class="wrap">
        <header class="sec-head">
          <p class="mono"><span>Timetable</span><i /><span>{{ weekday }} {{ day }} {{ month }}</span></p>
          <h2 class="split">One last <em>class</em> together.</h2>
        </header>
        <div class="tt">
          <div class="tt-head mono"><span>Period</span><span>Time</span><span>Subject</span><span>Notes</span></div>
          <div v-for="(s, i) in wedding.schedule" :key="s.time" class="tt-row">
            <span class="mono tt-p">0{{ i + 1 }}</span>
            <time>{{ s.time }}</time>
            <h4>{{ s.title }}</h4>
            <p>{{ s.note }}</p>
          </div>
        </div>
        <div class="tt-extra">
          <div class="tt-card">
            <h3>Where</h3>
            <p>{{ wedding.venue.name }}, {{ wedding.venue.town }}. {{ wedding.venue.region }}.</p>
            <div class="acts">
              <a class="btn solid" :href="wedding.venue.mapUrl" target="_blank" rel="noopener">Open in Maps</a>
              <button class="btn" @click="ics">Add to calendar</button>
              <a class="btn" href="/media/flyer.jpg" download="Emma-and-Suabi-wedding-flyer.jpg">Save the flyer</a>
            </div>
          </div>
          <div class="tt-card">
            <h3>What to wear</h3>
            <p>{{ wedding.dressCode }}</p>
            <div class="tt-sw">
              <span v-for="c in wedding.palette" :key="c.hex" :style="{ '--c': c.hex }"><i />{{ c.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const root = ref<HTMLElement>()
const pinEl = ref<HTMLElement>()
const env = ref<HTMLElement>()
const card = ref<HTMLElement>()
const flap = ref<HTMLElement>()
const d = new Date(wedding.date)
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(d)
const weekday = fmt({ weekday: 'long' })
const day = fmt({ day: 'numeric' })
const month = fmt({ month: 'long' })
const year = fmt({ year: 'numeric' })
const time = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).format(new Date(wedding.date))

function ics() {
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const end = new Date(d.getTime() + 9 * 3600e3)
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//4ever//EN', 'BEGIN:VEVENT', `UID:${f(d)}@4ever`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(end)}`,
    `SUMMARY:${wedding.couple[0]} & ${wedding.couple[1]}'s Wedding`, `LOCATION:${wedding.venue.name}\\, ${wedding.venue.town}\\, Ghana`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  a.download = 'wedding.ics'
  a.click()
}

useScene(root, ({ desktop, reduce }) => {
  const q = gsap.utils.selector(root.value!)
  revealLines(q('.xtt h2')[0])
  q('.tt-row, .tt-card').forEach((el: Element) => rise(el, el, 'top 90%'))
  if (reduce) return
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: pinEl.value!, start: 'top top', end: desktop ? '+=220%' : '+=160%', pin: true, anticipatePin: 1, scrub: 1 } })
  tl.from(env.value!, { y: '60vh', rotate: -8, duration: 1.2, ease: 'power2.out' }, 0)
    .from(q('.xinv-tag'), { opacity: 0, duration: 0.5 }, 0.4)
    .to(flap.value!, { rotateX: 180, duration: 1, ease: 'power2.inOut' }, 1.3)
    .set(flap.value!, { zIndex: 0 }, 1.8)
    .to(card.value!, { yPercent: -62, duration: 1.2, ease: 'power2.out' }, 2.2)
    .to(q('.env-back, .env-front, .env-flap'), { y: '80vh', opacity: 0, duration: 1.2, ease: 'power2.in' }, 3.4)
    .to(card.value!, { yPercent: 0, y: desktop ? '6vh' : '4vh', scale: desktop ? 1.18 : 1, rotate: 0, duration: 1.4, ease: 'power2.inOut' }, 3.5)
    .from(q('.inv-card > *'), { opacity: 0.25, duration: 0.8, stagger: 0.08 }, 3.8)
    .to({}, { duration: 0.8 })
})
</script>
