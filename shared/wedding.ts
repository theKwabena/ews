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
  // RSVP is a WhatsApp chat with a real person (the numbers on the printed flyer).
  // The first is the main one; the message opens with the guest's name and where they're travelling from.
  rsvpContacts: [
    { wa: '233544715161', label: '054 471 5161' },
    { wa: '233206278706', label: '020 627 8706' }
  ],
  // How to get there, as advised by the couple.
  travel: {
    operator: 'OA Travel & Tours',
    holiday: 'Thursday 7 January is a public holiday (Constitution Day). If you want a day to rest before the wedding, travel up on Thursday.',
    routes: [
      {
        from: 'Kumasi',
        steps: [
          'Take the OA Travel & Tours bus. It leaves every night at 9 pm. Call to book, ideally a day before.',
          'It stops at Tamale and Bolgatanga, and its last stop is Navrongo, around 10 to 10:30 am. Most passengers get off before Navrongo, so the last stretch is quiet.',
          'At Navrongo, take a Sandema car: an ordinary trotro that loads at the station.'
        ]
      },
      {
        from: 'Accra',
        steps: [
          'OA Travel & Tours runs a direct bus from Accra to Sandema, no changing buses. It comes up through Kumasi.',
          'It gets in later than the Kumasi bus, so plan your arrival day with that in mind.'
        ]
      }
    ],
    road: 'The road from Kumasi to Navrongo is very good, no potholes: you basically sleep, wake up, and you are there. There are a lot of police checkpoints, usually 2 to 3 minutes each, mostly ID checks, so keep your ID handy.',
    stay: 'Sandema has affordable rest houses and guest houses. Ask us when you message and we will point you to one.'
  },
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
