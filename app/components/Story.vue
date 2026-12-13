<template>
  <div id="story" ref="root">
    <!-- prologue -->
    <section class="prologue" data-scene="hero">
      <div class="wrap">
        <p>
          <span v-for="(w, i) in prologue" :key="i" class="w" :class="{ hi: w.hi }">{{ w.t }}&nbsp;</span>
        </p>
      </div>
    </section>

    <!-- 2021 · the text -->
    <section id="met" class="chapter right" data-scene="met">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>Chapter 01</span><i /><span>Year three of uni</span></div>
        <div class="year rv">2021</div>
        <h2 class="split">“Did you <em>even understand</em> what he said?”</h2>
        <p class="lead rv">Third year. I'd lost the plot in a lecture, so I texted a girl from my class and asked for her notes. Then, because I couldn't help myself, I asked whether she'd understood a word the lecturer said.</p>
        <p class="lead rv"><b>She laughed. So did I.</b> She sent the notes.</p>

        <div class="phone rv" ref="phone">
          <div class="top"><div class="av">{{ wedding.bride[0] }}</div><div><b>{{ wedding.bride }}</b><small>online</small></div></div>
          <div ref="chatEl" class="chat" aria-live="polite">
            <div v-for="(m, i) in shown" :key="i" class="bub" :class="m.who">{{ m.text }}</div>
            <div v-if="typing" class="bub her typing"><i /><i /><i /></div>
          </div>
          <div v-if="scriptDone && availableChips.length" class="chips">
            <small>Your turn. Reply as {{ wedding.groom }}</small>
            <button v-for="c in availableChips" :key="c.say" class="chip" @click="reply(c)">{{ c.say }}</button>
          </div>
        </div>
      </div></div>
    </section>

    <!-- constant comms -->
    <section id="texting" class="chapter left" data-scene="texting">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>Chapter 02</span><i /><span>Falling</span></div>
        <h2 class="split">The notes were <em>the excuse</em></h2>
        <p class="lead rv">After that it was every day. Which chapter, which deadline, which lecturer was impossible. Somewhere in there the questions stopped being about school.</p>
        <p class="lead rv">Nobody said when it changed. <b>It just had.</b></p>
      </div></div>
    </section>
    <div class="ticker" aria-hidden="true">
      <div ref="row1" class="row"><span v-for="(f, i) in floats" :key="'a' + i">{{ f }}</span></div>
      <div ref="row2" class="row alt"><span v-for="(f, i) in floats2" :key="'b' + i">{{ f }}</span></div>
    </div>

    <!-- 2022 · graduation -->
    <section id="apart" class="chapter mid" data-scene="apart" data-hold="0.1,0.96">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>Chapter 03</span><i /><span>Graduation</span><i /></div>
        <div class="year rv">2022</div>
        <h2 class="split">We graduated, and the map <em>pulled us apart</em></h2>
        <p class="lead rv">She lives far from me. I live far from her. Different cities, different directions. We said the sensible things, and I think we both believed them. <b>That was it.</b> That's what we thought.</p>
        <div class="cities rv mono"><span>Her city</span><div class="dash" data-km="000 km" /><span>My city</span></div>
        <div class="gap rv">
          <label class="mono"><span>Try to close the gap</span><span>{{ Math.round(gap * 100) }}%</span></label>
          <input type="range" min="0" max="100" :value="gap * 100" aria-label="Close the gap" @input="onGap" @change="release" @pointerup="release" @touchend="release" />
          <p>{{ gapMsg }}</p>
        </div>
      </div></div>
    </section>

    <!-- NSS · twist -->
    <section id="twist" class="chapter right" data-scene="twist" data-hold="0.04,0.8">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>Chapter 04</span><i /><span>National service</span></div>
        <h2 class="split">I gave up a slot. <em>She got it.</em></h2>
        <p class="lead rv">National service posted me somewhere new, which meant giving up my teaching assistant place. The department gave that slot to her.</p>
        <p class="lead rv">So for a whole year we were in the same town again, and <b>neither of us had arranged it.</b></p>
        <div class="ticket rv" ref="ticket">
          <span class="mono">Teaching assistant · Slot 01</span>
          <h4>Admit one: a year together</h4>
          <div class="assign"><span class="mono">Assigned to</span><b ref="holder">{{ wedding.groom }}</b></div>
          <span class="stamp" ref="stamp">Reassigned</span>
        </div>
        <button class="btn rv" style="margin-top:1.4rem" :disabled="passed" @click="passSlot">{{ passed ? 'Slot passed' : `Pass the slot to ${wedding.bride} →` }}</button>
      </div></div>
    </section>

    <!-- job + masters -->
    <section id="together" class="chapter left" data-scene="together">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>Chapter 05</span><i /><span>Same orbit, again</span></div>
        <h2 class="split">A job. A master's. <em>Still us.</em></h2>
        <p class="lead rv">My job employed me. She started her master's. Two different tracks that kept running alongside each other, and every time we drifted, something put us back in the same place.</p>
        <p class="lead rv"><b>At some point we stopped calling it luck.</b></p>
        <div class="duo">
          <button v-for="(c, i) in cards" :key="i" class="flip rv" :class="{ on: flipped[i] }" :aria-label="c.t" @click="flipped[i] = !flipped[i]">
            <div><span class="f"><span class="mono">{{ c.t }}</span><b>{{ c.f }}</b><span class="mono muted">Tap to turn over</span></span><span class="b">{{ c.back }}</span></div>
          </button>
        </div>
      </div></div>
    </section>

    <!-- 2026 -->
    <section id="forever" class="chapter left" data-scene="forever" style="min-height:140vh">
      <div class="wrap"><div class="body">
        <div class="mono tagline rv"><span>The last chapter</span><i /><span>For now</span></div>
        <div class="year solid rv">{{ new Date(wedding.date).getUTCFullYear() }}</div>
        <h2 class="forever-title" aria-label="Forever, starting now."><span class="line"><span>Forever,</span></span><span class="line"><span>starting now.</span></span></h2>
        <p class="lead rv">{{ yearsWord }} years after a text about lecture notes, we're getting married. <b>Come to Sandema.</b></p>
        <div class="nums">
          <div v-for="n in nums" :key="n.l" class="rv"><b :data-to="n.v">0</b><small>{{ n.l }}</small></div>
        </div>
        <div class="rv" style="margin-top:2.4rem">
          <button class="btn solid" :disabled="tied" @click="tieKnot">{{ tied ? 'Tied.' : 'Tie the knot' }}</button>
          <p v-if="tied" class="mono muted" style="margin-top:1rem">Done. See you in Sandema.</p>
        </div>
      </div></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { wedding } from '~~/shared/wedding'

const yearsWord = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][Number(wedding.date.slice(0, 4)) - wedding.yearMet] ?? 'Many'
const root = ref<HTMLElement>()
const prologue = [
  { t: 'It' }, { t: 'started' }, { t: 'with' }, { t: 'a' }, { t: 'text' }, { t: 'about' }, { t: 'lecture', hi: true }, { t: 'notes.', hi: true },
  { t: 'It' }, { t: 'did' }, { t: 'not' }, { t: 'end' }, { t: 'there.' }
]
const base = ['did you get chapter four?', 'class is at 8, why', 'send the slides', 'have you eaten?', 'see you at the library', 'call me when you’re free', 'good night']
const floats = [...base, ...base]
const base2 = ['assignment due friday', 'lecturer is late again', 'are you outside', 'exam tomorrow', 'I made it home', 'study date']
const floats2 = [...base2, ...base2, ...base2]

/* ── chat ── */
type Msg = { who: 'him' | 'her'; text: string }
const script: Msg[] = [
  { who: 'him', text: 'Hi, sorry to bother you. Do you have the notes from today’s lecture?' },
  { who: 'her', text: 'Hey! Yes I do 😊' },
  { who: 'him', text: 'Be honest… did you even understand what he said? Because I definitely didn’t.' },
  { who: 'her', text: 'HONESTLY NO 😂 I just wrote everything down and hoped' },
  { who: 'him', text: 'Okay. We’re in this together then.' },
  { who: 'her', text: '📎 Lecture_Notes_(final)_(REALLY final).pdf' }
]
const chips = [
  { say: 'Thank you. You saved my semester.', answer: 'Pay me in snacks.' },
  { say: 'Want to study together tomorrow?', answer: 'Library at 4. I’ll bring the highlighters.' },
  { say: 'Did you eat, by the way?', answer: 'Not yet. Are you asking?' }
]
const shown = ref<Msg[]>([])
const typing = ref(false)
const scriptDone = ref(false)
const used = ref<string[]>([])
const chatEl = ref<HTMLElement>()
const availableChips = computed(() => chips.filter((c) => !used.value.includes(c.say)))
const scrollChat = () => nextTick(() => chatEl.value && (chatEl.value.scrollTop = chatEl.value.scrollHeight))
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
let playing = false
async function playScript() {
  if (playing) return
  playing = true
  for (const m of script) {
    if (m.who === 'her') { typing.value = true; scrollChat(); await sleep(900); typing.value = false }
    else await sleep(700)
    shown.value.push(m); scrollChat()
    await sleep(500)
  }
  scriptDone.value = true
}
function reply(c: { say: string; answer: string }) {
  used.value.push(c.say)
  shown.value.push({ who: 'him', text: c.say }); scrollChat()
  typing.value = true
  setTimeout(() => { typing.value = false; shown.value.push({ who: 'her', text: c.answer }); scrollChat() }, 1100)
}

/* ── close the gap ── */
const gap = ref(0)
const gapMsg = ref('Drag the slider.')
const msgs = ['Drag the slider.', 'Closer.', 'Almost.', 'Nearly there.']
function onGap(e: Event) {
  const v = Number((e.target as HTMLInputElement).value) / 100
  gap.value = v
  pull.v = v
  gapMsg.value = v > 0.92 ? 'Together. For now.' : msgs[Math.min(3, Math.floor(v * 4))]
}
let releasing: gsap.core.Tween | null = null
function release() {
  if (gap.value === 0) return
  gapMsg.value = 'It doesn’t hold. Not yet.'
  releasing?.kill()
  const o = { v: gap.value }
  releasing = gsap.to(o, { v: 0, duration: 2.4, ease: 'elastic.out(1,0.4)', delay: 0.4, onUpdate: () => { gap.value = Math.max(0, o.v); pull.v = Math.max(0, o.v) } })
  loomBus.pluck?.(5)
}

/* ── ticket ── */
const ticket = ref<HTMLElement>()
const holder = ref<HTMLElement>()
const stamp = ref<HTMLElement>()
const passed = ref(false)
function passSlot() {
  passed.value = true
  const tl = gsap.timeline()
  tl.to(ticket.value!, { rotate: -3, x: 30, duration: 0.35, ease: 'power2.in' })
    .to(ticket.value!, { x: 0, rotate: 0, duration: 0.9, ease: 'elastic.out(1,0.5)' })
    .to(holder.value!, { opacity: 0, y: -10, duration: 0.2 }, 0.3)
    .add(() => { holder.value!.textContent = wedding.bride }, 0.5)
    .to(holder.value!, { opacity: 1, y: 0, duration: 0.3 }, 0.5)
    .fromTo(stamp.value!, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power4.in' }, 0.6)
  loomBus.pluck?.(6)
}

/* ── cards ── */
const cards = [
  { t: 'The job', f: 'His job', back: 'The job that employed me kept me close enough to keep showing up.' },
  { t: 'The master’s', f: 'Her master’s', back: 'She went back to the library. I kept finding reasons to be there.' }
]
const flipped = ref([false, false])

/* ── numbers + knot ── */
const nums = [
  { v: 5, l: 'years since the text' },
  { v: 1, l: 'lecture neither of us understood' },
  { v: 1, l: 'teaching slot, passed on' },
  { v: 1, l: 'yes' }
]
const tied = ref(false)
function tieKnot() {
  tied.value = true
  loomBus.pluck?.(9)
  gsap.to(tie, { v: 1, duration: 2.2, ease: 'power3.inOut' })
}

/* ── choreography ── */
const row1 = ref<HTMLElement>()
const row2 = ref<HTMLElement>()
let ctx: gsap.Context
let tickerFn: (() => void) | null = null
onMounted(() => {
  nums[0].v = Number(wedding.date.slice(0, 4)) - wedding.yearMet
  ctx = gsap.context(() => {
    gsap.to('.prologue .w', { opacity: 1, stagger: 0.14, ease: 'none', scrollTrigger: { trigger: '.prologue', start: 'top 65%', end: 'center 35%', scrub: 0.6 } })

    gsap.utils.toArray<HTMLElement>('#story h2.split').forEach((h) => revealLines(h))
    gsap.utils.toArray<HTMLElement>('.chapter').forEach((ch) => {
      const els = ch.querySelectorAll('.rv')
      if (els.length) rise(els, ch, 'top 62%')
      const year = ch.querySelector('.year')
      if (year) gsap.to(year, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
    gsap.from('.forever-title .line > span', { yPercent: 115, rotate: 3, duration: 1.5, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.forever-title', start: 'top 80%', once: true } })

    ScrollTrigger.create({ trigger: '#met .phone', start: 'top 75%', once: true, onEnter: playScript })

    // ticker: two rows, opposite directions, speed follows scroll velocity
    const t1 = gsap.to(row1.value!, { xPercent: -50, duration: 48, ease: 'none', repeat: -1 })
    const t2 = gsap.fromTo(row2.value!, { xPercent: -50 }, { xPercent: 0, duration: 60, ease: 'none', repeat: -1 })
    const speed = { v: 1 }
    ScrollTrigger.create({ onUpdate: (self) => { speed.v = Math.max(speed.v, 1 + Math.min(6, Math.abs(self.getVelocity()) / 350)) } })
    tickerFn = () => {
      speed.v += (1 - speed.v) * 0.05
      t1.timeScale(speed.v)
      t2.timeScale(speed.v)
    }
    gsap.ticker.add(tickerFn)

    gsap.utils.toArray<HTMLElement>('.nums b').forEach((b, i) => {
      const o = { v: 0 }
      gsap.to(o, { v: nums[i].v, duration: 1.8, ease: 'power2.out', onUpdate: () => (b.textContent = String(Math.round(o.v))), scrollTrigger: { trigger: b, start: 'top 90%', once: true } })
    })
  }, root.value!)
})
onBeforeUnmount(() => {
  if (tickerFn) gsap.ticker.remove(tickerFn)
  ctx?.revert()
})
</script>
