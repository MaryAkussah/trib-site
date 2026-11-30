/**
 * Runs after `vite build`. Renders the page to static HTML so search engines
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
  const { person, site, portraitPhoto, featuredPhotos, gallery, lifeStory, altFor } = c

  const url = site.url.replace(/\/$/, '')
  const pageUrl = `${url}/`
  const isReal = (s) => s && !s.trim().startsWith('[')
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const photos = [...(portraitPhoto ? [portraitPhoto] : []), ...featuredPhotos, ...gallery]
  const shareImage = photos.length ? `${url}/photos/share.jpg` : null

  const story = lifeStory.filter(isReal).join(' ')
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${pageUrl}#person`,
        name: person.fullName,
        givenName: 'Paul',
        additionalName: 'Yao',
        familyName: 'Akussah',
        url: pageUrl,
        ...(isReal(person.born) && { birthDate: person.born }),
        ...(isReal(person.passed) && { deathDate: person.passed }),
        ...(isReal(person.epithet) && { description: person.epithet }),
        ...(portraitPhoto && { image: `${url}${portraitPhoto.src}` }),
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: site.title,
        description: story ? story.slice(0, 300) : site.description,
        about: { '@id': `${pageUrl}#person` },
        inLanguage: 'en',
        ...(shareImage && { primaryImageOfPage: shareImage }),
      },
    ],
  }

  const head = [
    `<title>${esc(site.title)}</title>`,
    `<meta name="description" content="${esc(site.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${pageUrl}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:site_name" content="${esc(person.fullName)}" />`,
    `<meta property="og:title" content="${esc(site.title)}" />`,
    `<meta property="og:description" content="${esc(site.description)}" />`,
    `<meta property="og:url" content="${pageUrl}" />`,
    `<meta property="profile:first_name" content="Paul" />`,
    `<meta property="profile:last_name" content="Akussah" />`,
    shareImage && `<meta property="og:image" content="${shareImage}" />`,
    shareImage && `<meta property="og:image:width" content="1200" />`,
    shareImage && `<meta property="og:image:height" content="630" />`,
    shareImage && `<meta property="og:image:alt" content="${esc(person.fullName)}" />`,
    `<meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${esc(site.title)}" />`,
    `<meta name="twitter:description" content="${esc(site.description)}" />`,
    shareImage && `<meta name="twitter:image" content="${shareImage}" />`,
    portraitPhoto && `<link rel="preload" as="image" href="${portraitPhoto.src}" fetchpriority="high" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ')

  const appHtml = renderToString(createElement(App))
  const file = 'dist/index.html'
  let html = readFileSync(file, 'utf8')
  html = html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head)
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
  writeFileSync(file, html)

  // sitemap with image entries — helps every photo show up in Google Images
  const today = new Date().toISOString().slice(0, 10)
  const imageTags = photos
    .map(
      (p, i) =>
        `    <image:image><image:loc>${url}${p.src}</image:loc><image:title>${esc(altFor(p, i))}</image:title></image:image>`,
    )
    .join('\n')
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${pageUrl}</loc>
    <lastmod>${today}</lastmod>
${imageTags}
  </url>
</urlset>
`,
  )
  writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`)

  console.log(`✓ pre-rendered page, ${photos.length} photos in sitemap, robots.txt written`)
} finally {
  await vite.close()
}
