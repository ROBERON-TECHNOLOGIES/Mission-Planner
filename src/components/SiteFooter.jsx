import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api'

const links = [
  { to: '/learning', label: 'Learn' },
  { to: '/build', label: 'Build' },
  { to: '/community', label: 'Community' },
  { to: '/about', label: 'About' },
]

export default function SiteFooter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')

  const handleNewsletter = async (event) => {
    event.preventDefault()
    setStatus('')
    try {
      const result = await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setStatus(result.message)
      setEmail('')
    } catch (error) {
      setStatus(error.message)
    }
  }

  return (
    <footer className="mm-footer">
      <div className="mm-footer__top mm-container">
        <div className="mm-footer__brand">
          <Link to="/home" className="mm-footer__wordmark">MISSING<span>·</span>MANUAL</Link>
          <h2>Unlearn boring.</h2>
          <p>Learn, build, and get better at engineering by making something real.</p>
        </div>

        <nav className="mm-footer__links" aria-label="Footer">
          {links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="mm-footer__newsletter">
          <p className="mm-kicker">Stay in the loop</p>
          <h3>Useful updates.<br />No noise.</h3>
          <form onSubmit={handleNewsletter}>
            <label className="sr-only" htmlFor="mm-footer-email">Email address</label>
            <input id="mm-footer-email" type="email" placeholder="you@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit" aria-label="Subscribe">→</button>
          </form>
          {status ? <p className="mm-form-status">{status}</p> : null}
        </div>
      </div>
      <div className="mm-footer__bottom mm-container">
        <span>© 2026 Missing Manual</span>
        <span>Built by people who'd rather be soldering.</span>
      </div>
    </footer>
  )
}
