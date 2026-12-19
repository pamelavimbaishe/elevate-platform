import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiFetch } from '@/lib/api'
import type { DevelopmentPlan, Paginated, TrainingActivity } from '@/lib/types'

function statusBadge(status: string) {
  const s = status.toUpperCase()
  if (s === 'COMPLETED' || s === 'ACTIVE') return 'badge badge-green'
  if (s === 'IN_PROGRESS') return 'badge badge-blue'
  if (s === 'PLANNED' || s === 'DRAFT') return 'badge badge-gray'
  return 'badge badge-amber'
}

export function DevelopmentPage() {
  const { data: plansData } = useQuery({ queryKey: ['plans'], queryFn: () => apiFetch<Paginated<DevelopmentPlan>>('/development/plans/') })
  const { data: trainingData } = useQuery({ queryKey: ['training'], queryFn: () => apiFetch<Paginated<TrainingActivity>>('/development/training/') })

  const plans = plansData?.results || []
  const training = trainingData?.results || []
  const totalSpend = training.reduce((sum, t) => sum + Number(t.cost || 0), 0)
  const completedTraining = training.filter(t => t.status === 'COMPLETED')
  const avgOutcome = completedTraining.filter(t => t.outcome_rating).reduce((s, t, _, arr) => s + (Number(t.outcome_rating) / arr.length), 0)

  return (
    <div className="page">
      <div className="page-hero" style={{minHeight: 220}}>
        <div className="page-hero-media" style={{ backgroundImage: "url('https://images.pexels.com/photos/5710957/pexels-photo-5710957.jpeg?auto=compress&cs=tinysrgb&w=1600')", backgroundPosition: 'center 32%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">Development</p>
          <h1 className="page-title-hero">Potential, <em>unlocked.</em></h1>
          <p className="page-subtitle-hero">Growth plans, goals, and learning that turn ambition into capability.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <h2 className="section-title">Development plans</h2>
              <p className="section-sub">Personal growth plans and goal progress.</p>
            </div>
          </div>
          <div className="stack-sm">
            {plans.map((p) => (
              <div className="plan-card" key={p.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontWeight: 600, color: '#1f2b29' }}>{p.title}</p>
                    <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{p.employee_name}{p.period_start ? ` · ${p.period_start} to ${p.period_end || 'present'}` : ''}</p>
                  </div>
                  <span className={statusBadge(p.status)}>{p.status}</span>
                </div>
                {p.goals?.length > 0 && (
                  <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {p.goals.map((g) => (
                      <div key={g.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, gap: 12 }}>
                          <span style={{ color: '#344140' }}>{g.title}{g.objective_title ? <span className="muted"> · {g.objective_title}</span> : ''}</span>
                          <span className="muted">{g.progress_percent}%</span>
                        </div>
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${g.progress_percent}%` }} /></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {plans.length === 0 && <div className="empty">No development plans yet.</div>}
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <h2 className="section-title">Learning activity</h2>
              <p className="section-sub">Courses, workshops, and outcomes.</p>
            </div>
          </div>
          <div className="stack-sm">
            {training.map((t) => (
              <div className="list-row" key={t.id}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14, color: '#1f2b29' }}>{t.title}</p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{t.employee_name} · {t.activity_type.replace('_', ' ')}{t.provider ? ` · ${t.provider}` : ''}</p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{t.currency} {Number(t.cost).toLocaleString()}{t.outcome_rating ? ` · Outcome ${t.outcome_rating}/5` : ''}</p>
                </div>
                <span className={statusBadge(t.status)}>{t.status.replace('_', ' ')}</span>
              </div>
            ))}
            {training.length === 0 && <div className="empty">No training activities recorded.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
