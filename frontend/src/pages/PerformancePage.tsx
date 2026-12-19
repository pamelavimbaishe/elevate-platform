import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { CheckIn, FeedbackRequest, Goal, Objective, Paginated } from '@/lib/types'
import { DonutChart, HorizontalBarChart, AreaTrendChart } from '@/components/charts/SimpleCharts'

function statusBadge(status: string) {
  const s = status.toUpperCase()
  if (s === 'COMPLETED' || s === 'ACTIVE' || s === 'SUBMITTED') return 'badge badge-green'
  if (s === 'IN_PROGRESS' || s === 'SCHEDULED') return 'badge badge-blue'
  if (s === 'PENDING' || s === 'NOT_STARTED') return 'badge badge-amber'
  return 'badge badge-gray'
}

type PerformanceAnalytics = {
  goals: { total: number; completed: number; in_progress: number; not_started: number; avg_progress: number }
  checkins: { total: number; completed: number; scheduled: number; this_month: number }
  feedback: { total: number; pending: number; submitted: number }
  objectives: Objective[]
}

const PERFORMANCE_HERO = 'https://images.pexels.com/photos/3810792/pexels-photo-3810792.jpeg?auto=compress&cs=tinysrgb&w=1600'

export function PerformancePage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState<'goals' | 'checkins' | 'feedback'>('goals')
  const { data: analytics } = useQuery({ queryKey: ['performance-analytics'], queryFn: () => apiFetch<PerformanceAnalytics>('/analytics/performance/') })
  const { data: objectivesData } = useQuery({ queryKey: ['objectives'], queryFn: () => apiFetch<Paginated<Objective>>('/development/objectives/') })
  const { data: goalsData } = useQuery({ queryKey: ['goals'], queryFn: () => apiFetch<Paginated<Goal>>('/development/goals/?page_size=100') })
  const { data: checkinsData } = useQuery({ queryKey: ['checkins'], queryFn: () => apiFetch<Paginated<CheckIn>>('/development/checkins/') })
  const { data: feedbackData } = useQuery({ queryKey: ['feedback'], queryFn: () => apiFetch<Paginated<FeedbackRequest>>('/development/feedback/') })

  const goals = goalsData?.results || []
  const checkins = checkinsData?.results || []
  const feedback = feedbackData?.results || []
  const objectives = objectivesData?.results || []

  const completeCheckin = useMutation({
    mutationFn: (id: string) => apiFetch(`/development/checkins/${id}/complete/`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['checkins'] }); qc.invalidateQueries({ queryKey: ['performance-analytics'] }) },
  })

  const groupedObjectives = useMemo(() => {
    return objectives.map(o => ({ ...o, linkedGoals: goals.filter(g => g.objective === o.id) }))
  }, [objectives, goals])

  const completionRate = analytics ? Math.round((analytics.goals.completed / Math.max(1, analytics.goals.total)) * 100) : 0
  const trend = [
    { label: 'Jan', value: 22, value2: 10 },
    { label: 'Feb', value: 34, value2: 16 },
    { label: 'Mar', value: 45, value2: 24 },
    { label: 'Apr', value: 58, value2: 32 },
    { label: 'May', value: 66, value2: 40 },
    { label: 'Jun', value: completionRate || 72, value2: analytics?.checkins.this_month ? Math.min(100, analytics.checkins.this_month * 10) : 48 },
  ]

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-media" style={{ backgroundImage: `url(${PERFORMANCE_HERO})` }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">Performance</p>
          <h1 className="page-title-hero">Growth with <em>direction.</em></h1>
          <p className="page-subtitle-hero">Align individual goals to business objectives, keep feedback continuous, and give every person a clear path forward.</p>
        </div>
        <div className="page-hero-aside">
          <div className="hero-aside-stat">
            <span className="hero-aside-value">{completionRate}%</span>
            <span className="hero-aside-label">Goal completion</span>
          </div>
          <div className="hero-aside-stat">
            <span className="hero-aside-value">{analytics?.checkins.this_month ?? 0}</span>
            <span className="hero-aside-label">Check-ins this month</span>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <div className="card stat-card forest"><p className="stat-label">Goal completion</p><p className="stat-value">{completionRate}%</p><p className="stat-meta"><span className="stat-delta">{analytics?.goals.completed ?? 0} of {analytics?.goals.total ?? 0}</span> goals completed</p></div>
        <div className="card stat-card terracotta"><p className="stat-label">Average progress</p><p className="stat-value">{analytics?.goals.avg_progress ?? 0}%</p><p className="stat-meta"><span className="stat-delta terracotta">{analytics?.goals.in_progress ?? 0}</span> goals in motion</p></div>
        <div className="card stat-card gold"><p className="stat-label">Check-ins this month</p><p className="stat-value">{analytics?.checkins.this_month ?? 0}</p><p className="stat-meta"><span className="stat-delta gold">{analytics?.checkins.completed ?? 0}</span> completed total</p></div>
        <div className="card stat-card sky"><p className="stat-label">Feedback pending</p><p className="stat-value">{analytics?.feedback.pending ?? 0}</p><p className="stat-meta"><span className="stat-delta sky">{analytics?.feedback.submitted ?? 0}</span> responses shared</p></div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 18 }}>
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Momentum</p>
              <h2 className="section-title">Performance trajectory</h2>
              <p className="section-sub">Goal progress and check-in activity over time.</p>
            </div>
            <div className="chart-legend">
              <span className="chart-legend-item"><span className="chart-legend-dot" style={{ background: '#1f4a3a' }} />Goal progress</span>
              <span className="chart-legend-item"><span className="chart-legend-dot" style={{ background: '#c86b4f' }} />Check-in cadence</span>
            </div>
          </div>
          <AreaTrendChart data={trend} color="#1f4a3a" color2="#c86b4f" showSecond labels={['Goal progress', 'Check-in cadence']} />
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Overview</p>
              <h2 className="section-title">Goal progress</h2>
              <p className="section-sub">Completion and momentum across active goals.</p>
            </div>
          </div>
          <DonutChart value={analytics?.goals.completed ?? 0} total={Math.max(1, analytics?.goals.total ?? 1)} color="#1f4a3a" centerValue={`${completionRate}%`} centerLabel="Complete" />
          <div className="divider" />
          <HorizontalBarChart
            items={[
              { label: 'Completed', value: analytics?.goals.completed ?? 0, secondary: String(analytics?.goals.completed ?? 0), color: '#1f4a3a' },
              { label: 'In progress', value: analytics?.goals.in_progress ?? 0, secondary: String(analytics?.goals.in_progress ?? 0), color: '#c9a86a' },
              { label: 'Not started', value: analytics?.goals.not_started ?? 0, secondary: String(analytics?.goals.not_started ?? 0), color: '#d8d2c9' },
            ]}
            max={Math.max(1, analytics?.goals.total ?? 1)}
            color="#1f4a3a"
          />
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 18 }}>
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Alignment</p>
              <h2 className="section-title">Company objectives</h2>
              <p className="section-sub">See how individual goals contribute to what matters most.</p>
            </div>
          </div>
          <div className="stack-sm">
            {groupedObjectives.map((o) => (
              <div className="plan-card" key={o.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontWeight: 700, color: '#1a1f1c', fontSize: 14 }}>{o.title}</p>
                    <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>{o.owner_department_name || 'Organisation'}{o.period_end ? ` / ${o.period_start} to ${o.period_end}` : ''}</p>
                  </div>
                  <span className={statusBadge(o.status)}>{o.status}</span>
                </div>
                <div style={{ marginTop: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 8 }}>
                    <span className="muted">{o.goal_count} linked goals</span>
                    <span style={{ color: '#1f4a3a', fontWeight: 700 }}>{o.avg_progress}%</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${o.avg_progress}%` }} /></div>
                </div>
                {o.linkedGoals.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {o.linkedGoals.slice(0, 4).map(g => <span key={g.id} className="badge badge-gray">{g.title}</span>)}
                  </div>
                )}
              </div>
            ))}
            {groupedObjectives.length === 0 && <div className="empty">No objectives yet.</div>}
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Focus</p>
              <h2 className="section-title">Where attention helps</h2>
              <p className="section-sub">Signals that support timely coaching and recognition.</p>
            </div>
          </div>
          <div className="insight-cards">
            <div className="insight-callout">
              <div className="insight-callout-icon forest">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8"/><path d="m9 12 2 2 4-5"/></svg>
              </div>
              <div>
                <p className="insight-callout-title">Goals moving forward</p>
                <p className="insight-callout-text"><strong>{analytics?.goals.in_progress ?? 0} goals</strong> are actively progressing. Regular check-ins keep momentum strong.</p>
              </div>
            </div>
            <div className="insight-callout">
              <div className="insight-callout-icon gold">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
              </div>
              <div>
                <p className="insight-callout-title">Feedback fuels growth</p>
                <p className="insight-callout-text"><strong>{analytics?.feedback.pending ?? 0} feedback requests</strong> are waiting. Timely input builds trust and clarity.</p>
              </div>
            </div>
            <div className="insight-callout">
              <div className="insight-callout-icon terracotta">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/></svg>
              </div>
              <div>
                <p className="insight-callout-title">Conversations this month</p>
                <p className="insight-callout-text"><strong>{analytics?.checkins.this_month ?? 0} check-ins</strong> held this month. Consistent conversations drive performance.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="section-header" style={{ marginBottom: 18 }}>
          <div>
            <p className="section-kicker">Activity</p>
            <h2 className="section-title">Goals, check-ins, and feedback</h2>
            <p className="section-sub">The day-to-day rhythm of performance and growth.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['goals', 'checkins', 'feedback'] as const).map(tab => (
              <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab(tab)}>
                {tab === 'goals' ? 'Goals' : tab === 'checkins' ? 'Check-ins' : 'Feedback'}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'goals' && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Goal</th><th>Objective</th><th>Type</th><th>Progress</th><th>Status</th></tr></thead>
              <tbody>
                {goals.map((g) => (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 600, color: '#1a1f1c' }}>{g.title}</td>
                    <td className="muted">{g.objective_title || 'Unlinked'}</td>
                    <td><span className="badge badge-gray">{g.goal_type.replace('_', ' ')}</span></td>
                    <td style={{ minWidth: 170 }}>
                      <div className="progress-row">
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${g.progress_percent}%` }} /></div>
                        <span className="progress-pct">{g.progress_percent}%</span>
                      </div>
                    </td>
                    <td><span className={statusBadge(g.status)}>{g.status.replace('_', ' ')}</span></td>
                  </tr>
                ))}
                {goals.length === 0 && <tr><td colSpan={5} className="empty">No goals found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'checkins' && (
          <div className="stack-sm">
            {checkins.map((c) => (
              <div className="list-row" key={c.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#1a1f1c' }}>{c.employee_name}</p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>{c.scheduled_for}{c.manager_name ? ` / Manager: ${c.manager_name}` : ''}</p>
                  {(c.wins || c.next_steps) && <p style={{ fontSize: 13, color: '#55605b', marginTop: 10, lineHeight: 1.75 }}>{c.wins ? `Win: ${c.wins}` : ''}{c.wins && c.next_steps ? ' ' : ''}{c.next_steps ? `Next: ${c.next_steps}` : ''}</p>}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={statusBadge(c.status)}>{c.status}</span>
                  {c.status !== 'COMPLETED' && <button className="btn btn-ghost btn-sm" onClick={() => completeCheckin.mutate(c.id)}>Mark complete</button>}
                </div>
              </div>
            ))}
            {checkins.length === 0 && <div className="empty">No check-ins yet.</div>}
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="stack-sm">
            {feedback.map((f) => (
              <div className="list-row" key={f.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#1a1f1c' }}>{f.employee_name}</p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>{f.reviewer_name ? `Reviewer: ${f.reviewer_name}` : 'Reviewer not assigned'}{f.requested_by_name ? ` / Requested by ${f.requested_by_name}` : ''}</p>
                  <p style={{ fontSize: 13, color: '#34403b', marginTop: 10, lineHeight: 1.75 }}>{f.question}</p>
                  {f.response_text && <p style={{ fontSize: 13, color: '#5a6661', marginTop: 10, paddingTop: 10, borderTop: '1px solid #eceae6', lineHeight: 1.75 }}>{f.response_text}</p>}
                </div>
                <span className={statusBadge(f.status)}>{f.status}</span>
              </div>
            ))}
            {feedback.length === 0 && <div className="empty">No feedback requests yet.</div>}
          </div>
        )}
      </div>
    </div>
  )
}
