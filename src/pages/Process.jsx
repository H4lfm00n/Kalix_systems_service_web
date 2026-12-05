import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { PROCESS_STEPS, FAQ } from '../data/content'

export default function Process() {
  return (
    <>
      <Seo
        title="How we work"
        description="Map, design, build, hand over: how KĀLIX Services runs every custom software project, plus answers to common questions."
      />

      <section className="phead">
        <div className="wrap">
          <p className="kicker">How we work</p>
          <h1>Measured twice. Built once<span className="dot">.</span></h1>
          <p className="lede">The same four stages on every project, from a two-month integration to a year-long platform. You see working software early and often.</p>
        </div>
      </section>

      <section className="section process">
        <div className="wrap">
          <div className="track" aria-hidden="true" style={{ marginTop: 0 }}><i /></div>
          <div className="steps">
            {PROCESS_STEPS.map((s) => (
              <div key={s.code}><small>{s.code}</small><h3>{s.title}</h3><p>{s.desc}</p></div>
            ))}
          </div>
          <div className="faq" style={{ marginTop: 'clamp(72px,8vw,120px)' }}>
            {FAQ.map((f) => (
              <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact">
        <div className="wrap">
          <h2 style={{ maxWidth: '16ch' }}>Ready to map your operation<span className="dot">?</span></h2>
          <p className="lede" style={{ marginBottom: 34 }}>The first conversation is about how the work runs today. No slides, no obligation.</p>
          <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  )
}
