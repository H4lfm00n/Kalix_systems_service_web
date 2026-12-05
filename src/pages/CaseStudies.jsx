import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { CASE_STUDIES } from '../data/content'

export default function CaseStudies() {
  return (
    <>
      <Seo
        title="Work"
        description="Systems KĀLIX has designed and built: Project PLATO for restaurant and hotel operations, and Project ARGUS for autonomous navigation."
      />

      <section className="phead">
        <div className="wrap">
          <p className="kicker">Work</p>
          <h1>Deployed in the field, not just the pitch deck<span className="dot">.</span></h1>
          <p className="lede">A sample of systems we have engineered. More client case studies, including a custom learning platform, are on the way.</p>
        </div>
      </section>

      {CASE_STUDIES.map((cs) => (
        <section key={cs.id} id={cs.id} className="cs">
          <div className="wrap">
            <p className="kicker">{cs.tag}</p>
            <h2 className="h2">{cs.title}</h2>
            <p className="lede" style={{ marginTop: 16 }}><b style={{ color: 'var(--ink)', fontWeight: 600 }}>{cs.subtitle}.</b> {cs.description}</p>
            <div className="points">
              {cs.points.map((p) => (
                <div key={p.title}><b>{p.title}</b><p>{p.desc}</p></div>
              ))}
            </div>
            <div className="tags">
              {cs.stack.map((t) => (
                <span key={t} className="tag2">{t}</span>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="section contact" style={{ borderTop: '1px solid var(--rule)' }}>
        <div className="wrap">
          <h2 style={{ maxWidth: '16ch' }}>Have a project like these<span className="dot">?</span></h2>
          <p className="lede" style={{ marginBottom: 34 }}>Tell us what you are building and we will tell you honestly whether we are the right fit.</p>
          <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  )
}
