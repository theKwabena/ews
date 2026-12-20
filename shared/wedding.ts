/**
 * ✦ EDIT ME ✦
 * Everything personal lives here. Replace the placeholders and the whole site updates.
 */
export const wedding = {
  bride: 'Suabi',
  groom: 'Emma',
  // display order on the site (Emma & Suabi)
  couple: ['Emma', 'Suabi'],
  // as on the printed flyer: "The families of Abbey and Abakisi invite you…"
  families: ['Abbey', 'Abakisi'],
  hashtag: '#EmmaAndSuabi', // placeholder
  // Ghana is on GMT (UTC+0). Saturday 9 January 2027, 10:00 AM (as on the flyer).
  date: '2027-01-09T10:00:00Z',
  yearMet: 2021,
  venue: {
    name: 'Christ The King Parish',
    town: 'Sandema',
    region: 'Upper East Region, Ghana',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Christ+The+King+Parish,+Sandema,+Ghana'
  },
  bus: {
    capacity: 45, // placeholder: seats on the Kumasi bus
    pickup: 'Kumasi · pickup point TBA',
    departure: 'Friday 8 Jan · 05:00 AM (placeholder)',
    fare: 'GH₵ 000 per seat (placeholder)'
  },
  whatsapp: '233000000000', // placeholder number, digits only, with country code
  dressCode: 'Traditional or formal, both are welcome. Wear our colours if you like: purple, lavender and baby pink.',
  schedule: [
    { time: '09:00', title: 'Guests arrive', note: 'Find a seat, find a fan, find your people.' },
    { time: '10:00', title: 'The ceremony', note: 'The part where we say “I do”.' },
    { time: '12:00', title: 'Photographs', note: 'Family first, then everyone else.' },
    { time: '14:00', title: 'Reception', note: 'Food, speeches, music.' },
    { time: '19:00', title: 'Dancing', note: 'Sandema skies are unreal. Bring your dancing shoes.' }
  ],
  // The wedding colours. Shades are our pick: swap the hex codes once the tailors confirm.
  palette: [
    { name: 'Purple', hex: '#6b3aa0' },
    { name: 'Lavender', hex: '#c9b6e8' },
    { name: 'Baby pink', hex: '#f6c3d6' },
    { name: 'Deep plum', hex: '#2b1745' }
  ]
} as const

export type Origin = 'accra' | 'kumasi' | 'local' | 'other'
