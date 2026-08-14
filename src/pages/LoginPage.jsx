import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logo from '../assets/logo.png'
import drone from '../assets/drone.png'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, signup, socialLogin, loading, error, setError } = useAuth()

  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)

    try {
      if (isSignUp) {
        await signup(name, email, password)
      } else {
        await login(email, password)
      }
      navigate('/home', { replace: true })
    } catch {
      // error already stored in auth context
    }
  }

  const handleSocial = async (provider) => {
    try {
      await socialLogin(provider)
      navigate('/home', { replace: true })
    } catch {
      // shown via error banner
    }
  }

  return (
    <div className="login-page">
      <div className="login-page__glow" aria-hidden />

      <div className="login-shell">
        <section className="login-hero">
          <header className="brand">
            <img src={logo} alt="missing manual" className="brand__logo" />
            <div className="brand__text">
              <span className="brand__name">missing manual</span>
              <span className="brand__tagline">Learn • Build • Innovate</span>
            </div>
          </header>

          <div className="login-hero__copy">
            <h1 className="login-hero__title">
              Learn.
              <br />
              Build.
              <br />
              <span className="gradient-text">Take Flight.</span>
            </h1>
            <p className="login-hero__desc">
              Industry-focused courses in drones and robotics to turn your ideas
              into real world impact.
            </p>
            <Link to="/learning" className="explore-btn">
              <span className="explore-btn__play" aria-hidden>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              Explore Courses
              <span className="explore-btn__arrow" aria-hidden>
                →
              </span>
            </Link>
          </div>

          <div className="hero-visual">
            <div className="hero-visual__ring" aria-hidden />
            <img src={drone} alt="Quadcopter drone" className="hero-visual__drone" />
          </div>

          <ul className="stats" aria-label="Platform highlights">
            <li className="stats__item">
              <span className="stats__icon" aria-hidden>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M12 12l-7-3 7-3 7 3-7 3z" />
                  <path d="M5 9v3l7 3 7-3V9" />
                  <path d="M8 14.5V17l4 2 4-2v-2.5" />
                </svg>
              </span>
              <div>
                <strong>Build</strong>
                <span>Start with a real project</span>
              </div>
            </li>
            <li className="stats__divider" aria-hidden />
            <li className="stats__item">
              <span className="stats__icon" aria-hidden>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 16h4l2-4h4l2 4h4" />
                  <rect x="9" y="4" width="6" height="8" rx="1" />
                  <path d="M12 12v4" />
                </svg>
              </span>
              <div>
                <strong>Learn</strong>
                <span>Understand by doing</span>
              </div>
            </li>
            <li className="stats__divider" aria-hidden />
            <li className="stats__item">
              <span className="stats__icon" aria-hidden>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="9" cy="8" r="3" />
                  <circle cx="16" cy="9" r="2.5" />
                  <path d="M3 19c0-3 2.5-5 6-5s6 2 6 5" />
                  <path d="M14 19c0-2 1.5-3.5 4-3.5 1.2 0 2.2.4 3 1" />
                </svg>
              </span>
              <div>
                <strong>Share</strong>
                <span>Make progress with people</span>
              </div>
            </li>
          </ul>
        </section>

        <section className="login-card" aria-labelledby="login-heading">
          <div className="login-card__header">
            <div>
              <h2 id="login-heading">{isSignUp ? 'Create your account' : 'Welcome back'}</h2>
              <p className="login-card__sub">
                {isSignUp ? 'Start building your learning journey.' : 'Log in to continue your learning journey.'}
              </p>
            </div>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {isSignUp ? (
              <label className="field">
                <span className="field__label">Full name</span>
                <div className="field__control">
                  <span className="field__icon" aria-hidden>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="8" r="3.5" />
                      <path d="M4.5 20c.8-3.2 3.3-5 7.5-5s6.7 1.8 7.5 5" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </label>
            ) : null}

            <label className="field">
              <span className="field__label">Email address</span>
              <div className="field__control">
                <span className="field__icon" aria-hidden>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 7 9-7" />
                  </svg>
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="field">
              <span className="field__label">Password</span>
              <div className="field__control">
                <span className="field__icon" aria-hidden>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder={isSignUp ? 'Create a password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="field__eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6A2 2 0 0 0 12 14a2 2 0 0 0 1.4-.6" />
                      <path d="M9.9 5.1A10.5 10.5 0 0 1 12 5c5 0 9.3 3.1 11 7.5a11.4 11.4 0 0 1-4.2 5.1" />
                      <path d="M6.7 6.7A11.3 11.3 0 0 0 1 12.5C2.7 16.9 7 20 12 20a10.5 10.5 0 0 0 4.1-.8" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12.5C2.7 8.1 7 5 12 5s9.3 3.1 11 7.5C21.3 16.9 17 20 12 20S2.7 16.9 1 12.5z" />
                      <circle cx="12" cy="12.5" r="3.5" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            {!isSignUp ? (
              <div className="login-form__row">
                <button type="button" className="link-btn">Forgot password?</button>
              </div>
            ) : null}

            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (isSignUp ? 'Creating account...' : 'Signing in...') : (isSignUp ? 'Create account' : 'Log in')}
              {!loading ? <span aria-hidden>→</span> : null}
            </button>
          </form>

          <div className="divider">
            <span>or continue with</span>
          </div>

          <div className="social-row">
            <button type="button" className="social-btn" onClick={() => handleSocial('Google')} disabled={loading}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-1.5 3.6-5.1 3.6-3.1 0-5.6-2.5-5.6-5.6S8.9 6.2 12 6.2c1.8 0 3 .7 3.7 1.4l2.5-2.4C16.8 3.8 14.6 2.8 12 2.8 6.9 2.8 2.8 6.9 2.8 12S6.9 21.2 12 21.2c5.2 0 8.6-3.6 8.6-8.7 0-.6-.1-1-.2-1.5H12z" />
                <path fill="#34A853" d="M3.9 7.5l3 2.2C7.7 7.5 9.7 6.2 12 6.2c1.8 0 3 .7 3.7 1.4l2.5-2.4C16.8 3.8 14.6 2.8 12 2.8 8.5 2.8 5.5 4.8 3.9 7.5z" />
                <path fill="#FBBC05" d="M12 21.2c2.5 0 4.6-.8 6.1-2.2l-3-2.4c-.8.6-1.9 1-3.1 1-3.5 0-6.5-2.4-7.6-5.6l-3 2.3C3.1 18.4 7.2 21.2 12 21.2z" />
                <path fill="#4285F4" d="M20.6 11H12v3.6h5.1c-.2 1.2-1 2.4-2 3.1l3 2.4c1.8-1.6 2.9-4.1 2.9-7.1 0-.6-.1-1-.2-1.5z" />
              </svg>
              Google
            </button>
            <button type="button" className="social-btn" onClick={() => handleSocial('Apple')} disabled={loading}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                <path d="M16.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.7-3.1-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1-.1 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.1-.8-2.1-3.7zM14.4 6.5c.6-.7 1-1.7.9-2.7-0.9.1-1.9.6-2.5 1.3-.6.6-1.1 1.6-1 2.6 1 .1 1.9-.5 2.6-1.2z" />
              </svg>
              Apple
            </button>
            <button type="button" className="social-btn" onClick={() => handleSocial('Microsoft')} disabled={loading}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <rect x="2" y="2" width="9" height="9" fill="#F25022" />
                <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
                <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
                <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
              </svg>
              Microsoft
            </button>
          </div>

          <p className="signup-line">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              className="link-btn link-btn--strong"
              onClick={() => {
                setIsSignUp((value) => !value)
                setError(null)
              }}
            >
              {isSignUp ? 'Log in' : 'Sign up'}
            </button>
          </p>

        </section>
      </div>
    </div>
  )
}
