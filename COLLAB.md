# COLLAB.md — Wedding Website: Brief, Specs & Decisions

Shared context for anyone (human or AI) working on this project.

---

## 1. The original brief (verbatim)

> So I want an outstanding awesome website for my wedding, it should be so totally awesome, it should highlight our journey. Use threejs, gsap, etc etc, make an extermeley intereative nice website for the wedding,n for dates and stuff you need put placeholders, for images use samples. I met my dearest in year 3 of uni. I texted her for some notes on a lecture and asks if she even understood what they said and we laughed, she shared the notes with me and it was more of constant comms and texting about studies, class etc etc and we fell in love.That was 2021. We are marrying in 2026. In 2022, we graduated, she lives far away and I also do, we thought that was it for us, but I got to do my nss at a different place and gave up a teaching assistant slot, that slot was given to her so we were back for a year, after my job employed me and she also did her masters degree, more of the universe brining us back together each time. Be very creative about this. Also the journey to where the wedding is is very far, I have people in Accra and Kumasi and thw wedding is in Sandema, so rsvp should indicate where they are comign from, if they would cater their own fare, or join the bus from Kumasi which is limited, if they are driving or coming alone, they can indicate so we can also pair them with someone. Please this should be very creative and nice and crazy. Wedding colors are purple, lavender and baby pink but don't restrict yourself to it.

## 2. Requirements extracted from the brief

| # | Requirement |
|---|-------------|
| 1 | Outstanding, extremely interactive, creative ("crazy") wedding website |
| 2 | Must use **Three.js** and **GSAP** (plus whatever else helps) |
| 3 | Highlight the couple's **journey** (timeline below) |
| 4 | Dates and similar details are **placeholders** |
| 5 | Images are **sample** images |
| 6 | Colours: **purple, lavender, baby pink** (not restricted to them) |
| 7 | Wedding is in **Sandema** (far north, Upper East, Ghana); guests are mainly in **Accra** and **Kumasi** |
| 8 | **RSVP** must capture: where guests come from; whether they cater their own fare or join the **limited Kumasi bus**; whether they are driving or coming alone; enough info to **pair people up** |

## 3. The love story (source of truth for content)

1. **2021 (year 3 of uni)** — He texted her for lecture notes and asked if she even understood what the lecturer said. They laughed. She shared the notes. Constant texting about studies and class followed, and they fell in love.
2. **2022** — They graduated. She lives far away; so does he. They thought that was it.
3. **NSS** — He was posted elsewhere and gave up a teaching assistant slot. That slot was given to her, so they were back together for a year.
4. **After** — His job employed him; she did her master's degree. The universe kept bringing them back together.
5. **2026** — The wedding.

## 4. Concept

**"Written in the Stars — two orbits, one universe."** A fixed 3D galaxy sits behind the page. The couple are two glowing orbs (lavender and baby pink). Scrolling drives them through the story: close in 2021, far apart in 2022, drawn back together at NSS and again later, merging into a pulsing particle heart for 2026.

## 5. Tech stack

- **Nuxt 4** (Vue 3), SPA mode (`ssr: false`) plus Nitro server routes
- **Three.js**: custom shaders, additive-blended starfield, bloom post-processing
- **GSAP** + ScrollTrigger: scroll choreography, count-ups, tilt, bursts
- Plain CSS (`app/assets/css/main.css`), Google Fonts (Cormorant Garamond, Pinyon Script, Outfit)
- Images: `picsum.photos` samples (replace with real photos)

## 6. Site specs

### Experience
- **Loader / "Enter our universe"** gate, then hero intro animation
- **Custom cursor** with sparkle trail and click bursts (tap bursts on touch)
- **Nav** with section links, RSVP button, and a side progress rail
- **Hero**: animated names (letters hop on hover), tagline, date, live countdown
- **Story chapters** (each is a scroll "keyframe" for the 3D scene):
  - Prologue: words light up on scroll
  - 2021: animated chat of the lecture-notes text; visitors can reply with quick-reply chips
  - Falling: floating message chips ("Did you eat?")
  - 2022: **"Close the gap"** slider that pulls the 3D orbs together, then snaps back
  - NSS plot twist: clickable **TA slot ticket** passed from him to her
  - Job and master's: flip cards
  - 2026: count-up stats and a "make the universe sparkle" button that flares the scene
- **The Day**: venue, schedule timeline, dress code, copyable colour swatches, add-to-calendar (.ics)
- **The Road to Sandema**: animated route map (Accra → Kumasi → Sandema), a bus moving on scroll, origin tabs (Accra / Kumasi / Driving), live bus-seat meter
- **Gallery**: masonry of sample photos, 3D tilt, lightbox with keyboard nav
- **RSVP**, FAQ and footer

### RSVP flow (4 steps)
1. **Who**: name, phone/WhatsApp (required), email (optional), attending or not, party size
2. **From**: Accra / Kumasi / Sandema-nearby / elsewhere (free text)
3. **Ride** (skipped for locals and decliners):
   - 🚌 **Join the Kumasi bus**: limited seats; Accra guests make their own way to Kumasi
   - 🎫 **Cater my own fare**: plus "pair me up with a driver/travel buddy" or "I've got my crew"
   - 🚗 **Driving**: seats offered and departure town
4. **Extras**: dietary needs, song request, message to the couple

Behaviour:
- Bus is capacity-limited. Once full, new bus requests are put on a **waitlist** automatically.
- Success shows a **boarding pass** with a reference code.
- If the API is unreachable, a prefilled **WhatsApp** message fallback is shown.

### Backend (Nitro)
| Route | Purpose |
|-------|---------|
| `POST /api/rsvp` | Validate and store an RSVP; returns ref code and bus status |
| `GET /api/seats` | `{ capacity, taken, left }` for the bus meter |
| `GET /api/admin/rsvps?key=…` | All RSVPs, totals, waitlist, suggested driver↔passenger **pairings** (needs `NUXT_ADMIN_KEY`) |

Storage: `.data/rsvps.json` (git-ignored). Writes are serialised to avoid race conditions.

## 7. File map

```
nuxt.config.ts                  Nuxt config (fonts, runtimeConfig, Vite allowedHosts)
shared/wedding.ts               ✦ ALL personal details/placeholders live here
server/api/…                    rsvp.post.ts, seats.get.ts, admin/rsvps.get.ts
server/utils/store.ts           JSON file store + bus maths
app/app.vue                     Page composition
app/assets/css/main.css         All styling
app/composables/useUniverse.ts  Scene keyframes per section, shared state, seat fetching
app/plugins/gsap.client.ts      Registers ScrollTrigger
app/components/
  Universe.client.vue           Three.js scene (stars, orbs, trails, thread, heart, bloom)
  Cursor.client.vue  Loader.vue  Nav.vue  Hero.vue  Story.vue
  Details.vue  Journey.vue  Gallery.vue  Rsvp.vue  Footer.vue
```

## 8. Placeholders to replace

- Names: `Kwame` / `Ama` (placeholders), hashtag
- Date: `2026-12-19T10:00:00Z`, schedule times
- Venue name, map link
- Bus: capacity (45), pickup point, departure, fare
- WhatsApp number (`233000000000`)
- Sample gallery photos and captions (`Gallery.vue`)
- Chat dialogue (`Story.vue`) is a dramatisation; edit to real words
- FAQ answers (`Rsvp.vue`); map distances and route are approximate/illustrative

## 9. Decisions log

- Built with Nuxt 4 because the folder was already a Nuxt starter.
- SPA mode, since the site is WebGL-first.
- RSVPs are stored in a local JSON file via Nitro, so a **Node host** is needed for persistence. Static hosting falls back to WhatsApp.
- Dev server host allow-listing: `dev.ab-tt.com` is allowed via `vite.server.allowedHosts` in `nuxt.config.ts` (there is no standalone `vite.config.js`). Restart `npm run dev` after changing it.

## 10. Status and known gaps

- ✅ Production build passes; RSVP API, seat counting, waitlist and pairing logic tested with real requests.
- ⚠️ **Not yet verified visually in a browser**: 3D scene, animations, mobile layout and bloom performance need a human look.
- Nothing committed to git yet.

## 11. Run it

```bash
npm install
npm run dev                          # http://localhost:3000
NUXT_ADMIN_KEY=secret npm run build  # then: node .output/server/index.mjs
# admin view: /api/admin/rsvps?key=secret
```
