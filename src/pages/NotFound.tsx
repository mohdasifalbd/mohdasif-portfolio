import { Home, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found (404)" canonicalPath="/404" />
      <section className="not-found-section">
        <Container size="narrow">
          <div className="not-found-art">
            <span className="not-found-code">404</span>
            <div className="not-found-ring" />
          </div>

          <span className="eyebrow">RESOURCE NOT LOCATED</span>
          <h1 className="not-found-title">Page Not Found<span>.</span></h1>
          <p className="not-found-desc">
            The page or resource you requested does not exist on this server, or has been reorganized within the portfolio.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="button button-primary">
              <Home size={16} />
              <span>Return to Homepage</span>
            </Link>
            <Link to="/skills" className="button button-ghost">
              <Search size={16} />
              <span>Explore Skills</span>
            </Link>
          </div>

          <div className="quick-nav-links">
            <span>Direct shortcuts:</span>
            <Link to="/about">About</Link>
            <Link to="/journey">Journey</Link>
            <Link to="/skills">Skills</Link>
            <Link to="/resume">Resume</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </Container>
      </section>
    </>
  )
}
