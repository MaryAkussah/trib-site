import { useCallback, useEffect, useState } from 'react'
import {
  person,
  lifeStory,
  timeline,
  gallery,
  featuredPhotos,
  portraitPhoto,
  altFor,
  tributes,
  services,
  memoryEmail,
  footerNote,
  type Photo,
} from './content'

/** Every photo in viewing order — used by the full-screen viewer. */
const viewerPhotos: Photo[] = [...(portraitPhoto ? [portraitPhoto] : []), ...featuredPhotos, ...gallery]
import './App.css'

const NAV = [
  { id: 'life', label: 'His Life' },
  { id: 'journey', label: 'Journey' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'tributes', label: 'Tributes' },
  { id: 'services', label: 'Services' },
]

const initials = person.fullName
  .split(' ')
  .map((w) => w[0])
  .join('')

/** Adds `.is-visible` to `.reveal` elements as they scroll into view. */
function useReveal() {
  useEffect(() => {
    // Plain scroll check (no IntersectionObserver) so content can never get stuck hidden.
    let pending = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)'))
    const check = () => {
      const limit = window.innerHeight * 0.92
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top < limit) {
          el.classList.add('is-visible')
          return false
        }
        return true
      })
      if (pending.length === 0) remove()
    }
    const remove = () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    check()
    return remove
  }, [])
}

function Candle() {
  return (
    <div className="candle" aria-hidden="true">
      <div className="candle__glow" />
      <div className="candle__flame" />
      <div className="candle__wick" />
      <div className="candle__body" />
    </div>
  )
}

function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 120 12" aria-hidden="true">
      <line x1="0" y1="6" x2="48" y2="6" />
      <path d="M60 1 L65 6 L60 11 L55 6 Z" />
      <line x1="72" y1="6" x2="120" y2="6" />
    </svg>
  )
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="section-head reveal">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <Ornament />
    </header>
  )
}

function PhotoTile({
  photo,
  index,
  onOpen,
  large = false,
}: {
  photo: Photo
  index: number
  onOpen: (p: Photo) => void
  large?: boolean
}) {
  return (
    <figure className={`tile reveal ${large ? 'tile--large' : ''}`}>
      <button type="button" className="tile__btn" onClick={() => onOpen(photo)} aria-label="View larger">
        <img
          src={large ? photo.src : photo.thumb}
          alt={altFor(photo, index)}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
        />
      </button>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  )
}

function PlaceholderTiles() {
  return (
    <div className="gallery gallery--placeholder">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="tile reveal">
          <span className="tile__placeholder">
            <span>{initials}</span>
            <small>Photo coming soon</small>
          </span>
        </div>
      ))}
    </div>
  )
}

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const photo = viewerPhotos[index]
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onStep])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={onClose}>
      <button type="button" className="lightbox__close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        aria-label="Previous photo"
        onClick={(e) => {
          e.stopPropagation()
          onStep(-1)
        }}
      >
        ‹
      </button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={photo.src} alt={altFor(photo, index)} />
        <figcaption>
          {photo.caption}
          <span className="lightbox__count">
            {index + 1} / {viewerPhotos.length}
          </span>
        </figcaption>
      </figure>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        aria-label="Next photo"
        onClick={(e) => {
          e.stopPropagation()
          onStep(1)
        }}
      >
        ›
      </button>
    </div>
  )
}

export default function App() {
  useReveal()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const open = (p: Photo) => setLightbox(viewerPhotos.indexOf(p))
  const step = useCallback(
    (d: number) => setLightbox((cur) => (cur === null ? cur : (cur + d + viewerPhotos.length) % viewerPhotos.length)),
    [],
  )
  const close = useCallback(() => setLightbox(null), [])

  return (
    <>
      <nav className={`nav ${scrolled ? 'nav--solid' : ''}`} aria-label="Sections">
        <a href="#top" className="nav__brand">
          {person.fullName}
        </a>
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="sr-only">Menu</span>
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>
        <ul id="nav-links" className={menuOpen ? 'is-open' : ''}>
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={() => setMenuOpen(false)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ── HERO ─────────────────────────────────────────── */}
      <header id="top" className="hero">
        <div className="hero__inner">
          <p className="eyebrow hero__eyebrow">In loving memory of</p>
          <div className="portrait">
            {portraitPhoto ? (
              <img
                src={portraitPhoto.src}
                alt={`Portrait of ${person.fullName}`}
                width={portraitPhoto.width}
                height={portraitPhoto.height}
                fetchPriority="high"
              />
            ) : (
              <span className="portrait__monogram">{initials}</span>
            )}
          </div>
          <h1>{person.fullName}</h1>
          <p className="hero__dates">
            <span>{person.born}</span>
            <span className="hero__dash" aria-hidden="true" />
            <span>{person.passed}</span>
          </p>
          <p className="hero__epithet">{person.epithet}</p>
          <Candle />
          <a href="#life" className="hero__scroll">
            Celebrate his life
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="kente" aria-hidden="true" />
      </header>

      <main>
        {/* ── QUOTE ──────────────────────────────────────── */}
        <section className="quote reveal">
          <blockquote>
            <p>“{person.quote.text}”</p>
            {person.quote.attribution && <cite>— {person.quote.attribution}</cite>}
          </blockquote>
        </section>

        {/* ── LIFE STORY ─────────────────────────────────── */}
        <section id="life" className="section">
          <SectionHead eyebrow="Biography" title="A Life Well Lived" />
          <div className="story">
            {lifeStory.map((para, i) => (
              <p key={i} className={`reveal ${i === 0 ? 'story__lead' : ''}`}>
                {para}
              </p>
            ))}
          </div>
        </section>

        {/* ── TIMELINE ───────────────────────────────────── */}
        <section id="journey" className="section section--tinted">
          <SectionHead eyebrow="Milestones" title="His Journey" />
          <ol className="timeline">
            {timeline.map((m, i) => (
              <li key={i} className="timeline__item reveal">
                <span className="timeline__dot" aria-hidden="true" />
                <div className="timeline__card">
                  <span className="timeline__year">{m.year}</span>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ── GALLERY ────────────────────────────────────── */}
        <section id="gallery" className="section">
          <SectionHead eyebrow="Cherished moments" title="Gallery" />
          {viewerPhotos.length === 0 && <PlaceholderTiles />}
          {featuredPhotos.length > 0 && (
            <div className="featured">
              {featuredPhotos.map((p, i) => (
                <PhotoTile key={p.id} photo={p} index={i} onOpen={open} large />
              ))}
            </div>
          )}
          {gallery.length > 0 && (
            <div className="gallery">
              {gallery.map((p, i) => (
                <PhotoTile key={p.id} photo={p} index={featuredPhotos.length + i} onOpen={open} />
              ))}
            </div>
          )}
        </section>

        {/* ── TRIBUTES ───────────────────────────────────── */}
        <section id="tributes" className="section section--tinted">
          <SectionHead eyebrow="Words from the heart" title="Tributes" />
          <div className="tributes">
            {tributes.map((t, i) => (
              <article key={i} className="tribute reveal">
                <span className="tribute__mark" aria-hidden="true">
                  “
                </span>
                <p className="tribute__msg">{t.message}</p>
                <footer>
                  <strong>{t.from}</strong>
                  <span>{t.relation}</span>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* ── SERVICES ───────────────────────────────────── */}
        <section id="services" className="section">
          <SectionHead eyebrow="Funeral arrangements" title="Order of Services" />
          <div className="services">
            {services.map((s, i) => (
              <article key={i} className="service reveal">
                <h3>{s.title}</h3>
                <dl>
                  <div>
                    <dt>Date</dt>
                    <dd>{s.date}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{s.time}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd>
                      {s.venue}
                      <br />
                      <span className="muted">{s.address}</span>
                    </dd>
                  </div>
                </dl>
                {s.link && (
                  <a className="btn btn--ghost" href={s.link.href} target="_blank" rel="noreferrer">
                    {s.link.label}
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* ── SHARE A MEMORY ─────────────────────────────── */}
        {memoryEmail && (
          <section className="share reveal">
            <h2>Share a Memory</h2>
            <p>
              Did {person.firstName} touch your life? The family would be grateful to hear your stories, photos and
              words of comfort.
            </p>
            <a
              className="btn"
              href={`mailto:${memoryEmail}?subject=${encodeURIComponent(`A memory of ${person.fullName}`)}`}
            >
              Send your tribute
            </a>
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="kente kente--thin" aria-hidden="true" />
        <p className="footer__name">{person.fullName}</p>
        <p className="footer__dates">
          {person.born} &nbsp;·&nbsp; {person.passed}
        </p>
        <p className="footer__note">{footerNote}</p>
        <p className="footer__rip">Rest in perfect peace</p>
      </footer>

      {lightbox !== null && lightbox >= 0 && <Lightbox index={lightbox} onClose={close} onStep={step} />}
    </>
  )
}
