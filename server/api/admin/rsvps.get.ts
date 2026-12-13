import { busSummary, readAll, type Rsvp } from '../../utils/store'

/**
 * Your RSVP dashboard (JSON). Set NUXT_ADMIN_KEY in .env, then open:
 *   /api/admin/rsvps?key=YOUR_KEY
 * Returns every RSVP, bus numbers, and suggested travel pairings
 * (drivers with free seats matched to people who asked to be paired, grouped by origin).
 */
export default defineEventHandler(async (event) => {
  const key = useRuntimeConfig(event).adminKey
  if (!key || getQuery(event).key !== key) throw createError({ statusCode: 401, statusMessage: 'Nope.' })

  const all = await readAll()
  const going = all.filter((r) => r.attending)
  const drivers = going.filter((r) => r.transport === 'driving' && r.seatsOffered > 0)
  const seekers = going.filter((r) => r.wantsPairing)

  const pairings: { driver: string; phone: string; from: string; seatsLeft: number; passengers: { name: string; phone: string; party: number }[] }[] = []
  const unmatched: Rsvp[] = []
  const place = (r: Rsvp) => (r.from === 'other' ? r.fromOther.toLowerCase() : r.from)

  const pool = drivers.map((d) => ({ d, left: d.seatsOffered, passengers: [] as { name: string; phone: string; party: number }[] }))
  for (const s of seekers) {
    const slot = pool.find((p) => p.left >= s.party && place(p.d) === place(s)) || pool.find((p) => p.left >= s.party)
    if (slot) {
      slot.left -= s.party
      slot.passengers.push({ name: s.name, phone: s.phone, party: s.party })
    } else unmatched.push(s)
  }
  for (const p of pool) pairings.push({ driver: p.d.name, phone: p.d.phone, from: p.d.departFrom || place(p.d), seatsLeft: p.left, passengers: p.passengers })

  return {
    totals: {
      responses: all.length,
      attending: going.length,
      guests: going.reduce((n, r) => n + r.party, 0),
      declined: all.length - going.length,
      byOrigin: going.reduce<Record<string, number>>((m, r) => ((m[r.from] = (m[r.from] || 0) + r.party), m), {})
    },
    bus: { ...busSummary(all), waitlist: going.filter((r) => r.busStatus === 'waitlist').map((r) => ({ name: r.name, phone: r.phone, party: r.party })) },
    pairings,
    unmatched: unmatched.map((r) => ({ name: r.name, phone: r.phone, from: place(r), party: r.party })),
    rsvps: all
  }
})
