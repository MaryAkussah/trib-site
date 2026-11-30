import { Fragment, useCallback, useEffect, useState, type CSSProperties, type SyntheticEvent } from 'react'
import {
  person,
  lifeStory,
  timeline,
  allPhotos,
  featuredPhotos,
  portraitPhoto,
  altFor,
  tributes,
  services,
  memoryEmail,
  farewell,
  type Photo,
} from './content'
import './App.css'

export type Page = 'home' | 'gallery'

const initials = person.fullName
  .split(' ')
  .map((w) => w[0])
  .join('')

/** Home-page "Cherished Moments": the hero portrait plus the featured photos. */
const homePhotos: Photo[] = [...(portraitPhoto ? [portraitPhoto] : []), ...featuredPhotos]

function navFor(page: Page) {
  const base = page === 'home' ? '' : '/'
  return [
    { href: `${base}#life`, label: 'His Life', show: true },
    { href: `${base}#journey`, label: 'Journey', show: timeline.length > 0 },
    { href: `${base}#moments`, label: 'Moments', show: homePhotos.length > 0 },
    { href: `${base}#tributes`, label: 'Tributes', show: tributes.length > 0 },
    { href: `${base}#services`, label: 'Services', show: services.length > 0 },
    { href: '/gallery', label: 'Gallery', show: allPhotos.length > 0 },
  ].filter((n) => n.show)
}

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

/** Animation delay for `.bounce-in` / bouncy letters. */
const delayStyle = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** Name whose letters drop in one by one with a springy bounce. */
function BouncyName({ name, delay }: { name: string; delay: number }) {
  let i = 0
  return (
    <h1 className="bouncy-name" aria-label={name}>
      {name.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="bouncy-name__word" aria-hidden="true">
            {[...word].map((ch) => {
              const d = delay + i++ * 0.045
              return (
                <span key={i} className="bouncy-name__char" style={delayStyle(d)}>
                  {ch}
                </span>
              )
            })}
          </span>
        </Fragment>
      ))}
    </h1>
  )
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

const pad2 = (n: number) => String(n).padStart(2, '0')

function Lightbox({
  photos,
  index,
  dir,
  onClose,
  onStep,
  onJump,
}: {
  photos: Photo[]
  index: number
  dir: number
  onClose: () => void
  onStep: (d: number) => void
  onJump: (i: number) => void
}) {
  const photo = photos[index]
  const [touchX, setTouchX] = useState<number | null>(null)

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

  // keep the active thumbnail in view
  useEffect(() => {
    document.querySelector('.lightbox__thumb.is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [index])

  const stop = (e: SyntheticEvent) => e.stopPropagation()

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX === null) return
        const dx = e.changedTouches[0].clientX - touchX
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1)
        setTouchX(null)
      }}
    >
      <div className="lightbox__top" onClick={stop}>
        <span className="lightbox__count">
          {pad2(index + 1)} <span>/ {pad2(photos.length)}</span>
        </span>
        <button type="button" className="lightbox__close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="lightbox__stage">
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          aria-label="Previous photo"
          onClick={(e) => {
            stop(e)
            onStep(-1)
          }}
        >
          ‹
        </button>
        <figure key={index} className={`lightbox__figure ${dir > 0 ? 'from-right' : dir < 0 ? 'from-left' : 'zoom'}`} onClick={stop}>
          <img src={photo.src} alt={altFor(photo, index)} />
          {photo.caption && <figcaption>{photo.caption}</figcaption>}
        </figure>
        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          aria-label="Next photo"
          onClick={(e) => {
            stop(e)
            onStep(1)
          }}
        >
          ›
        </button>
      </div>

      <div className="lightbox__strip" onClick={stop}>
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`lightbox__thumb ${i === index ? 'is-active' : ''}`}
            aria-label={`Photo ${i + 1}`}
            aria-current={i === index}
            onClick={() => onJump(i)}
          >
            <img src={p.thumb} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}

/** Full-screen photo viewer state for a given list of photos. */
function useViewer(photos: Photo[]) {
  const [state, setState] = useState<{ index: number; dir: number } | null>(null)
  const open = (p: Photo) => setState({ index: photos.indexOf(p), dir: 0 })
  const step = useCallback(
    (d: number) =>
      setState((cur) => (cur === null ? cur : { index: (cur.index + d + photos.length) % photos.length, dir: d })),
    [photos.length],
  )
  const jump = useCallback(
    (i: number) => setState((cur) => (cur === null ? cur : { index: i, dir: i > cur.index ? 1 : i < cur.index ? -1 : 0 })),
    [],
  )
  const close = useCallback(() => setState(null), [])
  const viewer =
    state !== null && state.index >= 0 ? (
      <Lightbox photos={photos} index={state.index} dir={state.dir} onClose={close} onStep={step} onJump={jump} />
    ) : null
  return { open, viewer }
}

/** Gallery page: equal-size framed photo cards that rise in one by one. */
function PhotoGrid({ photos, onOpen }: { photos: Photo[]; onOpen: (p: Photo) => void }) {
  return (
    <div className="pgrid">
      {photos.map((p, i) => (
        <figure key={p.id} className="pcard reveal" style={{ '--i': i % 4 } as CSSProperties}>
          <button type="button" className="pcard__btn" onClick={() => onOpen(p)} aria-label={`View photo ${i + 1}`}>
            <span className="pcard__photo">
              <img
                src={p.thumb}
                alt={altFor(p, i)}
                width={p.width}
                height={p.height}
                loading={i < 8 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span className="pcard__zoom" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22">
                  <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M16 16l4.5 4.5M11 8v6M8 11h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
            </span>
            <figcaption className="pcard__label">
              <span className="pcard__num">No. {pad2(i + 1)}</span>
              {p.caption && <span className="pcard__caption">{p.caption}</span>}
            </figcaption>
          </button>
        </figure>
      ))}
    </div>
  )
}

function Nav({ page }: { page: Page }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`nav ${scrolled ? 'nav--solid' : ''}`} aria-label="Main">
      <a href={page === 'home' ? '#top' : '/'} className="nav__brand">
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
        {navFor(page).map((n) => (
          <li key={n.href}>
            <a
              href={n.href}
              aria-current={page === 'gallery' && n.href === '/gallery' ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {n.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="kente kente--thin" aria-hidden="true" />
      <p className="footer__name">{person.fullName}</p>
      <p className="footer__dates">
        {person.born} &nbsp;·&nbsp; {person.passed}
      </p>
      <p className="footer__note" lang="ee">
        {farewell.ewe}
      </p>
      <p className="footer__note footer__note--en">{farewell.english}</p>
      <p className="footer__rip">Rest in perfect peace</p>
      <p className="footer__credit">
        Developed by{' '}
        <a href="https://mary-immaculata-akussah-portfolio.vercel.app" target="_blank" rel="noopener">
          M.I.A
        </a>
      </p>
    </footer>
  )
}

/* ───────────────────────── HOME ───────────────────────── */

function Home() {
  const { open, viewer } = useViewer(homePhotos)
  const portrait = portraitPhoto

  return (
    <>
      <header id="top" className={`hero ${portrait ? 'hero--photo' : ''}`}>
        {portrait && (
          <div className="hero__bg">
            <img
              src={portrait.src}
              alt={`${person.fullName} (${person.nickname})`}
              width={portrait.width}
              height={portrait.height}
              fetchPriority="high"
              decoding="async"
            />
          </div>
        )}
        <div className="hero__shade" aria-hidden="true" />
        <div className="hero__inner">
          <p className="eyebrow hero__eyebrow bounce-in" style={delayStyle(0.1)}>
            In loving memory of
          </p>
          {!portrait && (
            <div className="portrait">
              <span className="portrait__monogram">{initials}</span>
            </div>
          )}
          <BouncyName name={person.fullName} delay={0.35} />
          <p className="hero__dates bounce-in" style={delayStyle(1.2)}>
            <span>{person.born}</span>
            <span className="hero__dash" aria-hidden="true" />
            <span>{person.passed}</span>
          </p>
          <p className="hero__nickname bounce-in" style={delayStyle(1.4)}>
            <span className="hero__nickname-label">Fondly known as</span>
            <span className="hero__nickname-list">
              {person.nicknames.map((n, i) => (
                <Fragment key={n}>
                  {i > 0 && (
                    <span className="hero__nickname-sep" aria-hidden="true">
                      {' · '}
                    </span>
                  )}
                  <em>“{n}”</em>
                </Fragment>
              ))}
            </span>
          </p>
          <p className="hero__epithet bounce-in" style={delayStyle(1.6)}>
            {person.epithet}
          </p>
          <div className="bounce-in hero__candle" style={delayStyle(1.85)}>
            <Candle />
          </div>
          {portrait && (
            <button
              type="button"
              className="hero__view bounce-in"
              style={delayStyle(2)}
              onClick={() => open(portrait)}
            >
              View photo
            </button>
          )}
          <a href="#life" className="hero__scroll bounce-in" style={delayStyle(2.1)}>
            Celebrate his life
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="kente" aria-hidden="true" />
      </header>

      <main>
        <section className="quote reveal">
          <blockquote>
            <p>“{person.quote.text}”</p>
            {person.quote.attribution && <cite>— {person.quote.attribution}</cite>}
          </blockquote>
        </section>

        <section id="life" className="section">
          <SectionHead eyebrow="Biography" title="A Life Well Lived" />
          <div className="story">
            {lifeStory.map((chapter, c) => (
              <section key={chapter.heading} className="story__chapter">
                <h3 className="reveal">{chapter.heading}</h3>
                {chapter.paragraphs.map((para, i) => (
                  <p key={i} className={`reveal ${c === 0 && i === 0 ? 'story__lead' : ''}`}>
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </section>

        {timeline.length > 0 && (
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
        )}

        {featuredPhotos.length > 0 && (
          <section id="moments" className="section">
            <SectionHead eyebrow="Remembering Paul" title="Cherished Moments" />
            <div className="featured">
              {featuredPhotos.map((p, i) => (
                <PhotoTile key={p.id} photo={p} index={i} onOpen={open} large />
              ))}
            </div>
            <div className="moments__more reveal">
              <a className="btn" href="/gallery">
                View all {allPhotos.length} photos
              </a>
            </div>
          </section>
        )}

        {tributes.length > 0 && (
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
        )}

        {services.length > 0 && (
          <section id="services" className="section">
            <SectionHead eyebrow="Services" title="Order of Services" />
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
        )}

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
      {viewer}
    </>
  )
}

/* ───────────────────────── GALLERY ───────────────────────── */

function Gallery() {
  const { open, viewer } = useViewer(allPhotos)

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">In loving memory of {person.fullName}</p>
        <h1>Photo Gallery</h1>
        <p className="page-head__sub">
          {person.born} — {person.passed} · {allPhotos.length} photos
        </p>
        <Ornament />
      </header>
      <main className="section section--gallery">
        <PhotoGrid photos={allPhotos} onOpen={open} />
        <div className="moments__more">
          <a className="btn btn--ghost" href="/">
            ← Back to his life story
          </a>
        </div>
      </main>
      {viewer}
    </>
  )
}

export default function App({ page = 'home' }: { page?: Page }) {
  useReveal()
  return (
    <>
      <Nav page={page} />
      {page === 'gallery' ? <Gallery /> : <Home />}
      <Footer />
    </>
  )
}
