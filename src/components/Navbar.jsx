import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/#industries', label: 'Industries' },
  { to: '/services', label: 'What we build' },
  { to: '/case-studies', label: 'Work' },
  { to: '/process', label: 'How we work' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu on navigation and with Escape; lock page scroll while it is open.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
    <header className={`nav${solid || open || pathname !== '/' ? ' solid' : ''}`}>
      <div className="wrap">
        <Link className="brand" to="/" aria-label="KĀLIX Services home">
          <b>KĀLIX</b>
          <span>/ services</span>
        </Link>
        <nav className="navlinks" aria-label="Primary">
          {LINKS.map((l) =>
            l.to.startsWith('/#') ? (
              <Link key={l.to} to={l.to}>{l.label}</Link>
            ) : (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : undefined)}>
                {l.label}
              </NavLink>
            )
          )}
        </nav>
        <div className="navright">
          <Link className="btn navcta" to="/contact">
            Start a project <span className="ar" aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
    {/* Rendered outside <header>: its backdrop-filter would otherwise clip this fixed overlay. */}
    {open && (
        <nav id="mobile-nav" className="mnav" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          <Link className="btn" to="/contact" onClick={() => setOpen(false)}>
            Start a project <span className="ar" aria-hidden="true">→</span>
          </Link>
        </nav>
      )}
    </>
  )
}
