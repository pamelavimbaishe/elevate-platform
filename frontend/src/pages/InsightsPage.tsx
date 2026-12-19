import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { OverviewAnalytics } from '@/lib/types'

type SkillsAnalytics = { top_skills: { skill__name: string; skill__category: string; employees: number; avg_proficiency: number }[]; categories: { skill__category: string; employees: number; skills: number }[] }
type TrainingROI = { totals: { total_cost: number; avg_outcome_rating: number; total: number; completed: number }; by_type: { activity_type: string; count: number; total_cost: number; avg_outcome_rating: number; completed: number }[] }
type Succession = { active_headcount: number; with_active_development_plan: number; with_active_certification: number; development_plan_coverage: number; by_department: { department__name: string | null; headcount: number; with_active_plan: number; with_active_certification: number }[] }
type PerformanceAnalytics = {
  goals: { total: number; completed: number; in_progress: number; not_started: number; avg_progress: number }
  checkins: { total: number; completed: number; scheduled: number; this_month: number }
  feedback: { total: number; pending: number; submitted: number }
  objectives: { id: string; title: string; status: string; goal_count: number; avg_progress: number }[]
}

export function InsightsPage() {
  const { data: overview } = useQuery({ queryKey: ['overview'], queryFn: () => apiFetch<OverviewAnalytics>('/analytics/overview/') })
  const { data: skills } = useQuery({ queryKey: ['skills-analytics'], queryFn: () => apiFetch<SkillsAnalytics>('/analytics/skills/') })
  const { data: roi } = useQuery({ queryKey: ['training-roi'], queryFn: () => apiFetch<TrainingROI>('/analytics/training-roi/') })
  const { data: succession } = useQuery({ queryKey: ['succession'], queryFn: () => apiFetch<Succession>('/analytics/succession/') })
  const { data: performance } = useQuery({ queryKey: ['performance-analytics'], queryFn: () => apiFetch<PerformanceAnalytics>('/analytics/performance/') })

  return (
    <div className="page">
      <div className="page-hero" style={{minHeight: 220}}>
        <div className="page-hero-media" style={{ backgroundImage: "url('https://images.pexels.com/photos/7643737/pexels-photo-7643737.jpeg?auto=compress&cs=tinysrgb&w=1600')", backgroundPosition: 'center 28%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">Insights</p>
          <h1 className="page-title-hero">Decisions backed by <em>clarity.</em></h1>
          <p className="page-subtitle-hero">Workforce and capability intelligence that helps leaders act with confidence.</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="card stat-card"><p className="stat-label">Active employees</p><p className="stat-value">{overview?.headcount.active ?? 0}</p><p className="stat-meta">{overview?.headcount.total ?? 0} total</p></div>
        <div className="card stat-card"><p className="stat-label">Goal completion</p><p className="stat-value">{overview?.performance?.goals_completion_rate ?? 0}%</p><p className="stat-meta">{overview?.performance?.goals_completed ?? 0} of {overview?.performance?.goals_total ?? 0} goals</p></div>
        <div className="card stat-card"><p className="stat-label">Training spend</p><p className="stat-value">${Number(roi?.totals?.total_cost || 0).toLocaleString()}</p><p className="stat-meta">Avg outcome {roi?.totals?.avg_outcome_rating ? Number(roi.totals.avg_outcome_rating).toFixed(1) : '0'}/5</p></div>
        <div className="card stat-card"><p className="stat-label">Check-ins this month</p><p className="stat-value">{overview?.performance?.checkins_this_month ?? 0}</p><p className="stat-meta">{overview?.performance?.feedback_pending ?? 0} feedback requests pending</p></div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 16 }}>
        <div className="card card-pad">
          <div className="section-header">
            <div><h2 className="section-title">Objective alignment</h2><p className="section-sub">How individual goals support business objectives.</p></div>
          </div>
          <div className="stack-sm">
            {(performance?.objectives || []).map((o) => (
              <div className="plan-card" key={o.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <p style={{ fontWeight: 600, color: '#1f2b29' }}>{o.title}</p>
                    <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{o.goal_count} linked goals</p>
                  </div>
                  <span className="badge badge-gray">{o.status}</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div className="progress-row">
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${o.avg_progress}%` }} /></div>
                    <span className="progress-pct">{o.avg_progress}%</span>
                  </div>
                </div>
              </div>
            ))}
            {(!performance?.objectives || performance.objectives.length === 0) && <div className="empty">No objectives yet.</div>}
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div><h2 className="section-title">Performance and learning</h2><p className="section-sub">A combined view of goals, feedback, and development.</p></div>
          </div>
          <div className="bar-list">
            {[
              { label: 'Goals completed', value: performance?.goals.completed ?? 0, max: Math.max(1, performance?.goals.total ?? 1) },
              { label: 'Goals in progress', value: performance?.goals.in_progress ?? 0, max: Math.max(1, performance?.goals.total ?? 1) },
              { label: 'Check-ins completed', value: performance?.checkins.completed ?? 0, max: Math.max(1, performance?.checkins.total ?? 1) },
              { label: 'Feedback submitted', value: performance?.feedback.submitted ?? 0, max: Math.max(1, performance?.feedback.total ?? 1) },
              { label: 'Active development plans', value: succession?.with_active_development_plan ?? 0, max: Math.max(1, succession?.active_headcount ?? 1) },
            ].map((row) => (
              <div className="bar-row" key={row.label}>
                <div className="bar-label-row"><span className="bar-label">{row.label}</span><span className="bar-value">{row.value}</span></div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(row.value / row.max) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="divider" />
          <p className="muted" style={{ fontSize: 13 }}>Onboarding completion: <strong style={{ color: '#1f2b29' }}>{overview?.onboarding.completion_rate ?? 0}%</strong> · Development plan coverage: <strong style={{ color: '#1f2b29' }}>{succession?.development_plan_coverage ?? 0}%</strong></p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 16 }}>
        <div className="card card-pad">
          <div className="section-header">
            <div><h2 className="section-title">Skills</h2><p className="section-sub">Most common skills across the organization.</p></div>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Skill</th><th>Category</th><th>Employees</th><th>Avg proficiency</th></tr></thead>
              <tbody>
                {(skills?.top_skills || []).map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, color: '#1f2b29' }}>{s.skill__name}</td>
                    <td><span className="badge badge-gray">{s.skill__category}</span></td>
                    <td>{s.employees}</td>
                    <td>
                      <div className="progress-row">
                        <div className="progress-bar" style={{ width: 90 }}><div className="progress-fill" style={{ width: `${(Number(s.avg_proficiency) / 5) * 100}%` }} /></div>
                        <span className="progress-pct">{Number(s.avg_proficiency).toFixed(1)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!skills?.top_skills || skills.top_skills.length === 0) && <tr><td colSpan={4} className="empty">No skill data yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div><h2 className="section-title">Training by type</h2><p className="section-sub">Spend and outcomes by activity type.</p></div>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Type</th><th>Completed</th><th>Spend</th><th>Outcome</th></tr></thead>
              <tbody>
                {(roi?.by_type || []).map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, color: '#1f2b29' }}>{r.activity_type.replace('_', ' ')}</td>
                    <td>{r.completed}/{r.count}</td>
                    <td>${Number(r.total_cost || 0).toLocaleString()}</td>
                    <td>{r.avg_outcome_rating ? `${Number(r.avg_outcome_rating).toFixed(1)}/5` : 'N/A'}</td>
                  </tr>
                ))}
                {(!roi?.by_type || roi.by_type.length === 0) && <tr><td colSpan={4} className="empty">No training data yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="section-header">
          <div><h2 className="section-title">Readiness by department</h2><p className="section-sub">Development plan and certification coverage.</p></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Department</th><th>Headcount</th><th>Active plans</th><th>Certifications</th><th>Coverage</th></tr></thead>
            <tbody>
              {(succession?.by_department || []).map((d, i) => {
                const coverage = d.headcount ? Math.round((d.with_active_plan / d.headcount) * 100) : 0
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, color: '#1f2b29' }}>{d.department__name || 'Unassigned'}</td>
                    <td>{d.headcount}</td>
                    <td>{d.with_active_plan}</td>
                    <td>{d.with_active_certification}</td>
                    <td>
                      <div className="progress-row" style={{ minWidth: 160 }}>
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${coverage}%` }} /></div>
                        <span className="progress-pct">{coverage}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {(!succession?.by_department || succession.by_department.length === 0) && <tr><td colSpan={5} className="empty">No department data yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
