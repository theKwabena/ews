import { randomBytes } from 'node:crypto'
import { busSummary, mutate, type Rsvp } from '../utils/store'

const clean = (v: unknown, max = 300) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max)
const origins = ['accra', 'kumasi', 'local', 'other']
const modes = ['own', 'bus', 'driving', 'none']

export default defineEventHandler(async (event) => {
  const b = await readBody(event)
  const name = clean(b?.name, 120)
  const phone = clean(b?.phone, 40)
  if (name.length < 2) throw createError({ statusCode: 400, statusMessage: 'Please tell us your name.' })
  if (phone.replace(/\D/g, '').length < 7) throw createError({ statusCode: 400, statusMessage: 'We need a phone / WhatsApp number to reach you.' })

  const attending = !!b?.attending
  const from = origins.includes(b?.from) ? b.from : 'other'
  let transport = modes.includes(b?.transport) ? b.transport : 'none'
  if (!attending || from === 'local') transport = 'none'

  const party = Math.min(10, Math.max(1, Math.floor(Number(b?.party) || 1)))

  const result = await mutate((all) => {
    let busStatus: Rsvp['busStatus'] = null
    if (attending && transport === 'bus') {
      busStatus = busSummary(all).left >= party ? 'confirmed' : 'waitlist'
    }
    const rsvp: Rsvp = {
      ref: randomBytes(3).toString('hex').toUpperCase(),
      createdAt: new Date().toISOString(),
      name,
      phone,
      email: clean(b?.email, 120),
      attending,
      party: attending ? party : 0,
      from,
      fromOther: clean(b?.fromOther, 80),
      transport,
      busStatus,
      seatsOffered: transport === 'driving' ? Math.min(8, Math.max(0, Math.floor(Number(b?.seatsOffered) || 0))) : 0,
      departFrom: clean(b?.departFrom, 80),
      wantsPairing: attending && transport === 'own' && !!b?.wantsPairing,
      diet: clean(b?.diet, 200),
      message: clean(b?.message, 600),
      song: clean(b?.song, 120)
    }
    all.push(rsvp)
    return { ref: rsvp.ref, busStatus, seats: busSummary(all) }
  })
  return result
})
