import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { INDUSTRIES } from '../data/content'

const CYCLE_MS = 9000
// Poster for the first scene is framed like the live hero; the others reuse the card stills.
const POSTERS = ['/3d/stills/hero-poster.jpg', ...INDUSTRIES.slice(1).map((i) => i.still)]

// The live 3D needs WebGL, a wide screen and a connection that can afford ~20 MB of models.
function canRun3D() {
  if (window.innerWidth <= 900) return false
  const c = navigator.connection
  if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return false
  try {
    const t = document.createElement('canvas')
    return !!(t.getContext('webgl2') || t.getContext('webgl'))
  } catch {
    return false
  }
}

export default function Hero3D() {
  const heroRef = useRef(null)
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(false)

  // Start the 3D engine once the page is idle; keep the poster if it cannot run.
  useEffect(() => {
    if (!canRun3D()) return undefined
    let engine = null
    let cancelled = false
    const start = () =>
      import('../three/heroScene.js')
        .then(({ startHeroScene }) => {
          if (cancelled || !heroRef.current) return
          try {
            engine = startHeroScene(heroRef.current, {
              onScene: (i) => {
                setActive(i)
                setLive(true)
              },
            })
          } catch (e) {
            console.warn('3D hero unavailable, showing the poster instead.', e)
          }
        })
        .catch((e) => console.warn('3D hero failed to load.', e))
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      if (engine) engine.dispose()
    }
  }, [])

  // Without the live 3D, rotate the industry stills on the same rhythm.
  useEffect(() => {
    if (live || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const t = window.setInterval(() => setActive((a) => (a + 1) % INDUSTRIES.length), CYCLE_MS)
    return () => window.clearInterval(t)
  }, [live, active])

  return (
    <section ref={heroRef} className={`hero${live ? ' is-live' : ''}`} id="top" aria-label="Introduction" style={{ '--cycle': `${CYCLE_MS / 1000}s` }}>
      <canvas id="stage" aria-label="Live 3D model of the selected industry" role="img" />
      <img className="poster" src={POSTERS[active]} alt={INDUSTRIES[active].alt} />
      <div className="scrim" aria-hidden="true" />
      <div id="fade" aria-hidden="true"><span>Loading scene</span></div>
      <svg id="leader" aria-hidden="true">
        <path id="leaderPath" d="" fill="none" stroke="#EE4B08" strokeWidth="1.5" />
        <circle id="leaderEnd" r="4" fill="#EE4B08" cx="-10" cy="-10" />
      </svg>
      <div className="live" id="liveTag">{`${INDUSTRIES[active].code} · ${INDUSTRIES[active].name.toUpperCase()}`}</div>

      <div className="uidock" id="uidock" aria-live="polite">
        <div className={`ui${active === 0 ? ' on' : ''}`} data-i="0">
          <header><b>Line 2 · Assembly</b><span className="chip ok dotok">Running</span></header>
          <div className="wo">
            <div className="t"><span>WO-4821 · Bracket assembly</span><span>342 / 500</span></div>
            <div className="bar"><i style={{ width: '68%' }} /></div>
          </div>
          <div className="rows">
            <div><span>CNC-03</span><span className="who">Milling · op 20</span><span className="chip ok">98%</span></div>
            <div><span>PRS-01</span><span className="who">Tool change</span><span className="chip warn">12 min</span></div>
            <div><span>QC-02</span><span className="who">First-off inspection</span><span className="chip acc">Waiting</span></div>
          </div>
          <svg className="spark" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 34 L30 30 L60 32 L90 22 L120 25 L150 18 L180 20 L210 12 L240 16 L270 9 L300 11 L300 46 L0 46 Z" fill="#F1F0EC" />
            <path d="M0 34 L30 30 L60 32 L90 22 L120 25 L150 18 L180 20 L210 12 L240 16 L270 9 L300 11" fill="none" stroke="#121211" strokeWidth="1.5" />
            <circle cx="300" cy="11" r="3" fill="#EE4B08" />
          </svg>
          <div className="foot"><span>Output / hour</span><span>Shift B</span></div>
        </div>
        <div className={`ui${active === 1 ? ' on' : ''}`} data-i="1">
          <header><b>Thursday, 28 Nov</b><em>14 appointments</em></header>
          <div className="rows">
            <div><span>09:00</span><span className="who">R. Mehta · Initial consult</span><span className="chip ok">Checked in</span></div>
            <div><span>09:45</span><span className="who">J. Okafor · Follow-up</span><span className="chip">Room 1</span></div>
            <div><span>10:30</span><span className="who">New client · Intake</span><span className="chip acc">Form signed</span></div>
            <div><span>11:15</span><span className="who">L. Duarte · Review</span><span className="chip">Room 2</span></div>
            <div><span>12:00</span><span className="who">A. Haile · Documents</span><span className="chip warn">Unpaid</span></div>
          </div>
          <div className="foot"><span>3 intake forms to review</span><span>Front desk</span></div>
        </div>
        <div className={`ui${active === 2 ? ' on' : ''}`} data-i="2">
          <header><b>Harbour Court · Block B</b><em>16 units</em></header>
          <div className="wo">
            <div className="t"><span>Rent collected · Nov</span><span>14 / 16</span></div>
            <div className="bar"><i style={{ width: '87%' }} /></div>
          </div>
          <div className="rows">
            <div><span>B-301</span><span className="who">Let · renews Mar</span><span className="chip ok">Paid</span></div>
            <div><span>B-303</span><span className="who">Vacant · viewing Sat</span><span className="chip acc">Vacant</span></div>
            <div><span>B-204</span><span className="who">Notice · ends 31 Dec</span><span className="chip warn">Notice</span></div>
            <div><span>B-102</span><span className="who">Let · maintenance open</span><span className="chip">1 ticket</span></div>
          </div>
          <div className="foot"><span>Portfolio · 3 sites</span><span>Owner view</span></div>
        </div>
        <div className={`ui${active === 3 ? ' on' : ''}`} data-i="3">
          <header><b>RFI-023</b><span className="chip acc">Open</span></header>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.4, fontWeight: 600 }}>Column C3 base plate: confirm anchor bolt layout against S-120 rev C</p>
          <div className="rows">
            <div><span>FROM</span><span className="who">Site · Level 2</span><span /></div>
            <div><span>TO</span><span className="who">Structural engineer</span><span /></div>
            <div><span>DUE</span><span className="who">Fri 29 Nov</span><span className="chip warn">2 days</span></div>
            <div><span>DOC</span><span className="who">S-120_rev-C.pdf</span><span className="chip">PDF</span></div>
          </div>
          <div className="foot"><span>Register · 23 RFIs · 4 open</span><span>Package 02</span></div>
        </div>
      </div>

      <div className="hero-copy">
        <div className="wrap">
          <div className="inner">
            <h1 aria-label="Software, built to the shape of your business.">
              <span className="ln"><span style={{ animationDelay: '.1s' }}>Software,</span></span>
              <span className="ln"><span style={{ animationDelay: '.2s' }}>built to the shape</span></span>
              <span className="ln"><span style={{ animationDelay: '.3s' }}>of your business<span className="dot">.</span></span></span>
            </h1>
            <p className="lede fadein">
              We design and build the internal tools, client portals and integrations that off-the-shelf products never quite fit, for manufacturers, law firms and clinics, real estate firms, and architecture &amp; engineering practices.
            </p>
            <div className="ctas fadein" style={{ animationDelay: '.65s' }}>
              <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
              <Link className="link" to="/process">See how we work</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <div className="wrap" role="group" aria-label="Choose an industry">
          {INDUSTRIES.map((ind, i) => (
            <button
              key={ind.id}
              className={`tab${active === i ? ' on' : ''}`}
              type="button"
              data-i={i}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              <i />
              <small>{ind.code}</small>
              <span>{ind.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
