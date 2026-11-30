/**
 * Optimises every picture in ./photos-raw for the web.
 *
 *   npm run photos
 *
 * - auto-rotates, strips EXIF/GPS metadata (privacy)
 * - writes  public/photos/paul-yao-akussah-NN.webp        (1600px, full view)
 *           public/photos/paul-yao-akussah-NN-thumb.webp  (640px, gallery grid)
 * - skips exact duplicates
 * - writes/updates src/photos.json — captions, `featured` and `portrait`
 *   flags you set there are kept when you re-run the script.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import Vips from 'wasm-vips'

const vips = await Vips()

// Optional: npm run photos -- "C:\path\to\folder"   (defaults to ./photos-raw)
const RAW = process.argv[2] ?? 'photos-raw'
const OUT = 'public/photos'
const MANIFEST = 'src/photos.json'
const SLUG = 'paul-yao-akussah'
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.tif', '.tiff'])

if (!existsSync(RAW)) {
  console.error(`Folder not found: ${RAW}. Put the original pictures there and re-run.`)
  process.exit(1)
}

const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : []
const prevBySource = new Map(previous.map((p) => [p.source, p]))

const files = readdirSync(RAW)
  .filter((f) => EXTS.has(extname(f).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

// Keep the order from an existing manifest, append new files at the end.
const ordered = [
  ...previous.map((p) => p.source).filter((s) => files.includes(s)),
  ...files.filter((f) => !prevBySource.has(f)),
]

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const seen = new Set()
const manifest = []
// Photo numbers stay fixed: a known source keeps its id, new photos get the next free number.
const usedIds = new Set(previous.filter((p) => files.includes(p.source)).map((p) => p.id))
let next = 0
const nextId = () => {
  let id
  do id = `${SLUG}-${String(++next).padStart(2, '0')}`
  while (usedIds.has(id))
  usedIds.add(id)
  return id
}
let n = 0

for (const source of ordered) {
  const buf = readFileSync(join(RAW, source))
  const hash = createHash('sha1').update(buf).digest('hex')
  if (seen.has(hash)) {
    console.log(`  duplicate skipped: ${source}`)
    continue
  }
  seen.add(hash)

  try {
    n += 1
    const id = prevBySource.get(source)?.id ?? nextId()
    const full = vips.Image.thumbnailBuffer(buf, 1600, { height: 1600, size: 'down' })
    writeFileSync(join(OUT, `${id}.webp`), full.writeToBuffer('.webp', { Q: 82, keep: 'none' }))
    const thumb = vips.Image.thumbnailBuffer(buf, 640, { height: 640, size: 'down' })
    writeFileSync(join(OUT, `${id}-thumb.webp`), thumb.writeToBuffer('.webp', { Q: 74, keep: 'none' }))
    const { width, height } = full
    full.delete()
    thumb.delete()

    const prev = prevBySource.get(source) ?? {}
    manifest.push({
      source,
      id,
      width,
      height,
      caption: prev.caption ?? '',
      featured: prev.featured ?? false,
      portrait: prev.portrait ?? false,
    })
    process.stdout.write(`\r  processed ${n}/${ordered.length}`)
  } catch (err) {
    n -= 1
    console.warn(`\n  could not read ${source}: ${err.message}`)
  }
}

// Social-share image (JPEG, 1200x630) from the portrait, or the first featured/first photo.
const share = manifest.find((p) => p.portrait) ?? manifest.find((p) => p.featured) ?? manifest[0]
if (share) {
  // whole photo centred on a softly blurred, darkened copy of itself — no awkward face crops
  const src = readFileSync(join(OUT, `${share.id}.webp`))
  const bg = vips.Image.thumbnailBuffer(src, 1200, { height: 630, crop: 'centre' }).gaussblur(18).linear(0.45, 0)
  const fg = vips.Image.thumbnailBuffer(src, 1200, { height: 630 })
  const img = bg.composite2(fg, 'over', { x: Math.round((1200 - fg.width) / 2), y: Math.round((630 - fg.height) / 2) })
  writeFileSync(join(OUT, 'share.jpg'), img.cast('uchar').writeToBuffer('.jpg', { Q: 85, keep: 'none' }))
  for (const i of [bg, fg, img]) i.delete()
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
console.log(`\n✓ ${manifest.length} photos written to ${OUT}, manifest at ${MANIFEST}`)
vips.shutdown()
process.exit(0)
