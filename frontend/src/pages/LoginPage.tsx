import { FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'

const HERO_IMAGE = 'https://images.pexels.com/photos/30677714/pexels-photo-30677714.jpeg?auto=compress&cs=tinysrgb&w=1800'
const SIDE_IMAGE = 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=1200'
const showDemoHints = String(import.meta.env.VITE_SHOW_DEMO_HINTS || '').toLowerCase() === 'true'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/')
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please check your details and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-panel-brand">
        <div className="login-photo" style={{ backgroundImage: `url(${HERO_IMAGE})` }} aria-hidden="true" />
        <div className="login-photo-scrim" aria-hidden="true" />
        <div className="login-brand-inner">
          <div className="login-mark">
            <span className="login-mark-icon">E</span>
            <span className="login-mark-name">Elevate</span>
          </div>

          <div className="login-brand-copy">
            <p className="login-eyebrow">Human Capital Intelligence</p>
            <h1 className="login-hero">Where people potential<br /><span className="login-hero-accent">becomes performance.</span></h1>
            <p className="login-hero-sub">
              A calm, intelligent workspace for the people who shape culture, grow talent, and lead organisations forward.
            </p>
            <div className="login-value-pills">
              <span className="value-pill">Clarity</span>
              <span className="value-pill">Growth</span>
              <span className="value-pill">Trust</span>
              <span className="value-pill">Belonging</span>
            </div>
          </div>

          <div className="login-brand-footer">
            <div className="login-proof">
              <div className="login-proof-avatars">
                <span className="proof-avatar" style={{ backgroundImage: `url(${SIDE_IMAGE})` }} />
                <span className="proof-avatar proof-avatar-fallback">N</span>
                <span className="proof-avatar proof-avatar-fallback proof-avatar-gold">G</span>
              </div>
              <p className="login-proof-text">Built for people and culture leaders across every branch.</p>
            </div>
            <div className="login-locations">
              <span>Northstar Group</span>
              <span className="login-footer-dot" />
              <span>Harare</span>
              <span className="login-footer-dot" />
              <span>Bulawayo</span>
              <span className="login-footer-dot" />
              <span>Mutare</span>
              <span className="login-footer-dot" />
              <span>Gweru</span>
            </div>
          </div>
        </div>
      </div>

      <div className="login-panel-form">
        <div className="login-form-wrap">
          <div className="login-form-header">
            <p className="form-kicker">Welcome back</p>
            <h2>Sign in to Elevate</h2>
            <p>Bring focus to your people, performance, and growth.</p>
          </div>
          <form onSubmit={onSubmit} className="login-form">
            <div className="field">
              <label className="label" htmlFor="email">Email address</label>
              <input className="input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required placeholder="name@company.com" />
            </div>
            <div className="field">
              <label className="label" htmlFor="password">Password</label>
              <input className="input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required placeholder="Enter your password" />
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="btn btn-primary login-submit" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in to workspace'}
            </button>
          </form>

          {showDemoHints && (
            <div className="login-demo">
              <p className="login-demo-title">Demo access</p>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>Use the demo credentials provided by your administrator.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
