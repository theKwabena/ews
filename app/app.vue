<template>
  <div>
    <Loom />
    <Cursor />
    <Loader />
    <Nav />
    <main>
      <Hero />
      <div class="strip" aria-hidden="true" />
      <Story />
      <div class="strip" aria-hidden="true" />
      <Details />
      <Journey />
      <Gallery />
      <Rsvp />
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { wedding } from '~~/shared/wedding'

const title = `${wedding.couple[0]} & ${wedding.couple[1]} · 9 January 2027`
const description = 'We are getting married! Saturday 9 January 2027 at Christ The King Parish, Sandema. See the story, plan your journey north and RSVP.'
const alt = 'Two stick figures, one female and one male, sharing a heart. Emma and Suabi, 9 January 2027.'

// This site is for invited guests: keep it out of search engines. Social preview bots (WhatsApp, iMessage,
// Facebook, X...) only read the OG tags and are unaffected by noindex.
useHead({ titleTemplate: '%s' })
useSeoMeta({
  robots: 'noindex, nofollow, noarchive, noimageindex',
  title,
  description,
  ogType: 'website',
  ogTitle: title,
  ogDescription: description,
  ogImage: { url: '/og.jpg', width: 1200, height: 630, type: 'image/jpeg', alt },
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: '/og.jpg',
  twitterImageAlt: alt
})
</script>
