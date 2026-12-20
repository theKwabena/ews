/**
 * Field notes for the road map. Tap a town, read a little about it.
 * Sources: Wikipedia (Techiman, Sandema, Builsa, Fiok festival, Ghanaian smock, Damba),
 * Visit Ghana (Upper East), Wikitravel and Wikivoyage (Bolgatanga), and common local knowledge.
 * `x`/`y` are positions on the 320x470 map in Journey.vue.
 */
export type Note = { k: 'See' | 'Eat' | 'Buy' | 'Know' | 'Do'; t: string }
export type Town = {
  id: string
  name: string
  x: number
  y: number
  left?: boolean
  sub?: string
  tag: string
  notes: Note[]
}

export const towns: Town[] = [
  {
    id: 'accra', name: 'Accra', x: 241, y: 420, tag: 'Where a lot of you start.',
    notes: [
      { k: 'See', t: 'Black Star Square and the Independence Arch, built by the sea after independence in 1957.' },
      { k: 'See', t: 'Jamestown, with its old lighthouse and the fishing harbour below it.' },
      { k: 'Buy', t: 'Makola Market for cloth, beads, spices and everything you forgot to pack.' },
      { k: 'Eat', t: 'Waakye with all the trimmings, or kenkey with fried fish.' }
    ]
  },
  {
    id: 'kumasi', name: 'Kumasi', x: 98, y: 342, left: true, sub: 'OA bus, 9 pm nightly', tag: 'The Garden City, and our bus stop.',
    notes: [
      { k: 'See', t: 'Manhyia Palace Museum, home of the Asantehene and the story of the Asante kingdom.' },
      { k: 'Buy', t: 'Kejetia, one of the biggest open-air markets in West Africa. Go with a guide and a good pair of shoes.' },
      { k: 'Know', t: 'Bonwire, a short drive away, is the village that made kente famous.' },
      { k: 'Eat', t: 'Fufu with light soup, the way it is meant to be eaten.' }
    ]
  },
  {
    id: 'techiman', name: 'Techiman', x: 67, y: 277, tag: 'The food basket of Ghana.',
    notes: [
      { k: 'See', t: 'Techiman Market, one of the largest food markets in West Africa, where trucks of yam, maize and plantain roll in daily.' },
      { k: 'Know', t: 'Roads from Kumasi, Sunyani, Wenchi and Kintampo all meet here, so almost everyone going north passes through.' },
      { k: 'Know', t: 'A big share of Ghana’s maize trade is settled in this market.' },
      { k: 'Buy', t: 'Garden eggs, cashews and kola nuts, straight from the people who grew them.' }
    ]
  },
  {
    id: 'kintampo', name: 'Kintampo', x: 122, y: 218, tag: 'The middle of the map.',
    notes: [
      { k: 'Know', t: 'Kintampo is often described as sitting at the geographic centre of Ghana. Half the road is behind you.' },
      { k: 'See', t: 'The Kintampo waterfalls, a good place to stretch your legs and cool off.' },
      { k: 'Buy', t: 'Buses stop here and hawkers meet them at the windows with oranges, plantain chips and cold water.' }
    ]
  },
  {
    id: 'tamale', name: 'Tamale', x: 176, y: 146, tag: 'The gateway to the north.',
    notes: [
      { k: 'Know', t: 'The largest city in northern Ghana and the doorway to Dagbon, the old Dagomba kingdom.' },
      { k: 'Buy', t: 'The fugu, or smock, woven in narrow strips of cotton. Oral history places its start in Dagbon in the 1600s.' },
      { k: 'See', t: 'If you are lucky, Damba, when dancers in smocks celebrate Dagbon’s chieftaincy and heritage.' },
      { k: 'Eat', t: 'Tuo zaafi with ayoyo soup, or koose (bean cakes) with porridge for breakfast.' }
    ]
  },
  {
    id: 'bolga', name: 'Bolgatanga', x: 175, y: 46, tag: 'Basket capital of Ghana.',
    notes: [
      { k: 'Buy', t: 'Bolga baskets, straw hats, leather goods and jewellery. Market day is the day to bargain.' },
      { k: 'See', t: 'Sirigu, known for its pottery and the painted walls of its compounds.' },
      { k: 'See', t: 'Tongo Hills and the Tengzug shrines, about 17 km away, the sacred centre of the Talensi people.' },
      { k: 'See', t: 'The sacred crocodile pond at Paga, near the Burkina Faso border.' },
      { k: 'Know', t: 'It is the capital of the Upper East Region. Sandema is the next stretch of road.' }
    ]
  },
  {
    id: 'navrongo', name: 'Navrongo', x: 152, y: 34, left: true, sub: 'Last bus stop', tag: 'Where the Kumasi bus ends; Sandema cars load here.',
    notes: []
  },
  {
    id: 'sandema', name: 'Sandema', x: 132, y: 52, left: true, sub: 'The wedding', tag: 'The heart of Builsa land.',
    notes: [
      { k: 'Know', t: 'Sandema is the seat of the Builsa paramount chief, and the people speak Buli.' },
      { k: 'See', t: 'The Chief’s Palace, in the centre of town, home of the overlord of the Builsa.' },
      { k: 'Know', t: 'The Fiok festival here has war dancers with bows, shields and spears, and remembers how Babatu was defeated on a hill near Sandema.' },
      { k: 'Do', t: 'The ceremony is at Christ The King Parish. Come hungry and stay for the dancing.' }
    ]
  }
]
