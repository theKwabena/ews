<template>
  <section id="rsvp" ref="root" class="block" data-mood="paper">
    <div class="wrap">
      <header class="sec-head">
        <p class="mono"><span>The register</span><i /></p>
        <h2 class="split">Will you <em>be there?</em></h2>
        <p class="lead">This is the only part where we need you. Tell us where you're coming from and how you're getting here, so nobody is stranded and everybody has a seat or a ride buddy.</p>
      </header>

      <div ref="card" class="rsvp-card">
        <!-- success: boarding pass -->
        <template v-if="result">
          <div class="pass" :class="{ wait: result.busStatus === 'waitlist' }">
            <div class="main">
              <span class="mono">Boarding pass · {{ wedding.hashtag }}</span>
              <template v-if="form.attending">
                <div class="route"><span>{{ originLabel }}</span><span class="ln" /><span>Sandema</span></div>
                <div class="meta">
                  <div><span class="mono">Guest</span><span>{{ form.name }}</span></div>
                  <div><span class="mono">Party</span><span>{{ form.party }}</span></div>
                  <div><span class="mono">Travel</span><span>{{ travelLabel }}</span></div>
                  <div><span class="mono">Date</span><span>{{ shortDate }}</span></div>
                </div>
              </template>
              <template v-else>
                <div class="route"><span>We'll miss you</span></div>
                <div class="meta"><div><span class="mono">Guest</span><span>{{ form.name }}</span></div></div>
              </template>
            </div>
            <div class="stub"><span class="mono">Ref</span><b>{{ result.ref }}</b><span class="mono">{{ result.busStatus === 'waitlist' ? 'Bus waitlist' : form.attending ? 'Confirmed' : 'Noted' }}</span></div>
          </div>
          <p v-if="form.attending" class="note" style="margin-top:1.6rem">
            <template v-if="result.busStatus === 'confirmed'">Your Kumasi bus seat{{ form.party > 1 ? 's are' : ' is' }} held. We'll WhatsApp you the pickup details.</template>
            <template v-else-if="result.busStatus === 'waitlist'">The bus is full right now, so you're on the waitlist. We'll message you if seats free up, and help you find another way.</template>
            <template v-else-if="form.transport === 'driving'">Thank you for driving! We'll pair you with guests who need a ride and message you the details.</template>
            <template v-else-if="form.wantsPairing">We'll match you with a driver or travel buddy heading your way, and send you their details.</template>
            <template v-else>We can't wait to see you there.</template>
          </p>
          <div class="actions">
            <button class="btn" @click="reset">RSVP for someone else</button>
            <a class="btn solid" :href="waLink" target="_blank" rel="noopener">Share on WhatsApp</a>
          </div>
        </template>

        <!-- network fallback -->
        <template v-else-if="offline">
          <h3>Almost there</h3>
          <p class="sub">We couldn't reach the server, but your details are safe below. Send them to us on WhatsApp and we'll note you down.</p>
          <div class="note" style="white-space:pre-wrap">{{ waText }}</div>
          <div class="actions"><button class="btn" @click="offline = false">← Back</button><a class="btn solid" :href="waLink" target="_blank" rel="noopener">Send via WhatsApp</a></div>
        </template>

        <!-- the form -->
        <template v-else>
          <div class="steps">
            <span class="mono">Step {{ pos + 1 }} of {{ total }}</span>
            <span class="bar"><b :style="{ transform: `scaleX(${(pos + 1) / total})` }" /></span>
          </div>
          <Transition name="slide" mode="out-in">
            <div :key="step">
              <!-- 1 -->
              <div v-if="step === 'who'">
                <h3>First, who are you?</h3>
                <p class="sub">So we know whose name goes on the boarding pass.</p>
                <div class="field"><label for="n">Full name</label><input id="n" v-model="form.name" type="text" autocomplete="name" placeholder="Your name" /></div>
                <div class="two">
                  <div class="field"><label for="p">Phone / WhatsApp</label><input id="p" v-model="form.phone" type="tel" autocomplete="tel" placeholder="+233 …" /></div>
                  <div class="field"><label for="e">Email (optional)</label><input id="e" v-model="form.email" type="email" autocomplete="email" placeholder="you@example.com" /></div>
                </div>
                <div class="field"><span class="lbl">Can you make it?</span>
                  <div class="opts">
                    <button type="button" class="opt" :class="{ on: form.attending }" @click="form.attending = true"><b>Joyfully accepts</b><small>I'll be there.</small></button>
                    <button type="button" class="opt" :class="{ on: !form.attending }" @click="form.attending = false"><b>Regretfully declines</b><small>Sending love from afar.</small></button>
                  </div>
                </div>
                <div v-if="form.attending" class="field"><span class="lbl">How many in your party (including you)?</span>
                  <div class="stepper"><button type="button" aria-label="Fewer" @click="form.party = Math.max(1, form.party - 1)">−</button><b>{{ form.party }}</b><button type="button" aria-label="More" @click="form.party = Math.min(10, form.party + 1)">+</button></div>
                </div>
              </div>

              <!-- 2 -->
              <div v-else-if="step === 'from'">
                <h3>Where are you coming from?</h3>
                <p class="sub">Sandema is far north. This helps us plan the roads.</p>
                <div class="opts">
                  <button v-for="o in origins" :key="o.id" type="button" class="opt" :class="{ on: form.from === o.id }" @click="form.from = o.id"><b>{{ o.t }}</b><small>{{ o.s }}</small></button>
                </div>
                <div v-if="form.from === 'other'" class="field" style="margin-top:1.4rem"><label for="fo">Which town / country?</label><input id="fo" v-model="form.fromOther" type="text" placeholder="e.g. Tamale, Takoradi, London…" /></div>
              </div>

              <!-- 3 -->
              <div v-else-if="step === 'ride'">
                <h3>How are you getting there?</h3>
                <p class="sub">Three ways to reach Sandema. Pick yours.</p>
                <div class="opts one">
                  <button type="button" class="opt" :class="{ on: form.transport === 'bus' }" @click="form.transport = 'bus'">
                    <b>Join the Kumasi bus</b>
                    <small v-if="form.from === 'accra'">Make your own way to Kumasi, then ride with us.</small>
                    <small v-else>Limited seats. {{ seats.left }} of {{ seats.capacity }} left. {{ wedding.bus.fare }}.</small>
                    <small v-if="busFull" class="warn">The bus is full for your party size. Choosing this puts you on the waitlist.</small>
                  </button>
                  <button type="button" class="opt" :class="{ on: form.transport === 'own' }" @click="form.transport = 'own'"><b>I'll cater my own fare</b><small>Public transport, a ride, or a flight to Tamale. I'll handle it.</small></button>
                  <button type="button" class="opt" :class="{ on: form.transport === 'driving' }" @click="form.transport = 'driving'"><b>I'm driving</b><small>I have a car and can take others along.</small></button>
                </div>

                <div v-if="form.transport === 'driving'" style="margin-top:1.6rem">
                  <div class="two">
                    <div class="field"><span class="lbl">Free seats you can offer</span>
                      <div class="stepper"><button type="button" aria-label="Fewer" @click="form.seatsOffered = Math.max(0, form.seatsOffered - 1)">−</button><b>{{ form.seatsOffered }}</b><button type="button" aria-label="More" @click="form.seatsOffered = Math.min(8, form.seatsOffered + 1)">+</button></div>
                    </div>
                    <div class="field"><label for="df">Leaving from</label><input id="df" v-model="form.departFrom" type="text" placeholder="Town you'll set off from" /></div>
                  </div>
                  <p class="note">Seats left over? We'll pair you with a guest who needs a ride and share your number with them.</p>
                </div>
                <div v-if="form.transport === 'own'" style="margin-top:1.6rem">
                  <div class="field"><span class="lbl">Travelling alone?</span>
                    <div class="opts">
                      <button type="button" class="opt" :class="{ on: form.wantsPairing }" @click="form.wantsPairing = true"><b>Pair me up</b><small>Match me with a driver or travel buddy going my way.</small></button>
                      <button type="button" class="opt" :class="{ on: !form.wantsPairing }" @click="form.wantsPairing = false"><b>I've got my crew</b><small>All sorted, thanks.</small></button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 4 -->
              <div v-else>
                <h3>{{ form.attending ? 'A little extra' : 'Leave us a note' }}</h3>
                <p class="sub">Optional, but we love reading these.</p>
                <div v-if="form.attending" class="two">
                  <div class="field"><label for="di">Dietary needs</label><input id="di" v-model="form.diet" type="text" placeholder="Allergies, preferences…" /></div>
                  <div class="field"><label for="so">A song that gets you dancing</label><input id="so" v-model="form.song" type="text" placeholder="Artist – Title" /></div>
                </div>
                <div class="field"><label for="m">Message to the couple</label><textarea id="m" v-model="form.message" placeholder="Advice, wishes, or your best embarrassing story…" /></div>
              </div>

              <p v-if="error" class="err" role="alert">{{ error }}</p>
              <div class="actions">
                <button v-if="pos > 0" type="button" class="btn" @click="back">← Back</button><span v-else />
                <button v-if="step !== 'extra'" type="button" class="btn solid" @click="next">Continue →</button>
                <button v-else type="button" class="btn solid" :disabled="sending" @click="submit">{{ sending ? 'Sending…' : 'Send my RSVP' }}</button>
              </div>
            </div>
          </Transition>
        </template>
      </div>

      <div class="faq">
        <details v-for="f in faq" :key="f.q"><summary>{{ f.q }}</summary><p>{{ f.a }}</p></details>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { wedding, type Origin } from '~~/shared/wedding'

const { seats, refresh } = useSeats()
const root = ref<HTMLElement>()
const card = ref<HTMLElement>()

const form = reactive({
  name: '', phone: '', email: '', attending: true, party: 1,
  from: '' as Origin | '', fromOther: '',
  transport: '' as '' | 'own' | 'bus' | 'driving',
  seatsOffered: 2, departFrom: '', wantsPairing: true,
  diet: '', message: '', song: ''
})
const origins = [
  { id: 'accra', t: 'Accra', s: 'Greater Accra and surroundings' },
  { id: 'kumasi', t: 'Kumasi', s: 'Ashanti and surroundings' },
  { id: 'local', t: 'Sandema / nearby', s: 'Upper East. You’re practically there.' },
  { id: 'other', t: 'Somewhere else', s: 'Another town or country' }
]
const faq = [
  { q: 'Can I bring kids or a plus one?', a: 'Use the party size on the RSVP to tell us who is coming with you. (Placeholder: edit to your actual policy.)' },
  { q: 'Where can I stay in Sandema?', a: 'Accommodation suggestions will be shared with confirmed guests. (Placeholder.)' },
  { q: 'What about gifts?', a: 'Your presence is the gift. If you insist, details will be shared closer to the day. (Placeholder.)' },
  { q: 'The bus is full. Now what?', a: 'Join the waitlist when you RSVP, or tell us you can cater your own fare and ask to be paired with a driver. We’ll help you find a ride.' }
]

const steps = computed(() => (!form.attending ? ['who', 'extra'] : form.from === 'local' ? ['who', 'from', 'extra'] : ['who', 'from', 'ride', 'extra']))
const total = computed(() => steps.value.length)
const pos = ref(0)
const step = computed(() => steps.value[Math.min(pos.value, steps.value.length - 1)])
const error = ref('')
const sending = ref(false)
const offline = ref(false)
const result = ref<{ ref: string; busStatus: string | null } | null>(null)
const busFull = computed(() => form.transport !== 'bus' ? seats.value.left < form.party && form.from !== 'accra' : seats.value.left < form.party)

function validate() {
  error.value = ''
  if (step.value === 'who') {
    if (form.name.trim().length < 2) return (error.value = 'Please tell us your name.'), false
    if (form.phone.replace(/\D/g, '').length < 7) return (error.value = 'We need a phone / WhatsApp number to reach you.'), false
  }
  if (step.value === 'from') {
    if (!form.from) return (error.value = 'Pick where you’re coming from.'), false
    if (form.from === 'other' && !form.fromOther.trim()) return (error.value = 'Which town or country?'), false
  }
  if (step.value === 'ride' && !form.transport) return (error.value = 'Choose how you’ll get there.'), false
  return true
}
const next = () => validate() && pos.value++
const back = () => { error.value = ''; pos.value-- }

const originLabel = computed(() => ({ accra: 'Accra', kumasi: 'Kumasi', local: 'Nearby', other: form.fromOther || 'Elsewhere' }[form.from as string] || 'Home'))
const travelLabel = computed(() => form.from === 'local' ? 'Local' : ({ bus: 'Kumasi bus', own: 'Own fare', driving: `Driving · ${form.seatsOffered} free`, '': '—' }[form.transport]))
const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.date))

const payload = () => ({ ...form, transport: form.attending && form.from !== 'local' ? form.transport || 'none' : 'none' })
const waText = computed(() => [
  `${form.attending ? 'RSVP: YES' : 'RSVP: regrets'} for ${wedding.couple[0]} & ${wedding.couple[1]}'s wedding`,
  `Name: ${form.name}`, `Phone: ${form.phone}`,
  form.attending && `Party: ${form.party}`,
  form.attending && `From: ${originLabel.value}`,
  form.attending && form.from !== 'local' && `Travel: ${travelLabel.value}`,
  form.transport === 'driving' && `Leaving from: ${form.departFrom || '—'}`,
  form.wantsPairing && form.transport === 'own' && 'Please pair me with a driver/travel buddy',
  form.diet && `Diet: ${form.diet}`, form.message && `Message: ${form.message}`
].filter(Boolean).join('\n'))
const waLink = computed(() => `https://wa.me/${wedding.whatsapp}?text=${encodeURIComponent(result.value ? `Hi! I just RSVP'd (ref ${result.value.ref})` : waText.value)}`)

async function submit() {
  if (!validate()) return
  sending.value = true
  error.value = ''
  try {
    const r = await $fetch<{ ref: string; busStatus: string | null }>('/api/rsvp', { method: 'POST', body: payload() })
    result.value = r
    refresh()
    nextTick(() => gsap.from('.pass', { rotateX: -70, y: -40, opacity: 0, transformPerspective: 900, duration: 1.1, ease: 'back.out(1.4)' }))
  } catch (e: any) {
    if (e?.statusCode === 400 || e?.status === 400) error.value = e.statusMessage || e.data?.statusMessage || 'Please check your details.'
    else offline.value = true
  } finally {
    sending.value = false
  }
}
function reset() {
  Object.assign(form, { name: '', phone: '', email: '', attending: true, party: 1, from: '', fromOther: '', transport: '', seatsOffered: 2, departFrom: '', wantsPairing: true, diet: '', message: '', song: '' })
  pos.value = 0
  result.value = null
}

watch(() => form.from, (v) => { if (v === 'local') form.transport = '' })

let ctx: gsap.Context
onMounted(() => {
  refresh()
  ctx = gsap.context(() => {
    revealLines(root.value!.querySelector('h2')!)
    rise('.rsvp-card', '.rsvp-card', 'top 88%')
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>
