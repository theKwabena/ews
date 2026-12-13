<template>
  <section id="details" ref="root" class="block" data-scene="details">
    <div class="wrap">
      <header class="sec-head">
        <p class="mono"><span>The day</span><i /></p>
        <h2 class="split">{{ weekday }}, <em>the {{ dayWord }} of {{ month }}</em></h2>
      </header>
      <div class="day">
        <div>
          <div class="bigdate rv"><span class="d">{{ day }}</span><span class="m">{{ month }}<br />{{ year }}</span></div>
          <div class="venue rv">
            <h3>{{ wedding.venue.name }}</h3>
            <p>{{ wedding.venue.town }}, {{ wedding.venue.region }}</p>
            <p class="muted">Ceremony begins at {{ time }} GMT (placeholder).</p>
            <p><b>Dress code.</b> {{ wedding.dressCode }}</p>
            <div class="acts">
              <a class="btn solid" :href="wedding.venue.mapUrl" target="_blank" rel="noopener">Open in Maps</a>
              <button class="btn" @click="ics">Add to calendar</button>
            </div>
          </div>
        </div>
        <ol class="sched">
          <li v-for="s in wedding.schedule" :key="s.time" class="rv">
            <time>{{ s.time }}</time>
            <h4>{{ s.title }}</h4>
            <p>{{ s.note }}</p>
          </li>
        </ol>
      </div>
      <div class="pack rv">
        <div>
          <h3>Pack for the <em>harmattan</em></h3>
          <p>January in the north is harmattan season: cool, hazy mornings, hot dry afternoons and a fine dust on everything.</p>
        </div>
        <ul>
          <li v-for="g in gear" :key="g.t"><b class="mono">{{ g.k }}</b><span>{{ g.t }}</span></li>
        </ul>
      </div>
      <div class="swatches rv">
        <div>
          <h3>Our <em>colours</em></h3>
          <p>Tap a swatch to copy the hex code, for the tailors.</p>
        </div>
        <div class="sw">
          <button v-for="c in wedding.palette" :key="c.hex" :style="{ '--c': c.hex }" @click="copy(c.hex)"><i />{{ copied === c.hex ? 'Copied' : c.name }}</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const root = ref<HTMLElement>()
const d = new Date(wedding.date)
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'UTC' }).format(d)
const month = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(d)
const year = d.getUTCFullYear()
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(d)
const ord = ['zeroth','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth','twenty-first','twenty-second','twenty-third','twenty-fourth','twenty-fifth','twenty-sixth','twenty-seventh','twenty-eighth','twenty-ninth','thirtieth','thirty-first']
const dayWord = ord[d.getUTCDate()]
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(d)
const gear = [
  { k: 'Morning', t: 'A light wrap or shawl. It is properly cool before the sun is up.' },
  { k: 'Noon', t: 'Breathable fabric and sunglasses. It gets hot and bright.' },
  { k: 'Skin', t: 'Lip balm and moisturiser. The air is very dry.' },
  { k: 'Dust', t: 'A scarf or face cover for the road, and wipes for your shoes.' }
]
const copied = ref('')
const copy = async (hex: string) => {
  try { await navigator.clipboard.writeText(hex) } catch {}
  copied.value = hex
  setTimeout(() => (copied.value = ''), 1400)
}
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

let ctx: gsap.Context
onMounted(() => {
  ctx = gsap.context(() => {
    revealLines(root.value!.querySelector('h2')!)
    gsap.utils.toArray<HTMLElement>('#details .rv').forEach((el) => rise(el, el, 'top 90%'))
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>
