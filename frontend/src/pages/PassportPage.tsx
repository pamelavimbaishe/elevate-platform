import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { EmployeeProfile } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthContext'

function proficiencyLabel(n: number) {
  return ['','Beginner','Basic','Intermediate','Advanced','Expert'][n] || String(n)
}

export function PassportPage() {
  const { activeMembership } = useAuth()
  const { data: me, isLoading, error } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => apiFetch<EmployeeProfile>('/employees/me/'),
  })

  const { data: list } = useQuery({
    queryKey: ['employees-fallback'],
    queryFn: () => apiFetch<any>('/employees/?page_size=1'),
    enabled: !!error,
  })
  const fallbackProfile: EmployeeProfile | null = list?.results?.[0] || null
  const profile = me || fallbackProfile

  return (
    <div className="page">
      <div className="page-hero" style={{minHeight: 220}}>
        <div className="page-hero-media" style={{ backgroundImage: "url('https://images.pexels.com/photos/1181605/pexels-photo-1181605.jpeg?auto=compress&cs=tinysrgb&w=1600')", backgroundPosition: 'center 28%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">My profile</p>
          <h1 className="page-title-hero">Your growth, <em>in focus.</em></h1>
          <p className="page-subtitle-hero">Your skills, goals, and development journey in one place.</p>
        </div>
      </div>

      {isLoading && <div className="card card-pad">Loading profile...</div>}

      {!isLoading && !profile && (
        <div className="card card-pad empty">
          No employee profile is linked to this account yet.
        </div>
      )}

      {profile && (
        <div className="passport-layout">
          <div className="card card-pad passport-identity">
            <div className="passport-avatar">{profile.first_name?.[0]}{profile.last_name?.[0]}</div>
            <h2 className="passport-name">{profile.full_name}</h2>
            <p className="muted" style={{ fontSize: 14 }}>{profile.job_role_name || 'No role assigned'}{profile.department_name ? ` · ${profile.department_name}` : ''}</p>
            <div className="passport-meta">
              <div className="passport-meta-row"><span className="passport-meta-label">Email</span><span>{profile.email}</span></div>
              <div className="passport-meta-row"><span className="passport-meta-label">Department</span><span>{profile.department_name || 'Unassigned'}</span></div>
              <div className="passport-meta-row"><span className="passport-meta-label">Location</span><span>{profile.location || 'Unassigned'}</span></div>
              <div className="passport-meta-row"><span className="passport-meta-label">Manager</span><span>{profile.manager_name || 'None'}</span></div>
              <div className="passport-meta-row"><span className="passport-meta-label">Hire date</span><span>{profile.hire_date || 'Not set'}</span></div>
              <div className="passport-meta-row"><span className="passport-meta-label">Status</span><span className="badge badge-green">{profile.employment_status}</span></div>
            </div>
            {profile.career_aspirations && (
              <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #eceeee' }}>
                <p className="passport-meta-label" style={{ marginBottom: 6, fontSize: 13 }}>Career aspirations</p>
                <p style={{ fontSize: 14, lineHeight: 1.65, color: '#344140' }}>{profile.career_aspirations}</p>
              </div>
            )}
          </div>

          <div className="passport-main">
            <div className="card card-pad">
              <div className="section-header">
                <div><h2 className="section-title">Skills</h2><p className="section-sub">Skills and proficiency levels.</p></div>
              </div>
              <div className="skills-list">
                {profile.skills?.length ? profile.skills.map((s) => (
                  <div className="skill-item" key={s.id}>
                    <div className="skill-top">
                      <span className="skill-name">{s.skill_name}</span>
                      <span className="skill-level">{proficiencyLabel(s.proficiency)}</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${(s.proficiency / 5) * 100}%` }} /></div>
                    <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>{s.skill_category}{s.years_experience ? ` · ${s.years_experience} yrs` : ''}</p>
                  </div>
                )) : <p className="muted">No skills added yet.</p>}
              </div>
            </div>

            <div className="grid-2">
              <div className="card card-pad">
                <div className="section-header"><div><h2 className="section-title">Certifications</h2><p className="section-sub">Professional certifications.</p></div></div>
                {profile.certifications?.length ? profile.certifications.map((c) => (
                  <div className="list-row" key={c.id}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#1f2b29' }}>{c.name}</p>
                      <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{c.issuer || 'Issuer'} {c.issue_date ? `· ${c.issue_date}` : ''}</p>
                    </div>
                    <span className="badge badge-green">{c.status}</span>
                  </div>
                )) : <p className="muted">No certifications recorded.</p>}
              </div>

              <div className="card card-pad">
                <div className="section-header"><div><h2 className="section-title">Projects</h2><p className="section-sub">Project contributions.</p></div></div>
                {profile.projects?.length ? profile.projects.map((p) => (
                  <div className="list-row" key={p.id}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#1f2b29' }}>{p.title}</p>
                      <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{p.description || p.outcomes || 'No description'}</p>
                    </div>
                  </div>
                )) : <p className="muted">No project contributions recorded.</p>}
              </div>
            </div>

            <div className="card card-pad">
              <div className="section-header"><div><h2 className="section-title">Education</h2><p className="section-sub">Education history.</p></div></div>
              {profile.education?.length ? profile.education.map((e) => (
                <div className="list-row" key={e.id}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14, color: '#1f2b29' }}>{e.qualification}{e.field_of_study ? `, ${e.field_of_study}` : ''}</p>
                    <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>{e.institution} {e.year_completed ? `· ${e.year_completed}` : ''}</p>
                  </div>
                </div>
              )) : <p className="muted">No education records yet.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
