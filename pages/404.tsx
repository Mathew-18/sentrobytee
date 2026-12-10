import { LocalLink } from '../components/LocalLink'
import { Eyebrow } from '../components/Shared'
export default function Missing() {
  return (
    <section className="section dark missing">
      <div className="wrap">
        <Eyebrow>404</Eyebrow>
        <h1>Page not found.</h1>
        <p>Explore the service directory or return to the homepage.</p>
        <div className="actions">
          <LocalLink className="btn primary" href="/services">
            Explore services
          </LocalLink>
          <LocalLink href="/" className="btn secondary">
            Return home
          </LocalLink>
        </div>
      </div>
    </section>
  )
}
