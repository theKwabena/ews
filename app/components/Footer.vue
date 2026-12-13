<template>
  <footer id="end" data-scene="footer">
    <p class="big">{{ wedding.couple[0] }}<i>&amp;</i>{{ wedding.couple[1] }}</p>
    <p class="mono">{{ wedding.hashtag }}</p>
    <p class="mono">{{ wedding.venue.town }} · {{ when }}</p>
    <div class="acts">
      <a class="btn solid" :href="share" target="_blank" rel="noopener">Share on WhatsApp</a>
      <button class="btn" @click="top">Back to the top ↑</button>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { wedding } from '~~/shared/wedding'
const when = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.date))
const full = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.date))
const siteUrl = useSiteConfig().url
const share = computed(() => `https://wa.me/?text=${encodeURIComponent(`${wedding.couple[0]} & ${wedding.couple[1]} are getting married on ${full} at ${wedding.venue.name}, ${wedding.venue.town}. Details and RSVP: ${siteUrl}`)}`)
const top = () => scrollTo({ top: 0, behavior: 'smooth' })
</script>
