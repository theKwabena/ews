<template>
  <ClientOnly>
    <FilmPlayer />
    <template #fallback>
      <div class="xp-ssr">
        <p class="mono">Emma and Suabi</p>
        <h1>Our story, in three minutes.</h1>
        <!-- plain text only inside noscript: element children here cause a hydration mismatch -->
        <noscript>This film needs JavaScript.</noscript>
        <p><a href="/">Back to the invitation</a></p>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
useHead({ titleTemplate: '%s' })
useSeoMeta({
  title: 'Our story, in three minutes · Emma and Suabi',
  description: 'A little film about how we got here. Best with headphones.'
})
</script>

<style>
.xp-ssr { position: fixed; inset: 0; display: grid; place-content: center; text-align: center; background: #f3edf9; color: #2b1745; gap: 0.6rem; padding: 2rem; }
.xp-ssr h1 { font-size: clamp(2rem, 6vw, 3.4rem); font-style: italic; }
</style>
