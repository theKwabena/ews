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
const description = 'Saturday 9 January 2027, Christ The King Parish, Sandema. Our story, the road north and RSVP.'
// Share-card text is plain ASCII on purpose: no "&" or "·" for strict link-preview parsers (WhatsApp, iMessage) to trip on.
const shareTitle = `${wedding.couple[0]} and ${wedding.couple[1]} are getting married`
// Crawlers (WhatsApp especially) ignore relative image URLs, so build the absolute one ourselves,
// in dev, in the prerender and in production alike.
const site = useSiteConfig().url.replace(/\/$/, '')
const image = `${site}/og.jpg`
const alt = 'Two stick figures, one female and one male, sharing a heart. Emma and Suabi, 9 January 2027.'

// This site is for invited guests: keep it out of search engines. Social preview bots (WhatsApp, iMessage,
// Facebook, X...) only read the OG tags and are unaffected by noindex.
useHead({ titleTemplate: '%s', link: [{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }] })
useSeoMeta({
  robots: 'noindex, nofollow, noarchive, noimageindex',
  title,
  description,
  ogType: 'website',
  ogUrl: `${site}/`,
  ogTitle: shareTitle,
  ogDescription: description,
  ogImage: { url: image, width: 1200, height: 630, type: 'image/jpeg', alt },
  twitterCard: 'summary_large_image',
  twitterTitle: shareTitle,
  twitterDescription: description,
  twitterImage: image,
  twitterImageAlt: alt
})
</script>
