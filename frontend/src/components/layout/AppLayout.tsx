import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/AuthContext'

class PageErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode; resetKey: string }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }
  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, message: error instanceof Error ? error.message : 'Something went wrong.' }
  }
  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' })
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card card-pad">
          <p className="section-kicker">Something went wrong</p>
          <h2 className="section-title" style={{ marginBottom: 8 }}>This page could not be displayed.</h2>
          <p className="muted" style={{ marginBottom: 16 }}>{this.state.message || 'Please refresh and try again.'}</p>
          <button className="btn btn-primary" onClick={() => this.setState({ hasError: false, message: '' })}>Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}

const navItems = [
  { to: '/', label: 'Overview', icon: 'grid' },
  { to: '/onboarding', label: 'Onboarding', icon: 'path' },
  { to: '/people', label: 'People', icon: 'people' },
  { to: '/passport', label: 'My profile', icon: 'user' },
  { to: '/performance', label: 'Performance', icon: 'target' },
  { to: '/development', label: 'Development', icon: 'growth' },
  { to: '/recognition', label: 'Recognition', icon: 'star' },
  { to: '/insights', label: 'Insights', icon: 'chart' },
]

const titles: Record<string, string> = {
  '/': 'Overview',
  '/onboarding': 'Onboarding',
  '/people': 'People',
  '/passport': 'My profile',
  '/performance': 'Performance',
  '/development': 'Development',
  '/recognition': 'Recognition',
  '/insights': 'Insights',
}

function Icon({ name }: { name: string }) {
  const common = { width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'grid': return <svg {...common} viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
    case 'path': return <svg {...common} viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="8" cy="18" r="2"/><path d="M8 7l7 4M16 13l-6 4"/></svg>
    case 'user': return <svg {...common} viewBox="0 0 24 24"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>
    case 'people': return <svg {...common} viewBox="0 0 24 24"><path d="M17 21a5 5 0 0 0-10 0"/><circle cx="12" cy="9" r="3"/><path d="M21 21a4 4 0 0 0-6-3.5M3 21a4 4 0 0 1 6-3.5"/></svg>
    case 'growth': return <svg {...common} viewBox="0 0 24 24"><path d="M4 19h16M6 16l4-5 3 3 5-7"/><path d="M14 7h4v4"/></svg>
    case 'star': return <svg {...common} viewBox="0 0 24 24"><path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9z"/></svg>
    case 'chart': return <svg {...common} viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>
    case 'target': return <svg {...common} viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>
    default: return null
  }
}

export function AppLayout() {
  const { user, activeMembership, logout, switchOrganization } = useAuth()
  const location = useLocation()
  const pageTitle = titles[location.pathname] || 'Elevate'
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">E</div>
          <div>
            <span className="brand-name">Elevate</span>
            <span className="brand-sub">Human Capital Intelligence</span>
          </div>
        </div>

        <p className="sidebar-section-label">Workspace</p>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
            >
              <span className="nav-icon"><Icon name={item.icon} /></span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-org">
            <p className="sidebar-org-label">Organization</p>
            <p className="sidebar-org-name">{activeMembership?.organization_name || 'No organization'}</p>
            <p className="sidebar-org-meta">{activeMembership?.role?.toLowerCase() || 'member'} access</p>
          </div>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <div>
              <p className="topbar-eyebrow">Elevate Platform</p>
              <h2 className="topbar-title">{pageTitle}</h2>
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{today}</span>
            <div className="user-menu-wrap" ref={menuRef}>
              <button className="user-chip user-chip-btn" onClick={() => setMenuOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menuOpen}>
                <div className="user-avatar">{(user?.first_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}</div>
                <div className="user-meta">
                  <span className="user-name">{user?.full_name || user?.email}</span>
                  <span className="user-role">{activeMembership?.role?.toLowerCase() || 'member'}</span>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ marginLeft: 4, opacity: 0.6 }}><path d="m6 9 6 6 6-6"/></svg>
              </button>
              {menuOpen && (
                <div className="user-menu" role="menu">
                  <div className="user-menu-head">
                    <p className="user-menu-name">{user?.full_name || 'Signed in'}</p>
                    <p className="user-menu-email">{user?.email}</p>
                  </div>
                  {user && user.memberships.length > 1 && (
                    <div className="user-menu-section">
                      <p className="user-menu-label">Switch organization</p>
                      {user.memberships.map((m) => (
                        <button key={m.organization} className={user-menu-item } onClick={() => { switchOrganization(m.organization); setMenuOpen(false) }}>
                          <span>{m.organization_name}</span>
                          <span className="user-menu-role">{m.role.toLowerCase()}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="user-menu-section">
                    <button className="user-menu-item" onClick={() => { logout(); }}>Sign in as a different user</button>
                    <button className="user-menu-item danger" onClick={logout}>Sign out</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="main-content">
          <PageErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </PageErrorBoundary>
        </main>
      </div>
    </div>
  )
}
