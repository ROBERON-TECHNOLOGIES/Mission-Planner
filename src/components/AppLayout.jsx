import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SiteFooter from './SiteFooter'

const NAV_LINKS = [
  { to: '/learning', label: 'Learn' },
  { to: '/build', label: 'Build' },
  { to: '/community', label: 'Community' },
  { to: '/about', label: 'About' },
]

function GlitchText({ text, className = '' }) {
  return (
    <span className={`glitch-text ${className}`.trim()} aria-hidden="true">
      {[...text].map((char, index) => (
        <span
          key={`${char}-${index}`}
          className="glitch-char"
          data-char={char === ' ' ? '\u00a0' : char}
          style={{ '--glitch-index': index }}
        >
          {char === ' ' ? '\u00a0' : char}
        </span>
      ))}
    </span>
  )
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const menuRef = useRef(null)
  const navRef = useRef(null)

  useEffect(() => {
    setNavOpen(false)
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const labels = {
      '/home': 'Home',
      '/learning': 'Learn',
      '/build': 'Build',
      '/community': 'Community',
      '/about': 'About',
      '/app': 'Workspace',
      '/app/dashboard': 'Workspace',
      '/app/learning': 'Learning workspace',
      '/app/projects': 'Projects',
      '/app/community': 'Community workspace',
      '/app/account': 'Account',
    }
    document.title = `${labels[location.pathname] || 'Missing Manual'} | Missing Manual`
  }, [location.pathname])

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)

      if (
        navOpen &&
        !navRef.current?.contains(event.target) &&
        !event.target.closest('.nav-toggle')
      ) {
        setNavOpen(false)
      }
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNavOpen(false)
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [navOpen])

  useEffect(() => {
    document.body.style.overflow = navOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [navOpen])

  const handleLogout = async () => {
    setMenuOpen(false)
    setNavOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__left">
          <button
            type="button"
            className={`nav-toggle${navOpen ? ' is-open' : ''}`}
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={navOpen}
            aria-controls="mobile-nav"
            onClick={() => setNavOpen((open) => !open)}
          >
            <svg className="nav-toggle__icon" viewBox="0 0 24 24" aria-hidden>
              <path className="nav-toggle__line nav-toggle__line--top" d="M5 7h14" />
              <path className="nav-toggle__line nav-toggle__line--mid" d="M5 12h14" />
              <path className="nav-toggle__line nav-toggle__line--bot" d="M5 17h14" />
            </svg>
          </button>

          <NavLink
            to="/home"
            className="site-header__brand"
            aria-label="Missing Manual home"
            data-glitch="MISSING · MANUAL"
          >
            <span className="site-header__wordmark">
              <GlitchText text="MISSING" />
              <i aria-hidden="true">·</i>
              <GlitchText text="MANUAL" />
            </span>
          </NavLink>
        </div>

        <nav className="site-nav site-nav--desktop" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `site-nav__link${isActive ? ' is-active' : ''}`
              }
              data-glitch={link.label}
            >
              <GlitchText text={link.label} className="site-nav__label" />
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <NavLink to="/build" className="header-cta">
            Start Building
          </NavLink>

          {user ? (
            <div className="profile-menu" ref={menuRef}>
              <button
                type="button"
                className="profile-btn"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span className="profile-btn__avatar" aria-hidden>
                  {getInitials(user.name) || 'MM'}
                </span>
              </button>

              {menuOpen ? (
                <div className="profile-dropdown" role="menu">
                  <div className="profile-dropdown__meta">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      navigate('/contact')
                    }}
                  >
                    Contact support
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="is-danger"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <NavLink to="/login" className="header-login">
              Log in
            </NavLink>
          )}
        </div>
      </header>

      <div
        className={`mobile-nav-backdrop${navOpen ? ' is-open' : ''}`}
        aria-hidden={!navOpen}
        onClick={() => setNavOpen(false)}
      />

      <nav
        id="mobile-nav"
        ref={navRef}
        className={`mobile-nav${navOpen ? ' is-open' : ''}`}
        aria-label="Mobile"
        aria-hidden={!navOpen}
      >
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `mobile-nav__link${isActive ? ' is-active' : ''}`
            }
            onClick={() => setNavOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}

        <NavLink
          to="/build"
          className="mobile-nav__cta"
          onClick={() => setNavOpen(false)}
        >
          Start Building
        </NavLink>
      </nav>

      <main className="app-shell__main">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  )
}
