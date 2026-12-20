<template>
  <section id="journey" ref="root" class="xch xroad" data-mood="blush">
    <div class="stage xroad-stage">
      <div class="xroad-map">
        <svg viewBox="0 0 320 470" role="img" aria-label="The road from Accra through Kumasi, Techiman, Kintampo, Tamale, Bolgatanga and Navrongo to Sandema">
          <path class="rt-bg" :d="route" />
          <path ref="rt" class="rt" :d="route" />
          <g v-for="t in towns" :key="t.id" class="town" :data-id="t.id">
            <circle :cx="t.x" :cy="t.y" r="5" />
            <text :x="t.x + (t.left ? -12 : 12)" :y="t.y + 4" :text-anchor="t.left ? 'end' : 'start'">{{ t.name }}</text>
            <text v-if="t.sub" class="sub" :x="t.x + (t.left ? -12 : 12)" :y="t.y + 17" :text-anchor="t.left ? 'end' : 'start'">{{ t.sub }}</text>
          </g>
          <g ref="bus" class="bus">
            <rect x="-11" y="-6" width="22" height="12" rx="2" />
            <rect class="w" x="-8" y="-3" width="4" height="3" /><rect class="w" x="-2" y="-3" width="4" height="3" /><rect class="w" x="4" y="-3" width="4" height="3" />
          </g>
          <text x="10" y="462" class="sub">Illustrative, not to scale</text>
        </svg>
      </div>
      <div class="xroad-copy">
        <p class="mono tagline"><span>The road to {{ wedding.venue.town }}</span><i /></p>
        <h2 class="r1">It's a <em>long way</em> north.</h2>
        <p class="lead r2">We know. We'd like you there anyway, so here is how to get there, from people who have made the trip.</p>

        <div class="xroad-routes r3">
          <article v-for="r in wedding.travel.routes" :key="r.from" class="xroad-route">
            <h3><span class="mono">From</span> {{ r.from }}</h3>
            <ol>
              <li v-for="(st, i) in r.steps" :key="i">{{ st }}</li>
            </ol>
          </article>
        </div>

        <ul class="xroad-tips r3">
          <li><b class="mono">The road</b><span>{{ wedding.travel.road }}</span></li>
          <li><b class="mono">Holiday</b><span>{{ wedding.travel.holiday }}</span></li>
          <li><b class="mono">Stay</b><span>{{ wedding.travel.stay }}</span></li>
        </ul>

        <div class="xroad-pack r4">
          <p class="mono">Pack for the harmattan</p>
          <ul>
            <li v-for="g in gear" :key="g.k"><span class="tick" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M3 11 L8 16 L17 4" /></svg></span><b class="mono">{{ g.k }}</b><span>{{ g.t }}</span></li>
          </ul>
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
const rt = ref<SVGPathElement>()
const bus = ref<SVGGElement>()
const route = 'M241 420 C 205 405 140 385 98 342 C 70 320 55 300 67 277 C 85 240 160 200 176 146 C 180 110 178 70 175 46 C 168 40 160 34 152 34 C 145 38 138 45 132 52'
const gear = [
  { k: 'Morning', t: 'A light wrap or shawl. It is properly cool before the sun is up.' },
  { k: 'Noon', t: 'Breathable fabric and sunglasses. It gets hot and bright.' },
  { k: 'Skin', t: 'Lip balm and moisturiser. The air is very dry.' },
  { k: 'Dust', t: 'A scarf or face cover for the road, and wipes for your shoes.' }
]

useScene(root, ({ desktop, reduce }) => {
  if (reduce) return
  const q = gsap.utils.selector(root.value!)
  const L = rt.value!.getTotalLength()
  gsap.set(rt.value!, { strokeDasharray: L, strokeDashoffset: L })
  // not pinned: the travel notes are long, so the page scrolls normally while the map (sticky on desktop) draws the trip
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.value!, start: desktop ? 'top 60%' : 'top 75%', end: desktop ? 'bottom bottom' : 'bottom 85%', scrub: 1 } })
  tl.from(q('.tagline, .r1, .r2'), { opacity: 0, y: 24, stagger: 0.2, duration: 0.6 }, 0)
    .to(rt.value!, { strokeDashoffset: 0, duration: 4 }, 0.4)
    .to(bus.value!, { motionPath: { path: rt.value!, align: rt.value!, alignOrigin: [0.5, 0.5], autoRotate: false }, duration: 4 }, 0.4)
    .from(q('.r3'), { opacity: 0, y: 20, duration: 0.6, stagger: 0.4 }, 1.0)
    .from(q('.r4'), { opacity: 0, y: 20, duration: 0.6 }, 2.4)
  // towns light up as the bus passes them
  const order = ['accra', 'kumasi', 'techiman', 'kintampo', 'tamale', 'bolga', 'navrongo', 'sandema']
  const at = [0, 0.33, 0.45, 0.55, 0.72, 0.88, 0.95, 1]
  order.forEach((id, i) => tl.fromTo(q(`.town[data-id="${id}"]`), { opacity: 0.25 }, { opacity: 1, duration: 0.2, immediateRender: true }, 0.4 + at[i] * 4))
  q('.xroad-pack li').forEach((li: Element, i: number) => tl.fromTo(li, { '--done': 0 } as any, { '--done': 1, duration: 0.4, immediateRender: true } as any, 2.9 + i * 0.45))
  tl.to({}, { duration: 0.6 })
})
</script>
