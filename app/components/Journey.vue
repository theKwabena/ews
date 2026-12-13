<template>
  <section id="journey" ref="root" class="block" data-scene="journey">
    <div class="wrap">
      <header class="sec-head">
        <p class="mono"><span>The road to {{ wedding.venue.town }}</span><i /></p>
        <h2 class="split">It's a <em>long way</em> north</h2>
        <p class="lead">We know. We'd like you there anyway. Pick where you're travelling from and we'll show you the plan.</p>
      </header>
      <div class="journey">
        <div class="map rv">
          <svg viewBox="0 0 320 470" role="img" aria-label="Route from Accra and Kumasi to Sandema">
            <g class="grid-l"><path v-for="x in 7" :key="'x' + x" :d="`M${x * 40} 0V470`" /><path v-for="y in 11" :key="'y' + y" :d="`M0 ${y * 40}H320`" /></g>
            <path class="route-bg" :d="d1" /><path class="route-bg" :d="d2" />
            <path ref="r1" class="route" :d="d1" /><path ref="r2" class="route" :d="d2" />
            <g
              v-for="c in towns" :key="c.id" class="city" :class="{ on: sel === c.id }" role="button" tabindex="0"
              :aria-label="`${c.name}: tap for field notes`" :aria-pressed="sel === c.id"
              @click="pick(c.id)" @keydown.enter.prevent="pick(c.id)" @keydown.space.prevent="pick(c.id)"
            >
              <circle class="hit" :cx="c.x" :cy="c.y" r="17" />
              <rect class="pulse" :x="c.x - 6" :y="c.y - 6" width="12" height="12" />
              <rect class="d" :x="c.x - 6" :y="c.y - 6" width="12" height="12" />
              <text :x="c.x + (c.left ? -15 : 15)" :text-anchor="c.left ? 'end' : 'start'" :y="c.y + 4">{{ c.name }}</text>
              <text v-if="c.sub" class="sub" :x="c.x + (c.left ? -15 : 15)" :text-anchor="c.left ? 'end' : 'start'" :y="c.y + 16">{{ c.sub }}</text>
            </g>
            <text x="12" y="458" class="sub">Illustrative map, not to scale · tap a town</text>
            <g ref="bus">
              <rect x="-11" y="-6" width="22" height="12" fill="var(--accent)" />
              <rect x="-8" y="-3" width="4" height="3" fill="var(--bg)" /><rect x="-2" y="-3" width="4" height="3" fill="var(--bg)" /><rect x="4" y="-3" width="4" height="3" fill="var(--bg)" />
              <circle cx="-6" cy="6" r="2" fill="var(--fg)" /><circle cx="6" cy="6" r="2" fill="var(--fg)" />
            </g>
          </svg>
          <Transition name="slide" mode="out-in">
            <div :key="cur.id" class="notes" aria-live="polite">
              <p class="mono">Field notes <i /> {{ cur.name }}</p>
              <h4>{{ cur.tag }}</h4>
              <ul>
                <li v-for="(n, i) in cur.notes" :key="i"><span class="k mono">{{ n.k }}</span><span>{{ n.t }}</span></li>
              </ul>
            </div>
          </Transition>
        </div>
        <div class="plan rv">
          <div class="tabs"><button v-for="t in tabs" :key="t.id" :class="{ on: from === t.id }" @click="from = t.id">{{ t.label }}</button></div>
          <Transition name="slide" mode="out-in">
            <div :key="from" class="plan-in">
              <h3>{{ plan.title }}</h3>
              <ul><li v-for="(l, i) in plan.lines" :key="i"><span v-html="l" /></li></ul>
            </div>
          </Transition>
          <div class="seats">
            <small><b>{{ seats.left }}</b> of {{ seats.capacity }} Kumasi bus seats still free</small>
            <div class="meter"><i v-for="n in 45" :key="n" :class="{ free: n <= Math.round((seats.left / seats.capacity) * 45) }" /></div>
            <small>The bus is limited. RSVP early to hold your seat.</small>
          </div>
          <a class="btn solid" href="#rsvp" style="align-self:flex-start" @click.prevent="rsvp">Tell us how you're coming →</a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'
import { towns } from '~~/shared/towns'

const root = ref<HTMLElement>()
const r1 = ref<SVGPathElement>()
const r2 = ref<SVGPathElement>()
const bus = ref<SVGGElement>()
const from = ref('kumasi')
const sel = ref('sandema')
const cur = computed(() => towns.find((t) => t.id === sel.value)!)
const pick = (id: string) => {
  sel.value = id
  if (id === 'accra' || id === 'kumasi') from.value = id
}
const { seats, refresh } = useSeats()

const d1 = 'M241 420 C 205 405 140 385 98 342'
const d2 = 'M98 342 C 70 320 55 300 67 277 C 85 240 160 200 176 146 C 180 110 178 70 175 46 C 160 48 145 50 132 52'
const tabs = [{ id: 'accra', label: 'From Accra' }, { id: 'kumasi', label: 'From Kumasi' }, { id: 'driving', label: 'Driving' }]

const plan = computed(() => {
  const b = wedding.bus
  if (from.value === 'accra') return { title: 'Coming from Accra', lines: [
    '<b>Option 1.</b> Make your own way to Kumasi and hop on our bus (<b>' + b.departure + '</b>).',
    '<b>Option 2.</b> Cater your own fare all the way to Sandema (STC and VIP buses run north via Kumasi and Tamale).',
    '<b>Option 3.</b> Driving? Tell us. We’ll pair you with someone who needs a seat.'
  ] }
  if (from.value === 'kumasi') return { title: 'Coming from Kumasi', lines: [
    '<b>Join our bus.</b> Pickup at ' + b.pickup + '.',
    '<b>Departure.</b> ' + b.departure + '.',
    '<b>Seat fare.</b> ' + b.fare + '.',
    'Prefer to go solo? Cater your own fare. We’ll still help you find a travel buddy.'
  ] }
  return { title: 'Driving up north', lines: [
    'Tell us how many seats you have free and we’ll pair you with guests who need a ride.',
    'Kumasi, Techiman, Tamale, Bolgatanga, Sandema is the usual route. Fuel up in Tamale.',
    'Leave early. The north is beautiful but the road is long. <b>Go well, drive safe.</b>'
  ] }
})

const rsvp = () => document.getElementById('rsvp')?.scrollIntoView({ behavior: 'smooth' })

let ctx: gsap.Context
onMounted(() => {
  refresh()
  ctx = gsap.context(() => {
    revealLines(root.value!.querySelector('h2')!)
    gsap.utils.toArray<HTMLElement>('#journey .rv').forEach((el) => rise(el, el, 'top 90%'))

    const L1 = r1.value!.getTotalLength(), L2 = r2.value!.getTotalLength()
    gsap.set(r1.value!, { strokeDasharray: L1, strokeDashoffset: L1 })
    gsap.set(r2.value!, { strokeDasharray: L2, strokeDashoffset: L2 })
    const prog = { v: 0 }
    const place = () => {
      const total = L1 + L2, d = prog.v * total
      const [p, len] = d < L1 ? [r1.value!, d] : [r2.value!, d - L1]
      const pt = p.getPointAtLength(len)
      gsap.set(bus.value!, { x: pt.x, y: pt.y })
    }
    place()
    gsap.timeline({ scrollTrigger: { trigger: '.map', start: 'top 75%', end: 'bottom 40%', scrub: 0.8 } })
      .to(r1.value!, { strokeDashoffset: 0, duration: L1 / (L1 + L2), ease: 'none' })
      .to(r2.value!, { strokeDashoffset: 0, duration: L2 / (L1 + L2), ease: 'none' })
      .to(prog, { v: 1, duration: 1, ease: 'none', onUpdate: place }, 0)
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>
