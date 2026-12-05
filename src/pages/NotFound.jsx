import { Link } from 'react-router-dom'
import Seo from '../components/Seo'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="The page you are looking for does not exist." />
      <section className="phead" style={{ minHeight: '60vh' }}>
        <div className="wrap">
          <p className="kicker">404</p>
          <h1>This page doesn’t exist<span className="dot">.</span></h1>
          <p className="lede" style={{ marginBottom: 34 }}>It may have moved, or the link may be wrong.</p>
          <Link className="btn" to="/">Back to home <span className="ar" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  )
}
