import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { OnboardingAssignment, Paginated } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthContext'

function statusBadge(status: string) {
  const s = status.toUpperCase()
  if (s === 'COMPLETED') return 'badge badge-green'
  if (s === 'IN_PROGRESS') return 'badge badge-blue'
  if (s === 'OVERDUE') return 'badge badge-amber'
  return 'badge badge-gray'
}

export function OnboardingPage() {
  const { activeMembership } = useAuth()
  const isPrivileged = ['OWNER', 'ADMIN', 'HR', 'MANAGER'].includes(activeMembership?.role || '')
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['onboarding-assignments'],
    queryFn: () => apiFetch<Paginated<OnboardingAssignment>>('/onboarding/assignments/'),
  })
  const assignments = data?.results || []
  const [evidenceByTask, setEvidenceByTask] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')

  const completeTask = async (assignmentId: string, taskId: string, requiresEvidence: boolean) => {
    setError('')
    const evidence_url = evidenceByTask[taskId] || ''
    if (requiresEvidence && !evidence_url.trim()) {
      setError('This task requires evidence before it can be completed.')
      return
    }
    setBusy(taskId)
    try {
      await apiFetch(`/onboarding/assignments/${assignmentId}/complete-task/`, { method: 'POST', body: JSON.stringify({ task_id: taskId, evidence_url }) })
      await refetch()
    } catch (e: any) {
      setError(e.message || 'Could not complete task')
    } finally {
      setBusy(null)
    }
  }

  const signoffTask = async (assignmentId: string, taskId: string) => {
    setError('')
    setBusy(`sign-${taskId}`)
    try {
      await apiFetch(`/onboarding/assignments/${assignmentId}/signoff-task/`, { method: 'POST', body: JSON.stringify({ task_id: taskId }) })
      await refetch()
    } catch (e: any) {
      setError(e.message || 'Could not sign off task')
    } finally {
      setBusy(null)
    }
  }

  const counts = {
    total: data?.count ?? assignments.length,
    inProgress: assignments.filter(a => a.status === 'IN_PROGRESS').length,
    completed: assignments.filter(a => a.status === 'COMPLETED').length,
    notStarted: assignments.filter(a => a.status === 'NOT_STARTED').length,
  }

  return (
    <div className="page">
      <div className="page-hero" style={{minHeight: 220}}>
        <div className="page-hero-media" style={{ backgroundImage: "url('https://images.pexels.com/photos/3810792/pexels-photo-3810792.jpeg?auto=compress&cs=tinysrgb&w=1600')", backgroundPosition: 'center 30%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">Onboarding</p>
          <h1 className="page-title-hero">Every start <em>matters.</em></h1>
          <p className="page-subtitle-hero">Guide new team members with clarity, care, and momentum from day one.</p>
        </div>
        <div className="page-hero-aside">
          <div className="hero-aside-stat"><span className="hero-aside-value">{counts.total}</span><span className="hero-aside-label">Assignments</span></div>
          <div className="hero-aside-stat"><span className="hero-aside-value">{counts.inProgress}</span><span className="hero-aside-label">In progress</span></div>
        </div>
      </div>

      {error && <div className="form-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="card stat-card"><p className="stat-label">Total assignments</p><p className="stat-value">{counts.total}</p></div>
        <div className="card stat-card"><p className="stat-label">In progress</p><p className="stat-value">{counts.inProgress}</p></div>
        <div className="card stat-card"><p className="stat-label">Completed</p><p className="stat-value">{counts.completed}</p></div>
        <div className="card stat-card"><p className="stat-label">Not started</p><p className="stat-value">{counts.notStarted}</p></div>
      </div>

      {isLoading && <div className="card card-pad">Loading onboarding...</div>}

      <div className="stack">
        {assignments.map((a) => (
          <div className="card card-pad" key={a.id}>
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="section-title">{a.employee_name}</h2>
                <p className="section-sub">{a.pathway_name} · Started {a.start_date}{a.due_date ? ` · Due ${a.due_date}` : ''}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#6b7775', fontWeight: 600 }}>{a.progress_percent}%</span>
                <span className={statusBadge(a.status)}>{a.status.replace('_', ' ')}</span>
              </div>
            </div>
            <div className="progress-bar" style={{ marginBottom: 14 }}>
              <div className="progress-fill" style={{ width: `${a.progress_percent}%` }} />
            </div>
            <div className="task-list">
              {a.task_completions.map((t) => (
                <div className="task-row task-row-full" key={t.id} style={{ alignItems: 'flex-start' }}>
                  <div className="task-row-left">
                    <span className={`task-dot ${t.status === 'COMPLETED' ? 'task-dot-done' : ''}`} />
                    <div>
                      <p style={{ fontWeight: 500, color: t.status === 'COMPLETED' ? '#556362' : '#1f2b29' }}>{t.task_title}</p>
                      <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                        {t.task_type.replace('_', ' ')}
                        {t.is_mandatory ? ' · Required' : ''}
                        {t.requires_evidence ? ' · Evidence required' : ''}
                        {t.requires_signoff ? ' · Manager sign-off' : ''}
                      </p>
                      {t.requires_evidence && t.status !== 'COMPLETED' && (
                        <input
                          className="input"
                          style={{ marginTop: 8, maxWidth: 420, padding: '8px 10px', fontSize: 13 }}
                          placeholder="Evidence link or reference"
                          value={evidenceByTask[t.task] || ''}
                          onChange={(e) => setEvidenceByTask((prev) => ({ ...prev, [t.task]: e.target.value }))}
                        />
                      )}
                      {t.evidence_url && <p style={{ fontSize: 12, marginTop: 6, color: '#5f6d6b' }}>Evidence: <a href={t.evidence_url} target="_blank" rel="noreferrer" style={{ color: '#1f6a5a', textDecoration: 'underline' }}>{t.evidence_url}</a></p>}
                      {t.signed_off_at && <p style={{ fontSize: 12, marginTop: 4, color: '#2f7a5f' }}>Signed off{t.signed_off_by_name ? ` by ${t.signed_off_by_name}` : ''}</p>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {t.status === 'COMPLETED' ? (
                      <span className="badge badge-green">Completed</span>
                    ) : (
                      <button className="btn btn-ghost btn-sm" disabled={busy === t.task} onClick={() => completeTask(a.id, t.task, t.requires_evidence)}>
                        {busy === t.task ? 'Saving...' : 'Complete'}
                      </button>
                    )}
                    {isPrivileged && t.requires_signoff && t.status === 'COMPLETED' && !t.signed_off_at && (
                      <button className="btn btn-primary btn-sm" disabled={busy === `sign-${t.task}`} onClick={() => signoffTask(a.id, t.task)}>
                        {busy === `sign-${t.task}` ? 'Saving...' : 'Sign off'}
                      </button>
                    )}
                    {t.requires_signoff && t.signed_off_at && <span className="badge badge-blue">Signed off</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {!isLoading && assignments.length === 0 && (
          <div className="card card-pad empty">No onboarding assignments found.</div>
        )}
      </div>
    </div>
  )
}
