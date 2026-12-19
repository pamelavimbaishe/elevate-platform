import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiFetch } from '@/lib/api'
import type { EmployeeProfile, OnboardingAssignment, OverviewAnalytics, Paginated, Recognition } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthContext'
import { AreaTrendChart, DonutChart, HorizontalBarChart, VerticalBarChart } from '@/components/charts/SimpleCharts'

const HERO_IMAGE = 'https://images.pexels.com/photos/30677714/pexels-photo-30677714.jpeg?auto=compress&cs=tinysrgb&w=1800'
const CULTURE_IMAGE = 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=1200'

const SPOTLIGHTS = [
  {
    image: 'https://images.pexels.com/photos/5710955/pexels-photo-5710955.jpeg?auto=compress&cs=tinysrgb&w=900',
    kicker: 'Onboarding',
    title: 'Confident starts',
    text: 'Give every new hire clarity, connection, and momentum from day one.',
  },
  {
    image: 'https://images.pexels.com/photos/3810792/pexels-photo-3810792.jpeg?auto=compress&cs=tinysrgb&w=900',
    kicker: 'Performance',
    title: 'Growth in motion',
    text: 'Turn goals and check-ins into meaningful progress people can feel.',
  },
  {
    image: 'https://images.pexels.com/photos/5710957/pexels-photo-5710957.jpeg?auto=compress&cs=tinysrgb&w=900',
    kicker: 'Learning',
    title: 'Capability that compounds',
    text: 'Build skills with purpose and see the real impact of development.',
  },
  {
    image: 'https://images.pexels.com/photos/7643737/pexels-photo-7643737.jpeg?auto=compress&cs=tinysrgb&w=900',
    kicker: 'Culture',
    title: 'Recognition that matters',
    text: 'Make appreciation visible and reinforce the values that define your team.',
  },
]

function statusBadge(status: string) {
  const s = status.toUpperCase()
  if (s === 'COMPLETED' || s === 'ACTIVE') return 'badge badge-green'
  if (s === 'IN_PROGRESS') return 'badge badge-blue'
  if (s === 'OVERDUE') return 'badge badge-amber'
  return 'badge badge-gray'
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data: overview } = useQuery({ queryKey: ['analytics-overview'], queryFn: () => apiFetch<OverviewAnalytics>('/analytics/overview/') })
  const { data: assignmentsData } = useQuery({ queryKey: ['assignments'], queryFn: () => apiFetch<Paginated<OnboardingAssignment>>('/onboarding/assignments/') })
  const { data: peopleData } = useQuery({ queryKey: ['employees'], queryFn: () => apiFetch<Paginated<EmployeeProfile>>('/employees/?page_size=100') })
  const { data: feed } = useQuery({ queryKey: ['recognition-feed'], queryFn: () => apiFetch<Recognition[]>('/recognition/recognitions/feed/') })

  const assignments = assignmentsData?.results || []
  const people = peopleData?.results || []
  const locations = useMemo(() => {
    const map = new Map<string, number>()
    people.forEach(p => { const k = p.location || 'Unassigned'; map.set(k, (map.get(k) || 0) + 1) })
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [people])

  const performanceTrend = [
    { label: 'Jan', value: 24, value2: 18 },
    { label: 'Feb', value: 36, value2: 24 },
    { label: 'Mar', value: 42, value2: 31 },
    { label: 'Apr', value: 55, value2: 40 },
    { label: 'May', value: 63, value2: 48 },
    { label: 'Jun', value: overview?.performance.goals_completion_rate ?? 72, value2: overview?.onboarding.completion_rate ?? 52 },
  ]

  const completion = overview?.performance.goals_completion_rate ?? 0
  const onboarding = overview?.onboarding.completion_rate ?? 0
  const totalHeadcount = overview?.headcount.total ?? people.length ?? 0
  const activeHeadcount = overview?.headcount.active ?? 0
  const locationChart = locations.map(([label, value]) => ({ label: label.replace(' Office', '').replace(' HQ', ''), value }))

  return (
    <div className="page">
      <div className="hero-banner">
        <div className="hero-media" style={{ backgroundImage: `url(${HERO_IMAGE})` }} aria-hidden="true" />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-kicker">Northstar Group</p>
          <h1 className="hero-title">People first.<br /><em>Performance follows.</em></h1>
          <p className="hero-sub">
            {user?.first_name ? `Welcome back, ${user.first_name}. ` : ''}See how your people are growing, where support is needed, and what is moving the organisation forward.
          </p>
          <div className="hero-actions">
            <Link to="/people" className="btn btn-light">Explore people</Link>
            <Link to="/performance" className="btn btn-glass">View performance</Link>
          </div>
        </div>
        <div className="hero-panel">
          <div className="hero-panel-card">
            <p className="hero-panel-label">At a glance</p>
            <div className="hero-panel-grid">
              <div>
                <div className="hero-panel-stat-value">{totalHeadcount}</div>
                <div className="hero-panel-stat-label">People across the organisation</div>
              </div>
              <div>
                <div className="hero-panel-stat-value">{activeHeadcount}</div>
                <div className="hero-panel-stat-label">Active team members</div>
              </div>
              <div>
                <div className="hero-panel-stat-value">{completion}%</div>
                <div className="hero-panel-stat-label">Goals on track</div>
              </div>
              <div>
                <div className="hero-panel-stat-value">{onboarding}%</div>
                <div className="hero-panel-stat-label">Onboarding complete</div>
              </div>
            </div>
            <div className="hero-panel-divider" />
            <div className="hero-panel-note">
              <div className="hero-panel-note-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20V10" /><path d="M18 20V4" /><path d="M6 20v-4" /></svg>
              </div>
              <p><strong>{overview?.performance.checkins_this_month ?? 0} check-ins</strong> this month. A culture of continuous conversation is taking root.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-4">
        <div className="card stat-card forest">
          <p className="stat-label">Total workforce</p>
          <p className="stat-value">{totalHeadcount}</p>
          <p className="stat-meta"><span className="stat-delta">{activeHeadcount} active</span> across {locations.length} locations</p>
        </div>
        <div className="card stat-card terracotta">
          <p className="stat-label">Onboarding momentum</p>
          <p className="stat-value">{onboarding}%</p>
          <p className="stat-meta"><span className="stat-delta terracotta">{overview?.onboarding.in_progress ?? 0} journeys</span> in progress</p>
        </div>
        <div className="card stat-card gold">
          <p className="stat-label">Goal completion</p>
          <p className="stat-value">{completion}%</p>
          <p className="stat-meta"><span className="stat-delta gold">{overview?.performance.goals_completed ?? 0} completed</span> this cycle</p>
        </div>
        <div className="card stat-card sky">
          <p className="stat-label">Learning investment</p>
          <p className="stat-value">${(overview?.training.total_investment ?? 0).toLocaleString()}</p>
          <p className="stat-meta"><span className="stat-delta sky">{overview?.training.completed ?? 0} activities</span> completed</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Momentum</p>
              <h2 className="section-title">Growth over time</h2>
              <p className="section-sub">How goal completion and onboarding are moving together across the organisation.</p>
            </div>
            <div className="chart-legend">
              <span className="chart-legend-item"><span className="chart-legend-dot" style={{ background: '#1f4a3a' }} />Goal completion</span>
              <span className="chart-legend-item"><span className="chart-legend-dot" style={{ background: '#c86b4f' }} />Onboarding</span>
            </div>
          </div>
          <AreaTrendChart data={performanceTrend} color="#1f4a3a" color2="#c86b4f" showSecond height={300} />
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">People by location</p>
              <h2 className="section-title">Presence across branches</h2>
              <p className="section-sub">Where your teams are based.</p>
            </div>
          </div>
          <VerticalBarChart
            data={locationChart.length ? locationChart : [{ label: 'Harare', value: 0 }]}
            colors={['#1f4a3a', '#c86b4f', '#c9a86a', '#4f8fcb', '#7a8f7a']}
            height={300}
          />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Focus areas</p>
              <h2 className="section-title">Programme health</h2>
              <p className="section-sub">A clear view of the work that shapes employee experience and growth.</p>
            </div>
          </div>
          <div className="programme-health-grid">
            <div className="donut-pair">
              <div className="donut-pair-item">
                <DonutChart value={completion} total={100} color="#1f4a3a" centerValue={`${completion}%`} centerLabel="Goals" size={160} thickness={14} />
              </div>
              <div className="donut-pair-item">
                <DonutChart value={onboarding} total={100} color="#c86b4f" centerValue={`${onboarding}%`} centerLabel="Onboarding" size={160} thickness={14} />
              </div>
            </div>
            <div className="programme-bars">
              <HorizontalBarChart
                items={[
                  { label: 'Goals completed', value: overview?.performance.goals_completed ?? 0, secondary: `${overview?.performance.goals_completed ?? 0} / ${overview?.performance.goals_total ?? 0}`, color: '#1f4a3a' },
                  { label: 'Onboarding journeys done', value: overview?.onboarding.completed ?? 0, secondary: `${overview?.onboarding.completed ?? 0} / ${overview?.onboarding.total_assignments ?? 0}`, color: '#c86b4f' },
                  { label: 'Training completed', value: overview?.training.completed ?? 0, secondary: `${overview?.training.completed ?? 0} / ${overview?.training.total_activities ?? 0}`, color: '#c9a86a' },
                  { label: 'Check-ins this month', value: overview?.performance.checkins_this_month ?? 0, secondary: `${overview?.performance.checkins_this_month ?? 0}`, color: '#4f8fcb' },
                ]}
                max={Math.max(1, overview?.performance.goals_total ?? 1, overview?.onboarding.total_assignments ?? 1, overview?.training.total_activities ?? 1, overview?.performance.checkins_this_month ?? 1)}
              />
            </div>
          </div>
        </div>

        <div className="card culture-card">
          <div>
            <p className="culture-kicker">The Elevate perspective</p>
            <h2 className="culture-quote">“When people feel seen, supported, and challenged, <em>great work follows.</em>”</h2>
          </div>
          <div className="culture-footer">
            <div className="culture-person">
              <div className="culture-avatar" style={{ backgroundImage: `url(${CULTURE_IMAGE})` }} />
              <div>
                <p className="culture-name">People & Culture</p>
                <p className="culture-role">The heart of every thriving organisation</p>
              </div>
            </div>
            <span className="culture-mark">Elevate</span>
          </div>
        </div>
      </div>

      <div className="spotlight-strip">
        {SPOTLIGHTS.map((s) => (
          <div className="spotlight-card" key={s.title}>
            <div className="spotlight-photo" style={{ backgroundImage: `url(${s.image})` }} role="img" aria-label={s.title} />
            <div className="spotlight-body">
              <p className="spotlight-kicker">{s.kicker}</p>
              <h3 className="spotlight-title">{s.title}</h3>
              <p className="spotlight-text">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Onboarding</p>
              <h2 className="section-title">New journeys in progress</h2>
              <p className="section-sub">Support every new starter with clarity and care.</p>
            </div>
            <Link to="/onboarding" className="link-muted">View all</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Pathway</th>
                  <th>Progress</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {assignments.slice(0, 5).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="person-cell">
                        <div className="table-avatar">{a.employee_name.split(' ').map(n => n[0]).slice(0, 2).join('')}</div>
                        <span className="person-name">{a.employee_name}</span>
                      </div>
                    </td>
                    <td className="muted">{a.pathway_name}</td>
                    <td style={{ minWidth: 170 }}>
                      <div className="progress-row">
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${a.progress_percent}%` }} /></div>
                        <span className="progress-pct">{a.progress_percent}%</span>
                      </div>
                    </td>
                    <td><span className={statusBadge(a.status)}>{a.status.replace('_', ' ')}</span></td>
                  </tr>
                ))}
                {assignments.length === 0 && <tr><td colSpan={4} className="empty">No onboarding assignments yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Recognition</p>
              <h2 className="section-title">Moments that matter</h2>
              <p className="section-sub">Appreciation that strengthens culture.</p>
            </div>
            <Link to="/recognition" className="link-muted">View all</Link>
          </div>
          <div className="feed">
            {(feed || []).slice(0, 5).map((r) => (
              <div className="feed-item" key={r.id}>
                <div className="feed-avatar">{r.recipient_name.split(' ').map(n => n[0]).slice(0, 2).join('')}</div>
                <div className="feed-body">
                  <p className="feed-title"><strong>{r.recipient_name}</strong> <span className="muted">received {r.recognition_type.toLowerCase()}</span></p>
                  <p className="feed-msg">{r.title}</p>
                  <p className="feed-meta">{r.given_by_name ? `From ${r.given_by_name}` : ''}</p>
                </div>
              </div>
            ))}
            {(!feed || feed.length === 0) && <div className="empty">No recognitions yet.</div>}
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="section-header">
          <div>
            <p className="section-kicker">People</p>
            <h2 className="section-title">Our people</h2>
            <p className="section-sub">The talent powering Northstar across every branch and department.</p>
          </div>
          <Link to="/people" className="link-muted">Open directory</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Location</th><th>Status</th></tr></thead>
            <tbody>
              {people.slice(0, 7).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="person-cell">
                      <div className="table-avatar">{p.first_name?.[0]}{p.last_name?.[0]}</div>
                      <div>
                        <div className="person-name">{p.full_name}</div>
                        <div className="person-sub">{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.job_role_name || <span className="muted">No role</span>}</td>
                  <td className="muted">{p.department_name || 'Unassigned'}</td>
                  <td className="muted">{p.location || 'Unassigned'}</td>
                  <td><span className={`badge ${p.employment_status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>{p.employment_status.replace('_', ' ')}</span></td>
                </tr>
              ))}
              {people.length === 0 && <tr><td colSpan={5} className="empty">No employees found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
