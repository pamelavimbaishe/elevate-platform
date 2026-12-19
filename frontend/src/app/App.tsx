import { Navigate, Route, Routes } from 'react-router-dom'
import { Component, type ReactNode } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { PassportPage } from '@/pages/PassportPage'
import { PeoplePage } from '@/pages/PeoplePage'
import { DevelopmentPage } from '@/pages/DevelopmentPage'
import { RecognitionPage } from '@/pages/RecognitionPage'
import { InsightsPage } from '@/pages/InsightsPage'
import { PerformancePage } from '@/pages/PerformancePage'

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }
  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, message: error instanceof Error ? error.message : 'Something went wrong.' }
  }
  componentDidCatch(error: unknown) {
    console.error('UI error', error)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card card-pad" style={{ margin: 24 }}>
          <p className="section-kicker">Something went wrong</p>
          <h2 className="section-title" style={{ marginBottom: 8 }}>This page could not be displayed.</h2>
          <p className="muted" style={{ marginBottom: 16 }}>{this.state.message || 'Please refresh the page or try again.'}</p>
          <button className="btn btn-primary" onClick={() => { this.setState({ hasError: false, message: '' }); window.location.reload() }}>Reload page</button>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/people" element={<PeoplePage />} />
            <Route path="/passport" element={<PassportPage />} />
            <Route path="/performance" element={<PerformancePage />} />
            <Route path="/development" element={<DevelopmentPage />} />
            <Route path="/recognition" element={<RecognitionPage />} />
            <Route path="/insights" element={<InsightsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  )
}
