<template>
  <section id="gallery" ref="root" class="block" data-scene="gallery">
    <div class="wrap">
      <header class="sec-head">
        <p class="mono"><span>Photographs</span><i /></p>
        <h2 class="split">Prints from <em>the drawer</em></h2>
        <p class="lead">Sample photos for now. Swap in your own in <b>app/components/Gallery.vue</b>.</p>
      </header>
    </div>
    <div ref="table" class="table">
      <figure v-for="(p, i) in photos" :key="p.seed" ref="prints" class="print" :aria-label="p.cap">
        <i class="tape" />
        <div class="img" :style="{ aspectRatio: `600 / ${p.h}` }"><img :src="`https://picsum.photos/seed/${p.seed}/600/${p.h}`" :alt="p.cap" loading="lazy" draggable="false" /></div>
        <figcaption><span class="script">{{ p.cap }}</span><span class="mono">{{ p.when }}</span></figcaption>
      </figure>
    </div>
    <p class="mono hint">Drag the prints around. Click one to look closer.</p>

    <Teleport to="body">
      <div v-if="open !== null" class="lightbox" role="dialog" aria-modal="true" @click.self="open = null">
        <button class="x" aria-label="Close" @click="open = null">×</button>
        <button class="nav-b prev" aria-label="Previous" @click="step(-1)">‹</button>
        <figure :key="open">
          <img :src="`https://picsum.photos/seed/${photos[open].seed}/1000/${Math.round(photos[open].h * 1.6)}`" :alt="photos[open].cap" />
          <figcaption><span class="script">{{ photos[open].cap }}</span><span class="mono">{{ photos[open].when }}</span></figcaption>
        </figure>
        <button class="nav-b next" aria-label="Next" @click="step(1)">›</button>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'

const photos = [
  { seed: 'lav1', h: 780, cap: 'The library, again', when: '2021 · placeholder' },
  { seed: 'rose2', h: 520, cap: 'Study date no. 1', when: '2021 · placeholder' },
  { seed: 'dusk3', h: 680, cap: 'Matching tired faces', when: '2021 · placeholder' },
  { seed: 'orbit4', h: 600, cap: 'Graduation day', when: '2022 · placeholder' },
  { seed: 'north5', h: 800, cap: 'Long walks, long distance', when: '2022 · placeholder' },
  { seed: 'ta6', h: 540, cap: 'Back together', when: 'NSS year · placeholder' },
  { seed: 'ring7', h: 700, cap: 'Her master’s', when: '2024 · placeholder' },
  { seed: 'star8', h: 600, cap: 'The yes', when: 'Engagement · placeholder' }
]
const root = ref<HTMLElement>()
const table = ref<HTMLElement>()
const prints = ref<HTMLElement[]>([])
const open = ref<number | null>(null)
const step = (n: number) => (open.value = ((open.value ?? 0) + n + photos.length) % photos.length)

let z = 10
const seeded = (i: number) => { const s = Math.sin(i * 91.7) * 10000; return s - Math.floor(s) }
const touched = new Set<HTMLElement>()

function layout(first = false) {
  const t = table.value!
  const w = t.clientWidth
  const cols = w > 900 ? 4 : 2
  const cell = w / cols
  const pw = Math.min(280, cell - 28)
  const rows = Math.ceil(photos.length / cols)
  const cellH = pw * 1.42 + 70
  t.style.height = `${rows * cellH + 60}px`
  prints.value.forEach((el, i) => {
    el.style.width = `${pw}px`
    if (touched.has(el)) return // don't undo a print the guest has moved
    const col = i % cols, row = Math.floor(i / cols)
    const x = col * cell + (cell - pw) / 2 + (seeded(i) - 0.5) * 36
    const y = row * cellH + 30 + (seeded(i + 40) - 0.5) * 40
    gsap.set(el, { x, y, rotation: (seeded(i + 9) - 0.5) * 9, zIndex: i })
  })
  if (!first) prints.value.forEach((el) => Draggable.get(el)?.update())
}

let ctx: gsap.Context
const onResize = () => layout()
const key = (e: KeyboardEvent) => {
  if (open.value === null) return
  if (e.key === 'Escape') open.value = null
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
onMounted(() => {
  addEventListener('resize', onResize)
  addEventListener('keydown', key)
  ctx = gsap.context(() => {
    revealLines(root.value!.querySelector('h2')!)
    layout(true)
    prints.value.forEach((el, i) => {
      Draggable.create(el, {
        type: 'x,y',
        bounds: table.value!,
        minimumMovement: 4,
        onPress() { touched.add(el); gsap.to(el, { scale: 1.05, zIndex: ++z, duration: 0.25, ease: 'power2.out' }) },
        onRelease() { gsap.to(el, { scale: 1, duration: 0.4, ease: 'power2.out' }) },
        onClick() { open.value = i }
      })
    })
    gsap.from(prints.value, {
      y: '-=140', opacity: 0, rotation: () => gsap.utils.random(-14, 14), duration: 1, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: table.value!, start: 'top 80%', once: true }
    })
    rise('#gallery .hint', '#gallery .hint', 'top 95%')
  }, root.value!)
})
onBeforeUnmount(() => {
  removeEventListener('resize', onResize)
  removeEventListener('keydown', key)
  prints.value.forEach((el) => Draggable.get(el)?.kill())
  ctx?.revert()
})
</script>
