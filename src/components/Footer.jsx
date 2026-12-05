import { Link } from 'react-router-dom'
import { INDUSTRIES, FOUNDERS } from '../data/content'

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fgrid">
          <div>
            <Link className="brand" to="/" aria-label="KĀLIX Services home">
              <b>KĀLIX</b>
              <span>/ services</span>
            </Link>
            <p>Custom software for manufacturers, professional practices, real estate firms and architecture &amp; engineering teams.</p>
          </div>
          <div>
            <h4>INDUSTRIES</h4>
            {INDUSTRIES.map((i) => (
              <Link key={i.id} to={`/services#${i.id}`}>{i.name}</Link>
            ))}
          </div>
          <div>
            <h4>COMPANY</h4>
            <Link to="/services">What we build</Link>
            <Link to="/case-studies">Work</Link>
            <Link to="/process">How we work</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Start a project</Link>
          </div>
          <div>
            <h4>CONTACT</h4>
            {FOUNDERS.map((f) => (
              <a key={f.email} href={`mailto:${f.email}`}>{f.email}</a>
            ))}
            <a href="https://kalixsystems.com" target="_blank" rel="noopener noreferrer">kalixsystems.com</a>
          </div>
        </div>
        <div className="fbottom">
          <span>© {new Date().getFullYear()} KĀLIX Systems · Services</span>
          <span>Manufacturing · Professional services · Real estate · Architecture &amp; engineering</span>
        </div>
      </div>
    </footer>
  )
}
