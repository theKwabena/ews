<template>
  <section id="rsvp" ref="root" class="block" data-mood="paper">
    <div class="wrap">
      <header class="sec-head">
        <p class="mono"><span>The register</span><i /></p>
        <h2 class="split">Will you <em>be there?</em></h2>
        <p class="lead">RSVP is a WhatsApp chat with one of us, a real person, so we can sort out anything with you directly: the bus, the trotro from Navrongo, a place to stay.</p>
      </header>

      <div ref="card" class="rsvp-card">
        <template v-if="!sent">
          <h3>Two things, and you're done</h3>
          <p class="sub">We'll open WhatsApp with a message that starts with your name and where you're travelling from. Add anything else you like before you send it.</p>

          <div class="field"><label for="n">Your name</label><input id="n" v-model="name" type="text" autocomplete="name" placeholder="e.g. Ama Mensah" @keydown.enter.prevent="send(0)" /></div>

          <div class="field"><span class="lbl">Travelling from</span>
            <div class="opts">
              <button v-for="o in origins" :key="o.id" type="button" class="opt" :class="{ on: from === o.id }" :aria-pressed="from === o.id" @click="from = o.id"><b>{{ o.t }}</b><small>{{ o.s }}</small></button>
            </div>
          </div>
          <div v-if="from === 'other'" class="field"><label for="o">Which town or country?</label><input id="o" v-model="fromOther" type="text" placeholder="e.g. Tamale, or London" @keydown.enter.prevent="send(0)" /></div>

          <div class="field"><span class="lbl">Can you make it?</span>
            <div class="opts">
              <button type="button" class="opt" :class="{ on: coming }" :aria-pressed="coming" @click="coming = true"><b>Joyfully accepts</b><small>I'll be there.</small></button>
              <button type="button" class="opt" :class="{ on: !coming }" :aria-pressed="!coming" @click="coming = false"><b>Regretfully declines</b><small>Sending love from afar.</small></button>
            </div>
          </div>

          <p v-if="error" class="err" role="alert">{{ error }}</p>
          <div class="actions rsvp-wa">
            <button type="button" class="btn solid" @click="send(0)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" /></svg>RSVP on WhatsApp</button>
            <span class="rsvp-or">or <a href="#" @click.prevent="send(1)">message {{ wedding.rsvpContacts[1].label }}</a></span>
          </div>
        </template>

        <template v-else>
          <h3>{{ coming ? 'See you in Sandema' : "We'll miss you" }}</h3>
          <p class="sub">WhatsApp should have opened with your message to {{ contact.label }}. Press send there and we'll take it from that chat. If it didn't open, message or call {{ contact.label }} directly.</p>
          <div class="note rsvp-msg">{{ text }}</div>
          <div class="actions">
            <a class="btn solid" :href="link" target="_blank" rel="noopener">Open WhatsApp again</a>
            <button type="button" class="btn" @click="sent = false">RSVP for someone else</button>
          </div>
        </template>
      </div>

      <div class="faq">
        <details v-for="f in faq" :key="f.q"><summary>{{ f.q }}</summary><p>{{ f.a }}</p></details>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * RSVP = a WhatsApp chat with a real person (the numbers on the flyer). We only ask for a name and
 * where the guest is travelling from, and open WhatsApp with a message that starts with both,
 * so whoever picks up can sort out the bus, the trotro and a room in the same chat. Nothing is stored.
 */
import { gsap } from 'gsap'
import { wedding } from '~~/shared/wedding'

const root = ref<HTMLElement>()
const name = ref('')
const from = ref<'' | 'accra' | 'kumasi' | 'local' | 'other'>('')
const fromOther = ref('')
const coming = ref(true)
const error = ref('')
const sent = ref(false)
const which = ref(0)

const origins = [
  { id: 'accra', t: 'Accra', s: 'OA has a direct bus to Sandema' },
  { id: 'kumasi', t: 'Kumasi', s: 'OA night bus to Navrongo, then a Sandema car' },
  { id: 'local', t: 'Sandema / nearby', s: 'Upper East. You’re practically there.' },
  { id: 'other', t: 'Somewhere else', s: 'Another town or country' }
] as const
const faq = [
  { q: 'How do I book the bus?', a: 'Call OA Travel & Tours, ideally a day before. From Kumasi the bus leaves at 9 pm every night; from Accra there is a direct bus to Sandema. The details are in "The road to Sandema" above, and we can help in the WhatsApp chat.' },
  { q: 'Where can I stay in Sandema?', a: wedding.travel.stay },
  { q: 'Can I come a day early?', a: wedding.travel.holiday },
  { q: 'Can I bring someone?', a: 'Tell us in the chat who is coming with you.' }
]

const place = computed(() => from.value === 'other' ? fromOther.value.trim() : ({ accra: 'Accra', kumasi: 'Kumasi', local: 'Sandema / nearby', '': '' }[from.value]))
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(wedding.date))
const couple = `${wedding.couple[0]} & ${wedding.couple[1]}`
// plain ASCII so it survives every phone's WhatsApp
const text = computed(() => coming.value
  ? `Hello! I'm ${name.value.trim()}, travelling from ${place.value}. RSVP: I'll be at ${couple}'s wedding on ${day} in Sandema.`
  : `Hello! I'm ${name.value.trim()}, from ${place.value}. RSVP: sadly I can't make ${couple}'s wedding on ${day}, but I'm sending love.`)
const contact = computed(() => wedding.rsvpContacts[which.value])
const link = computed(() => `https://wa.me/${contact.value.wa}?text=${encodeURIComponent(text.value)}`)

function send(i: number) {
  error.value = ''
  if (name.value.trim().length < 2) return (error.value = 'Please tell us your name.')
  if (!from.value) return (error.value = 'Where are you travelling from?')
  if (from.value === 'other' && !fromOther.value.trim()) return (error.value = 'Which town or country are you travelling from?')
  which.value = i
  window.open(link.value, '_blank', 'noopener')
  sent.value = true
}

let ctx: gsap.Context
onMounted(() => {
  ctx = gsap.context(() => {
    revealLines(root.value!.querySelector('h2')!)
    rise('.rsvp-card', '.rsvp-card', 'top 88%')
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>
