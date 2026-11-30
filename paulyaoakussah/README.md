# Paul Yao Akussah — Tribute Website

A single-page memorial site (React + Vite), pre-rendered to static HTML for search engines.

## Editing

| What | Where |
| --- | --- |
| Name, dates, life story, timeline, tributes, services, contact email, site URL | `src/content.ts` |
| Photo captions, which photo is the main portrait, which are featured | `src/photos.json` |

In `src/photos.json`, set `"portrait": true` on exactly one photo and `"featured": true` on the best few (shown large). Re-order entries to change the gallery order.

## Photos

Original, full-size pictures live in `photos-raw/` (not committed to git). To add or replace photos:

```
npm run photos
```

This resizes everything to WebP, strips EXIF/GPS location data, skips duplicates, names files `paul-yao-akussah-NN.webp` and rebuilds `src/photos.json` (keeping your captions and flags).

## Develop / build

```
npm run dev       # local preview while editing
npm run build     # production build in dist/ (pre-rendered HTML + sitemap.xml + robots.txt)
npm run preview   # serve the production build locally
```

## Getting found on Google

1. Set `site.url` in `src/content.ts` to the real address, then `npm run build`.
2. Deploy the `dist/` folder (Netlify, Vercel, Cloudflare Pages, GitHub Pages…).
3. Add the site in [Google Search Console](https://search.google.com/search-console), verify ownership, and submit `https://<your-domain>/sitemap.xml`.
4. Share the link (WhatsApp, Facebook, church/family groups) — links from other sites help it rank for his name.
