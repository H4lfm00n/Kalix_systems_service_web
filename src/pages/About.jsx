import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { FOUNDERS, NOTES } from '../data/content'

export default function About() {
  return (
    <>
      <Seo
        title="About"
        description="KĀLIX Services is the software studio of KĀLIX Systems. You work directly with the founders who design and build your system."
      />

      <section className="phead">
        <div className="wrap">
          <p className="kicker">About</p>
          <h1>The people who design it are the people who build it<span className="dot">.</span></h1>
          <p className="lede">KĀLIX Services is the software studio of KĀLIX Systems. We build custom software for operating businesses, and you work with us directly from the first call to handover.</p>
        </div>
      </section>

      <section className="section process">
        <div className="wrap">
          <p className="kicker">The founders</p>
          <div className="people" style={{ marginTop: 24 }}>
            {FOUNDERS.map((f) => (
              <div className="person" key={f.email}>
                <small style={{ color: 'var(--night-3)' }}>{f.role}</small>
                <b style={{ fontSize: 'clamp(26px,2.6vw,36px)', fontFamily: 'var(--display)' }}>{f.name}</b>
                <a className="addr" href={`mailto:${f.email}`} style={{ color: 'var(--night-2)' }}>{f.email}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">How we hold ourselves to account</p>
          <h2 className="h2" style={{ maxWidth: '18ch' }}>Standards that apply to every project.</h2>
          <div className="notes">
            {NOTES.map((n) => (
              <p key={n.title}><b>{n.title}</b>{n.desc}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact" style={{ borderTop: '1px solid var(--rule)' }}>
        <div className="wrap">
          <h2 style={{ maxWidth: '14ch' }}>Want to work with us<span className="dot">?</span></h2>
          <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  )
}
