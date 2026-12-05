import { useState } from 'react'
import Seo from '../components/Seo'
import { INDUSTRIES, BUILDS, FOUNDERS } from '../data/content'

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xvzellne'
const TIMELINES = ['As soon as possible', '1–3 months', '3–6 months', 'More than 6 months', 'Just exploring']

export default function Contact() {
  const [status, setStatus] = useState('idle') // idle | submitting | success | error

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('submitting')
    const form = e.currentTarget
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (res.ok) {
        setStatus('success')
        form.reset()
      } else setStatus('error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <Seo
        title="Start a project"
        description="Tell KĀLIX Services how your operation runs today. We reply within one business day with questions and a rough approach."
      />

      <section className="phead">
        <div className="wrap">
          <p className="kicker">Start a project</p>
          <h1>Tell us how your operation runs today<span className="dot">.</span></h1>
          <p className="lede">The spreadsheet, the paper form, the system everyone works around. The more you tell us, the more useful our first reply will be.</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap cgrid">
          <div>
            {status === 'success' ? (
              <div className="notice ok" role="status">
                <b>Thanks, we have your message.</b> We reply within one business day.
              </div>
            ) : (
              <form className="form" onSubmit={handleSubmit}>
                <div className="field">
                  <label htmlFor="c-name">Name *</label>
                  <input id="c-name" name="name" required autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="c-email">Work email *</label>
                  <input id="c-email" name="email" type="email" required autoComplete="email" />
                </div>
                <div className="field">
                  <label htmlFor="c-company">Company</label>
                  <input id="c-company" name="company" autoComplete="organization" />
                </div>
                <div className="field">
                  <label htmlFor="c-phone">Phone (optional)</label>
                  <input id="c-phone" name="phone" type="tel" autoComplete="tel" />
                </div>
                <div className="field">
                  <label htmlFor="c-industry">Industry</label>
                  <select id="c-industry" name="industry" defaultValue="">
                    <option value="" disabled>Select one</option>
                    {INDUSTRIES.map((i) => <option key={i.id}>{i.name}</option>)}
                    <option>Other</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="c-need">What you need</label>
                  <select id="c-need" name="need" defaultValue="">
                    <option value="" disabled>Select one</option>
                    {BUILDS.map((b) => <option key={b.title}>{b.title}</option>)}
                    <option>Not sure yet</option>
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="c-timeline">Timeline</label>
                  <select id="c-timeline" name="timeline" defaultValue="">
                    <option value="" disabled>Select one</option>
                    {TIMELINES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="c-details">How does the work run today, and what gets in the way? *</label>
                  <textarea id="c-details" name="details" required />
                </div>
                <div className="hp" aria-hidden="true">
                  <label htmlFor="c-gotcha">Leave this field empty</label>
                  <input id="c-gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" />
                </div>
                {status === 'error' && (
                  <p className="notice err" role="alert">
                    The message did not send. Please try again, or email {FOUNDERS[1].email} directly.
                  </p>
                )}
                <div className="field full">
                  <button className="btn" type="submit" disabled={status === 'submitting'} style={{ alignSelf: 'flex-start' }}>
                    {status === 'submitting' ? 'Sending…' : 'Send'} <span className="ar" aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="side">
            <div>
              <p className="kicker" style={{ marginBottom: 10 }}>Talk to a founder directly</p>
              {FOUNDERS.map((f) => (
                <p key={f.email} style={{ margin: '0 0 8px' }}>
                  <b style={{ fontWeight: 600 }}>{f.name}</b><br />
                  <a href={`mailto:${f.email}`} style={{ color: 'var(--ink-2)' }}>{f.email}</a>
                </p>
              ))}
            </div>
            <div>
              <p className="kicker" style={{ marginBottom: 10 }}>What happens next</p>
              <ol>
                <li>We read your message and reply within one business day.</li>
                <li>A short call to understand how the work runs today.</li>
                <li>A written scope with milestones, timeline and cost.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
