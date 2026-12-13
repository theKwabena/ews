import { promises as fs } from 'node:fs'
import { dirname, join } from 'node:path'
import { wedding } from '~~/shared/wedding'

export interface Rsvp {
  ref: string
  createdAt: string
  name: string
  phone: string
  email: string
  attending: boolean
  party: number
  from: 'accra' | 'kumasi' | 'local' | 'other'
  fromOther: string
  transport: 'own' | 'bus' | 'driving' | 'none'
  busStatus: 'confirmed' | 'waitlist' | null
  seatsOffered: number
  departFrom: string
  wantsPairing: boolean
  diet: string
  message: string
  song: string
}

const FILE = join(process.cwd(), '.data', 'rsvps.json')
let queue: Promise<unknown> = Promise.resolve()

export async function readAll(): Promise<Rsvp[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'))
  } catch {
    return []
  }
}

/** Serialises read-modify-write so two simultaneous RSVPs never clobber each other. */
export function mutate<T>(fn: (all: Rsvp[]) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const all = await readAll()
    const result = await fn(all)
    await fs.mkdir(dirname(FILE), { recursive: true })
    await fs.writeFile(FILE, JSON.stringify(all, null, 2))
    return result
  })
  queue = run.catch(() => {})
  return run
}

export function busTaken(all: Rsvp[]) {
  return all
    .filter((r) => r.attending && r.transport === 'bus' && r.busStatus === 'confirmed')
    .reduce((n, r) => n + r.party, 0)
}

export function busSummary(all: Rsvp[]) {
  const capacity = wedding.bus.capacity
  const taken = busTaken(all)
  return { capacity, taken, left: Math.max(0, capacity - taken) }
}
