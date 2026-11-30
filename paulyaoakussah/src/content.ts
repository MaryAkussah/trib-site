/**
 * ─────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *  Edit the text below — no need to touch the layout code.
 *  Anything in [square brackets] is a placeholder to replace.
 *
 *  Photos: drop image files into  /public/photos/  and set
 *  `src: '/photos/your-file.jpg'`. Leave `src` empty to show
 *  a tasteful placeholder tile instead.
 * ─────────────────────────────────────────────────────────────
 */

export const person = {
  fullName: 'Paul Yao Akussah',
  firstName: 'Paul',
  born: '[Date of birth]',
  passed: '[Date of passing]',
  /** Short line shown under the name, e.g. "Beloved husband, father & friend" */
  epithet: '[Beloved husband, father, grandfather & friend]',
  /** Main portrait. e.g. '/photos/portrait.jpg' */
  portrait: '',
  quote: {
    text: 'Those we love never truly leave us. They live on in the kindness they showed, the comfort they brought, and the love they shared.',
    attribution: '',
  },
}

export const lifeStory: string[] = [
  `[Opening paragraph — where and when Paul was born, his parents, and the family and community he grew up in. A sentence or two about what he was like as a child.]`,
  `[His education and the early years of his working life. The career, trade or calling he gave himself to, and what colleagues remember about how he worked.]`,
  `[Family — how he met his wife, the children and grandchildren who carry his name, and the kind of husband, father and grandfather he was.]`,
  `[Faith, community and passions — church, associations, hobbies, the music he loved, the jokes he told, the advice he always gave.]`,
  `[Closing paragraph — the legacy he leaves behind and how he would want to be remembered.]`,
]

export type Milestone = { year: string; title: string; text: string }

export const timeline: Milestone[] = [
  { year: '[Year]', title: 'Born', text: '[Place of birth, parents]' },
  { year: '[Year]', title: 'Education', text: '[Schools attended, achievements]' },
  { year: '[Year]', title: 'Career begins', text: '[First role, organisation]' },
  { year: '[Year]', title: 'Marriage', text: '[Spouse’s name, where they married]' },
  { year: '[Year]', title: 'Family', text: '[Children, grandchildren]' },
  { year: '[Year]', title: 'Service & community', text: '[Church, associations, honours]' },
  { year: '[Year]', title: 'Called home', text: '[Peacefully, surrounded by family]' },
]

export type Photo = { src: string; caption: string }

export const gallery: Photo[] = [
  { src: '', caption: '[Caption — e.g. Wedding day]' },
  { src: '', caption: '[Caption — e.g. With the grandchildren]' },
  { src: '', caption: '[Caption — e.g. Graduation]' },
  { src: '', caption: '[Caption — e.g. Family Christmas]' },
  { src: '', caption: '[Caption — e.g. At work]' },
  { src: '', caption: '[Caption — e.g. Back home]' },
]

export type Tribute = { from: string; relation: string; message: string }

export const tributes: Tribute[] = [
  {
    from: '[Name]',
    relation: 'Wife',
    message:
      '[A tribute from his wife. Memories of their years together, what she will miss most, and a final word of farewell.]',
  },
  {
    from: '[Name]',
    relation: 'Children',
    message:
      '[A tribute from his children. The lessons Daddy taught, the way he showed up, the things they will carry forward.]',
  },
  {
    from: '[Name]',
    relation: 'Grandchildren',
    message: '[A tribute from his grandchildren. Stories, sweets, sayings — the grandpa only they knew.]',
  },
  {
    from: '[Name]',
    relation: 'Siblings',
    message: '[A tribute from his brothers and sisters, remembering the boy and the man.]',
  },
  {
    from: '[Name]',
    relation: 'Friends & colleagues',
    message: '[A tribute from friends, church members or colleagues on the impact he had on them.]',
  },
]

export type ServiceEvent = {
  title: string
  date: string
  time: string
  venue: string
  address: string
  /** Optional link to Google Maps, a livestream, etc. */
  link?: { label: string; href: string }
}

export const services: ServiceEvent[] = [
  {
    title: 'Wake-keeping',
    date: '[Day, date]',
    time: '[Time]',
    venue: '[Venue]',
    address: '[Address, town]',
  },
  {
    title: 'Burial Service',
    date: '[Day, date]',
    time: '[Time]',
    venue: '[Church / venue]',
    address: '[Address, town]',
    link: { label: 'Watch the livestream', href: '#' },
  },
  {
    title: 'Thanksgiving Service',
    date: '[Day, date]',
    time: '[Time]',
    venue: '[Church]',
    address: '[Address, town]',
  },
]

/** Where "Share a memory" messages are sent. Leave empty to hide the section. */
export const memoryEmail = '[family-email@example.com]'

export const footerNote = 'Forever in our hearts.'
