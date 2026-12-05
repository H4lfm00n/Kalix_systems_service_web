import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import Hero3D from '../components/Hero3D'
import { INDUSTRIES, BUILDS, NOTES, PROCESS_STEPS, FOUNDERS } from '../data/content'

export default function Home() {
  return (
    <>
      <Seo
        title="Custom software for manufacturers, practices, real estate and AEC"
        description="KĀLIX Services designs and builds internal tools, client portals, integrations, dashboards and training platforms for manufacturers, law firms and clinics, real estate firms, and architecture & engineering practices."
      />

      <Hero3D />

      <section className="section" id="industries">
        <div className="wrap">
          <div className="head rv">
            <h2 className="h2" style={{ maxWidth: '17ch' }}>Four industries, learned from the inside.</h2>
            <p className="lede" style={{ maxWidth: '42ch' }}>
              We spend the first weeks with the people doing the work, so the software fits how your business actually runs.
            </p>
          </div>
          <div className="ind">
            {INDUSTRIES.map((ind, i) => (
              <Link key={ind.id} className="icard rv" to={`/services#${ind.id}`}>
                <img id={`still-${i}`} src={ind.still} alt={ind.alt} loading="lazy" />
                <span className="no">{ind.code}</span>
                <div className="cap">
                  <div>
                    <h3>{ind.name}</h3>
                    <p>{ind.summary}</p>
                  </div>
                  <span className="go" aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section build" id="build">
        <div className="wrap">
          <div className="bgrid">
            <div>
              <p className="kicker">What we build</p>
              <h2 className="h2">One system, shaped around the work.</h2>
              <ul className="kinds">
                {BUILDS.map((b) => (
                  <li key={b.title}><b>{b.title}</b><span>{b.desc}</span></li>
                ))}
              </ul>
            </div>
            <div className="stack" aria-hidden="true">
              <div className="screen s1 par1">
                <div className="bar2"><i /><i /><i /></div>
                <div className="dash">
                  <nav><b>Operations</b><span>Work orders</span><span>Quality</span><span>Inventory</span><span>Maintenance</span><span>Reports</span></nav>
                  <main>
                    <div className="kpis">
                      <div><small>OUTPUT</small><b>1,284</b></div>
                      <div><small>SCRAP</small><b>1.9%</b></div>
                      <div><small>DOWNTIME</small><b>42m</b></div>
                    </div>
                    <svg viewBox="0 0 300 110" style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <g stroke="#EEEDE8"><path d="M0 20 H300 M0 50 H300 M0 80 H300" /></g>
                      <path d="M0 90 L25 84 L50 86 L75 70 L100 74 L125 60 L150 64 L175 48 L200 52 L225 38 L250 42 L275 30 L300 26 L300 110 L0 110 Z" fill="#F4F2EE" />
                      <path d="M0 90 L25 84 L50 86 L75 70 L100 74 L125 60 L150 64 L175 48 L200 52 L225 38 L250 42 L275 30 L300 26" fill="none" stroke="#121211" strokeWidth="1.6" />
                      <circle cx="300" cy="26" r="3.5" fill="#EE4B08" />
                    </svg>
                    <div className="rows" style={{ marginTop: 6 }}>
                      <div><span>WO-4821</span><span className="who">Bracket assembly</span><span className="chip ok">On track</span></div>
                      <div><span>WO-4822</span><span className="who">Housing, rev B</span><span className="chip warn">Material</span></div>
                    </div>
                  </main>
                </div>
              </div>
              <div className="screen s2 par2" style={{ padding: 16 }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <b style={{ fontSize: 13 }}>Client portal</b><span className="chip ok">Signed in</span>
                </header>
                <div className="rows">
                  <div><span>Engagement letter</span><span /><span className="chip ok">Signed</span></div>
                  <div><span>ID documents</span><span /><span className="chip acc">Upload</span></div>
                  <div><span>Invoice #1042</span><span /><span className="chip">Pay</span></div>
                  <div><span>Next meeting</span><span /><span className="chip">Tue 10:00</span></div>
                </div>
              </div>
              <div className="screen s3 par3" style={{ padding: '16px 14px' }}>
                <small className="mono" style={{ fontSize: 9.5, color: '#5E5E58' }}>MODULE 3 OF 5</small>
                <b style={{ display: 'block', fontSize: 13, margin: '6px 0 10px', lineHeight: 1.25 }}>Lock-out / tag-out procedure</b>
                <div className="bar" style={{ marginBottom: 12 }}><i style={{ width: '60%' }} /></div>
                <div style={{ height: 70, borderRadius: 12, background: '#F1EFEA', marginBottom: 10 }} />
                <div style={{ height: 34, borderRadius: 999, background: '#121211', color: '#F6F5F2', display: 'grid', placeItems: 'center', fontSize: 11.5 }}>Continue</div>
              </div>
            </div>
          </div>
          <div className="notes">
            {NOTES.map((n) => (
              <p key={n.title}><b>{n.title}</b>{n.desc}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="work">
        <div className="wrap">
          <div className="head rv">
            <h2 className="h2">Selected work.</h2>
            <Link className="link" to="/case-studies">All case studies →</Link>
          </div>
          <div className="works">
            <Link className="wcard rv" to="/case-studies">
              <div className="wmedia">
                <span className="tag">Case study in progress</span>
                <div className="screen lms" style={{ position: 'relative', padding: 18 }}>
                  <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <b style={{ fontSize: 14 }}>My training</b><span className="chip">3 due this month</span>
                  </header>
                  <div className="course"><span className="th">01</span><span className="tx"><b>Site induction</b><small>Completed · certificate issued</small></span><span className="chip ok">Done</span></div>
                  <div className="course"><span className="th">02</span><span className="tx"><b>Lock-out / tag-out</b><small>Module 3 of 5</small></span><span className="chip acc">60%</span></div>
                  <div className="course"><span className="th">03</span><span className="tx"><b>Forklift refresher</b><small>Practical sign-off with supervisor</small></span><span className="chip warn">Due 12 Dec</span></div>
                </div>
              </div>
              <div className="meta"><span>W-01 · Training platform</span><span>Coming soon</span></div>
              <h3>A custom learning platform for a client team</h3>
              <p>Role-based courses, practical sign-offs and certification tracking, built around the client’s own procedures.</p>
            </Link>
            <Link className="wcard rv" to="/case-studies#plato">
              <div className="wmedia">
                <div className="screen" style={{ position: 'relative', padding: 18, width: '100%' }}>
                  <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <b style={{ fontSize: 14 }}>Tonight · Main site</b><span className="chip ok dotok">Open</span>
                  </header>
                  <div className="rows">
                    <div><span>Tables</span><span className="who">18 of 24 seated</span><span className="chip">75%</span></div>
                    <div><span>Rooms</span><span className="who">31 occupied · 4 to clean</span><span className="chip warn">4</span></div>
                    <div><span>Stock</span><span className="who">2 items below par</span><span className="chip acc">Reorder</span></div>
                  </div>
                </div>
              </div>
              <div className="meta"><span>W-02 · Hospitality</span><span>PLATO</span></div>
              <h3>Project PLATO: operations for restaurants and hotels</h3>
              <p>Offline-first resource and operations management, scaling from one site to many.</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="section process" id="process">
        <div className="wrap">
          <p className="kicker">How we work</p>
          <h2 className="h2" style={{ maxWidth: '16ch' }}>Measured twice. Built once.</h2>
          <p className="lede" style={{ marginTop: 20 }}>The same four stages on every project, from a two-month integration to a year-long platform.</p>
          <div className="track" aria-hidden="true"><i /></div>
          <div className="steps">
            {PROCESS_STEPS.map((s) => (
              <div key={s.code}><small>{s.code}</small><h3>{s.title}</h3><p>{s.desc}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="wrap">
          <div className="grid">
            <div className="rv">
              <h2>Tell us how your operation runs today<span className="dot">.</span></h2>
              <p className="lede" style={{ marginBottom: 34 }}>
                Send us the spreadsheet, the paper form, or the system everyone works around. We reply within one business day with questions and a rough approach.
              </p>
              <Link className="btn" to="/contact">Start a project <span className="ar" aria-hidden="true">→</span></Link>
            </div>
            <div className="rv">
              <div className="people">
                {FOUNDERS.map((f) => (
                  <div className="person" key={f.email}>
                    <small>{f.role}</small>
                    <b>{f.name}</b>
                    <a className="addr" href={`mailto:${f.email}`}>{f.email}</a>
                  </div>
                ))}
              </div>
              <p className="lede" style={{ marginTop: 26, fontSize: 16 }}>You talk to the people who design and build your system, from the first call to handover.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
