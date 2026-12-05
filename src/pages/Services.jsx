import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { INDUSTRIES, BUILDS, NOTES } from '../data/content'

export default function Services() {
  return (
    <>
      <Seo
        title="What we build"
        description="Internal tools, client portals, integrations, dashboards and training platforms, built for manufacturing, professional services, real estate and architecture & engineering."
      />

      <section className="phead">
        <div className="wrap">
          <p className="kicker">What we build</p>
          <h1>Software for the work your off-the-shelf tools don’t fit<span className="dot">.</span></h1>
          <p className="lede">Most of what we build falls into five kinds of software. Most clients end up with two or three of them, connected to the systems they already run.</p>
        </div>
      </section>

      <section className="section build" style={{ paddingTop: 'clamp(56px,7vw,96px)' }}>
        <div className="wrap">
          <ul className="kinds" style={{ marginTop: 0 }}>
            {BUILDS.map((b) => (
              <li key={b.title}><b>{b.title}</b><span>{b.desc}</span></li>
            ))}
          </ul>
          <div className="notes">
            {NOTES.map((n) => (
              <p key={n.title}><b>{n.title}</b>{n.desc}</p>
            ))}
          </div>
        </div>
      </section>

      {INDUSTRIES.map((ind, i) => (
        <section key={ind.id} id={ind.id} className="cs">
          <div className="wrap">
            <div className={`split${i % 2 ? ' rev' : ''}`}>
              <div className="media">
                <img src={ind.still} alt={ind.alt} loading="lazy" />
              </div>
              <div>
                <p className="kicker">{ind.code} · {ind.name}</p>
                <h2 className="h3">{ind.summary}</h2>
                <ul className="list">
                  {ind.problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="tags">
                  {ind.systems.map((s) => (
                    <span key={s} className="tag2">{s}</span>
                  ))}
                </div>
                <p style={{ marginTop: 28 }}>
                  <Link className="link" to="/contact">Talk to us about {ind.name.toLowerCase()} →</Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="section contact" style={{ borderTop: '1px solid var(--rule)' }}>
        <div className="wrap">
          <h2 style={{ maxWidth: '18ch' }}>Not sure what you need yet<span className="dot">?</span></h2>
          <p className="lede" style={{ marginBottom: 34 }}>Tell us what is slowing the team down. We will tell you whether to build, buy, or connect what you already have.</p>
          <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  )
}
