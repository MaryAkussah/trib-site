/**
 * ─────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *  Edit the text below — no need to touch the layout code.
 *  Anything in [square brackets] is a placeholder to replace.
 *
 *  Photos: put the originals in  ./photos-raw/  and run
 *  `npm run photos`  — see the PHOTOS note further down.
 * ─────────────────────────────────────────────────────────────
 */
import photoManifest from './photos.json'

export const person = {
  fullName: 'Paul Yao Akussah',
  firstName: 'Paul',
  nickname: 'Pauluvi',
  /** All the names family and friends called him (first one is the main nickname). */
  nicknames: ['Pauluvi', 'Uncle Paul', 'Papa Pee', 'Uncle Pee', 'Pauleee Pawpaw'],
  born: '26 January 1967',
  passed: '17 November 2024',
  /** ISO dates for search engines */
  bornISO: '1967-01-26',
  passedISO: '2024-11-17',
  birthPlace: 'Hohoe, Ghana',
  age: 57,
  epithet: 'Loving father, devoted Catholic & generous friend',
  quote: {
    text: 'Blessed are the dead who die in the Lord from henceforth… that they may rest from their labours, and their works do follow them.',
    attribution: 'Revelation 14:13',
  },
}

export type StoryChapter = { heading: string; paragraphs: string[] }

/** From the funeral brochure biography. */
export const lifeStory: StoryChapter[] = [
  {
    heading: 'Early Life',
    paragraphs: [
      `Paul Yao Akussah, fondly known as Pauluvi to family members, was a remarkable individual whose life journey encompassed compassion, resilience and perseverance.`,
      `He was born on the 26th of January, 1967 at Hohoe to Mr. Michael Komla Akussah and Mrs. Mary Immaculata Kafe-Akussah, both of blessed memory. He was the seventh and last born of his mother, and one among many siblings.`,
    ],
  },
  {
    heading: 'Christian Life',
    paragraphs: [
      `Paul was baptised into the Roman Catholic Church on the 5th of February 1967 at the Holy Rosary Church, Hohoe. He received his First Holy Communion on the 1st of May 1977 and his Confirmation on the 24th of December 1978, all at the Holy Rosary Catholic Church, Hohoe.`,
      `Paul worshipped at several Catholic churches as he changed location. In his later years he joined the St. Dominic Catholic Church, Mallam, where he remained until his passing.`,
    ],
  },
  {
    heading: 'Education & Work',
    paragraphs: [
      `He began his elementary education at the Hohoe L/A Market Site School in 1972, until 1981 when he moved to Tema to live with his senior brother, Prosper. There he continued his middle school education and was awarded the Middle School Leaving Certificate on completion.`,
      `He was admitted to the Tema Technical Vocational Institute to undertake an engineering programme, but his desire to do business saw him leave school after two years to start his own business, despite his tender age.`,
      `He started out at the Tema Port, carting goods for importers and traders. In 1991 he moved to Lagos and stayed briefly with his brother Augustine while engaging in poultry farming. Along the way he took up engineering work with a Russian firm in Lagos, which continued until 1995, when he decided to return to his business ambitions.`,
      `He engaged in cross-border trade with other African countries while doing business in Ghana. Paul travelled a great deal during this time and eventually decided to settle in Accra. Between 1997 and 1998 he stayed with his sister Happy, later living on his own at Kwashieman, Hong Kong and Kwashiebu, and finally at Mallam in 2007, where he lived until his death.`,
    ],
  },
  {
    heading: 'Family Life',
    paragraphs: [
      `During his business travels between Lagos and Accra, he met Madam Christine Sobeng, with whom he had five children. He later married Madam Esther Tetteh, and they had three children together. In all, Paul left behind twelve children and one grandchild.`,
      `Paul was loving and caring. He extended his generosity to all who needed his help, and he had so many friends who admired his humble nature and stood by him until his passing.`,
    ],
  },
  {
    heading: 'Final Years',
    paragraphs: [
      `In 2012 he faced serious health challenges which took him in and out of hospital. Even though he did not recover fully, he moved on with his life until that fateful day — the 17th of November, 2024 — when he suddenly passed on to eternity at the age of 57.`,
    ],
  },
]

export type Milestone = { year: string; title: string; text: string }

export const timeline: Milestone[] = [
  {
    year: '1967',
    title: 'Born at Hohoe',
    text: '26 January, to Mr. Michael Komla Akussah and Mrs. Mary Immaculata Kafe-Akussah. Baptised on 5 February at the Holy Rosary Church, Hohoe.',
  },
  { year: '1972', title: 'School begins', text: 'Hohoe L/A Market Site School.' },
  {
    year: '1977 – 78',
    title: 'Sacraments',
    text: 'First Holy Communion (1 May 1977) and Confirmation (24 December 1978) at Holy Rosary, Hohoe.',
  },
  {
    year: '1981',
    title: 'Moves to Tema',
    text: 'Lives with his brother Prosper, completes middle school, then studies engineering at Tema Technical Vocational Institute before starting business at the Tema Port.',
  },
  {
    year: '1991',
    title: 'Lagos',
    text: 'Poultry farming, then engineering works with a Russian firm.',
  },
  {
    year: '1995',
    title: 'Back to business',
    text: 'Cross-border trade between Ghana and other African countries.',
  },
  { year: '1997', title: 'Settles in Accra', text: 'Kwashieman, Hong Kong and Kwashiebu.' },
  {
    year: '2007',
    title: 'Home at Mallam',
    text: 'His home for the rest of his life; a member of St. Dominic Catholic Church, Mallam.',
  },
  { year: '2024', title: 'Called home', text: '17 November, aged 57. Survived by twelve children and one grandchild.' },
]

/**
 * PHOTOS are generated by `npm run photos` from the ./photos-raw folder
 * into src/photos.json. Edit captions there, and mark the best pictures
 * with "featured": true (shown large at the top of the gallery) and ONE
 * with "portrait": true (the main picture at the top of the page).
 */

export type Photo = {
  id: string
  src: string
  thumb: string
  width: number
  height: number
  caption: string
  featured: boolean
  portrait: boolean
}

type ManifestEntry = Omit<Photo, 'src' | 'thumb'> & { source: string }

export const allPhotos: Photo[] = (photoManifest as ManifestEntry[]).map((p) => ({
  ...p,
  src: `/photos/${p.id}.webp`,
  thumb: `/photos/${p.id}-thumb.webp`,
}))

/** Alt text: the caption plus his name, so every image is findable. */
export const altFor = (p: Photo, i: number) =>
  p.caption ? `${p.caption} — ${person.fullName}` : `${person.fullName}, photo ${i + 1}`

export const portraitPhoto = allPhotos.find((p) => p.portrait)
export const featuredPhotos = allPhotos.filter((p) => p.featured && !p.portrait)
export const gallery: Photo[] = allPhotos.filter((p) => !p.featured && !p.portrait)
export const photoCount = allPhotos.length

/** SEARCH ENGINES & SHARING */
export const site = {
  /** The public address once the site is live, no trailing slash. */
  url: 'https://paulyaoakussah.vercel.app',
  title: `${person.fullName} (1967 – 2024) — In Loving Memory`,
  description: `Remembering ${person.fullName} — fondly known as ${person.nicknames.join(", ")} — born 26 January 1967 at Hohoe, Ghana, and called home on 17 November 2024. His life story, faith, family and photos.`,
}

export type Tribute = { from: string; relation: string; message: string }

/**
 * Add tributes here — the Tributes section appears automatically once
 * there is at least one. Example:
 *   { from: 'Esther Tetteh', relation: 'Wife', message: 'Paul, …' },
 */
export const tributes: Tribute[] = []

export type ServiceEvent = {
  title: string
  date: string
  time: string
  venue: string
  address: string
  /** Optional link to Google Maps, a livestream, etc. */
  link?: { label: string; href: string }
}

/**
 * Funeral / memorial events — the section appears automatically once
 * there is at least one (e.g. an anniversary mass). Example:
 *   { title: 'Anniversary Mass', date: 'Sunday, 16 November 2025', time: '9:00 am',
 *     venue: 'St. Dominic Catholic Church', address: 'Mallam, Accra' },
 */
export const services: ServiceEvent[] = []

/** Where "Share a memory" messages are sent. Leave empty to hide the section. */
export const memoryEmail = ''

/** Closing farewell lines from the brochure (shown in the footer). */
export const farewell = {
  ewe: 'Paul, xede nyuieee!',
  english: 'The good Lord be ahead of you!',
}
