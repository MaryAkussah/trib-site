import { useEffect, useState } from 'react'
import {
  person,
  lifeStory,
  timeline,
  gallery,
  tributes,
  services,
  memoryEmail,
  footerNote,
  type Photo,
} from './content'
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
    const els = document.querySelectorAll<HTMLElement>('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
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

function PhotoTile({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  return (
    <figure className="tile reveal">
      <button type="button" className="tile__btn" onClick={onOpen} disabled={!photo.src}>
        {photo.src ? (
          <img src={photo.src} alt={photo.caption} loading="lazy" />
        ) : (
          <span className="tile__placeholder">
            <span>{initials}</span>
            <small>Photo coming soon</small>
          </span>
        )}
      </button>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const photo = gallery[index]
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
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.caption} onClick={onClose}>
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
        <img src={photo.src} alt={photo.caption} />
        <figcaption>{photo.caption}</figcaption>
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

  const withPhotos = gallery.map((p, i) => (p.src ? i : -1)).filter((i) => i >= 0)
  const step = (d: number) =>
    setLightbox((cur) => {
      if (cur === null || withPhotos.length === 0) return cur
      const pos = withPhotos.indexOf(cur)
      return withPhotos[(pos + d + withPhotos.length) % withPhotos.length]
    })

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
            {person.portrait ? (
              <img src={person.portrait} alt={`Portrait of ${person.fullName}`} />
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
          <div className="gallery">
            {gallery.map((p, i) => (
              <PhotoTile key={i} photo={p} onOpen={() => setLightbox(i)} />
            ))}
          </div>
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

      {lightbox !== null && gallery[lightbox]?.src && (
        <Lightbox index={lightbox} onClose={() => setLightbox(null)} onStep={step} />
      )}
    </>
  )
}
