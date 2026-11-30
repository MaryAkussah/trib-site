/**
 * Runs after `vite build`. Renders each page to static HTML so search engines
 * see all text and images immediately, and injects SEO tags, structured data,
 * sitemap.xml (with every photo) and robots.txt.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const c = await vite.ssrLoadModule('/src/content.ts')
  const { person, site, portraitPhoto, featuredPhotos, allPhotos, lifeStory, altFor } = c

  const url = site.url.replace(/\/$/, '')
  const homeUrl = `${url}/`
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const shareImage = allPhotos.length ? `${url}/photos/share.jpg` : null
  const story = lifeStory.flatMap((ch) => ch.paragraphs).join(' ')

  const personLd = {
    '@type': 'Person',
    '@id': `${homeUrl}#person`,
    name: person.fullName,
    givenName: 'Paul',
    additionalName: 'Yao',
    familyName: 'Akussah',
    alternateName: person.nicknames,
    url: homeUrl,
    birthDate: person.bornISO,
    deathDate: person.passedISO,
    birthPlace: { '@type': 'Place', name: person.birthPlace },
    nationality: { '@type': 'Country', name: 'Ghana' },
    parent: [
      { '@type': 'Person', name: 'Michael Komla Akussah' },
      { '@type': 'Person', name: 'Mary Immaculata Kafe-Akussah' },
    ],
    memberOf: { '@type': 'Church', name: 'St. Dominic Catholic Church, Mallam' },
    ...(portraitPhoto && { image: `${url}${portraitPhoto.src}` }),
  }

  const pages = [
    {
      file: 'dist/index.html',
      page: 'home',
      pageUrl: homeUrl,
      title: site.title,
      description: site.description,
      photos: [...(portraitPhoto ? [portraitPhoto] : []), ...featuredPhotos],
      ld: [
        personLd,
        {
          '@type': 'WebPage',
          '@id': homeUrl,
          url: homeUrl,
          name: site.title,
          description: story.slice(0, 300),
          about: { '@id': `${homeUrl}#person` },
          inLanguage: 'en',
          ...(shareImage && { primaryImageOfPage: shareImage }),
        },
      ],
    },
    {
      file: 'dist/gallery.html',
      page: 'gallery',
      pageUrl: `${url}/gallery`,
      title: `Photo Gallery — ${person.fullName} (1967 – 2024)`,
      description: `${allPhotos.length} photos remembering ${person.fullName} (${person.nickname}), 1967 – 2024, of Hohoe and Mallam, Accra, Ghana.`,
      photos: allPhotos,
      ld: [
        personLd,
        {
          '@type': 'ImageGallery',
          '@id': `${url}/gallery`,
          url: `${url}/gallery`,
          name: `Photo Gallery — ${person.fullName}`,
          about: { '@id': `${homeUrl}#person` },
          inLanguage: 'en',
        },
      ],
    },
  ]

  for (const p of pages) {
    const head = [
      `<title>${esc(p.title)}</title>`,
      `<meta name="description" content="${esc(p.description)}" />`,
      `<meta name="robots" content="index, follow, max-image-preview:large" />`,
      `<link rel="canonical" href="${p.pageUrl}" />`,
      `<meta property="og:type" content="profile" />`,
      `<meta property="og:site_name" content="${esc(person.fullName)}" />`,
      `<meta property="og:title" content="${esc(p.title)}" />`,
      `<meta property="og:description" content="${esc(p.description)}" />`,
      `<meta property="og:url" content="${p.pageUrl}" />`,
      `<meta property="profile:first_name" content="Paul" />`,
      `<meta property="profile:last_name" content="Akussah" />`,
      shareImage && `<meta property="og:image" content="${shareImage}" />`,
      shareImage && `<meta property="og:image:width" content="1200" />`,
      shareImage && `<meta property="og:image:height" content="630" />`,
      shareImage && `<meta property="og:image:alt" content="${esc(person.fullName)}" />`,
      `<meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}" />`,
      `<meta name="twitter:title" content="${esc(p.title)}" />`,
      `<meta name="twitter:description" content="${esc(p.description)}" />`,
      shareImage && `<meta name="twitter:image" content="${shareImage}" />`,
      p.page === 'home' &&
        portraitPhoto &&
        `<link rel="preload" as="image" href="${portraitPhoto.src}" fetchpriority="high" />`,
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': p.ld }).replace(/</g, '\\u003c')}</script>`,
    ]
      .filter(Boolean)
      .join('\n    ')

    const appHtml = renderToString(createElement(App, { page: p.page }))
    let html = readFileSync(p.file, 'utf8')
    html = html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head)
    html = html.replace(/<div id="root"([^>]*)><\/div>/, `<div id="root"$1>${appHtml}</div>`)
    writeFileSync(p.file, html)
  }

  // sitemap with image entries — helps every photo show up in Google Images
  const today = new Date().toISOString().slice(0, 10)
  const urlEntry = (p) => `  <url>
    <loc>${p.pageUrl}</loc>
    <lastmod>${today}</lastmod>
${p.photos
  .map(
    (ph, i) =>
      `    <image:image><image:loc>${url}${ph.src}</image:loc><image:title>${esc(altFor(ph, i))}</image:title></image:image>`,
  )
  .join('\n')}
  </url>`
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(urlEntry).join('\n')}
</urlset>
`,
  )
  writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`)

  console.log(`✓ pre-rendered ${pages.length} pages, ${allPhotos.length} photos in sitemap, robots.txt written`)
} finally {
  await vite.close()
}
