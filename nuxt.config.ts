// https://nuxt.com/docs/api/configuration/nuxt-config
// Absolute URLs are required by link-preview crawlers. Override with SITE_URL if the domain changes.
const SITE = (process.env.SITE_URL || 'https://ews.ab-tt.com').replace(/\/$/, '')
const DESC = 'Saturday 9 January 2027, Christ The King Parish, Sandema. Our story, the road north and RSVP.'
// /rsvp opens WhatsApp to the RSVP coordinator (number from shared/wedding.ts) with a general message
import { wedding } from './shared/wedding'
const rsvpLink = `https://wa.me/${wedding.rsvp.wa}?text=${encodeURIComponent(`Hello! I'd like to RSVP for ${wedding.couple[0]} & ${wedding.couple[1]}'s wedding on 9 January in Sandema.`)}`
export default defineNuxtConfig({
  modules: ['nuxt-seo-utils'],
  // nuxt-site-config: the one place the canonical URL and site name live. Everything else resolves absolute URLs from it.
  site: { url: SITE, name: 'Emma and Suabi', description: DESC, defaultLocale: 'en' },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  vite: {
    server: { allowedHosts: ['dev.ab-tt.com', 'ews.ab-tt.com'] },
    optimizeDeps: { include: ['gsap', 'gsap/ScrollTrigger', 'gsap/ScrollSmoother', 'gsap/SplitText', 'gsap/MotionPathPlugin', 'three'] },
    plugins: [
      {
        // Dev only. Behind a CDN (dev.ab-tt.com is proxied by Cloudflare) the dev server's files must never be cached:
        // Vite serves the same CSS URL as a stylesheet *and* as a JS module, and a cached copy of one breaks the other.
        name: 'dev-no-cdn-cache',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((_req, res, next) => {
            const set = res.setHeader.bind(res)
            res.setHeader = ((k: string, v: any) => set(k, k.toLowerCase() === 'cache-control' ? 'no-store' : v)) as typeof res.setHeader
            set('Cache-Control', 'no-store')
            set('CDN-Cache-Control', 'no-store')
            set('Cloudflare-CDN-Cache-Control', 'no-store')
            next()
          })
        }
      }
    ]
  },
  // Server-render (and prerender) the page so link-preview crawlers get the OG tags. The WebGL sky is client-only.
  ssr: true,
  routeRules: {
    // header only on the page itself: the share image and robots.txt must stay plain for preview bots
    '/': { prerender: true, headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' } },
    // ews.ab-tt.com/rsvp -> straight into WhatsApp with the RSVP coordinator, a general message pre-filled
    '/rsvp': { redirect: { to: rsvpLink, statusCode: 302 } }
  },
  css: ['~/assets/css/main.css', '~/assets/css/experience.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1d1030' }
      ],
      link: [
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=DM+Mono:wght@400;500&family=Pinyon+Script&family=Caveat:wght@500;600&family=Homemade+Apple&display=swap'
        }
      ]
    }
  }
})
