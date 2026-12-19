import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { EmployeeProfile, Paginated } from '@/lib/types'

type SkillSearchResult = {
  employee_id: string
  employee_name: string
  email: string
  department: string | null
  job_role: string | null
  skill: string
  category: string
  proficiency: number
  years_experience: number | null
}

const PEOPLE_HERO = 'https://images.pexels.com/photos/5710957/pexels-photo-5710957.jpeg?auto=compress&cs=tinysrgb&w=1600'

export function PeoplePage() {
  const [q, setQ] = useState('')
  const [skillQuery, setSkillQuery] = useState('')
  const [dept, setDept] = useState('all')
  const [location, setLocation] = useState('all')

  const { data } = useQuery({
    queryKey: ['employees', q],
    queryFn: () => apiFetch<Paginated<EmployeeProfile>>(`/employees/?page_size=100${q ? `&search=${encodeURIComponent(q)}` : ''}`),
  })
  const { data: skillResults } = useQuery({
    queryKey: ['skill-search', skillQuery],
    queryFn: () => apiFetch<SkillSearchResult[]>(`/skills/search/?q=${encodeURIComponent(skillQuery)}`),
    enabled: skillQuery.trim().length >= 2,
  })

  const people = data?.results || []
  const departments = useMemo(() => Array.from(new Set(people.map(p => p.department_name).filter(Boolean))) as string[], [people])
  const locations = useMemo(() => Array.from(new Set(people.map(p => p.location).filter(Boolean))) as string[], [people])

  const filtered = people.filter(p => {
    if (dept !== 'all' && p.department_name !== dept) return false
    if (location !== 'all' && p.location !== location) return false
    return true
  })

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-media" style={{ backgroundImage: `url(${PEOPLE_HERO})`, backgroundPosition: 'center 28%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">People</p>
          <h1 className="page-title-hero">The people behind <em>the purpose.</em></h1>
          <p className="page-subtitle-hero">Find talent, understand capability, and support every person across the organisation.</p>
        </div>
        <div className="page-hero-aside">
          <div className="hero-aside-stat">
            <span className="hero-aside-value">{data?.count ?? people.length}</span>
            <span className="hero-aside-label">People</span>
          </div>
          <div className="hero-aside-stat">
            <span className="hero-aside-value">{locations.length || 0}</span>
            <span className="hero-aside-label">Locations</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Directory</p>
              <h2 className="section-title">Find your people</h2>
              <p className="section-sub">Search and filter across branches, departments, and roles.</p>
            </div>
          </div>
          <div className="filters-row">
            <input className="input" placeholder="Search name, email, skill..." value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input filter-select" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="all">All departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="input filter-select" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="all">All locations</option>
              {locations.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div className="table-wrap" style={{ marginTop: 16 }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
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
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="empty">No employees match your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-header">
            <div>
              <p className="section-kicker">Capability</p>
              <h2 className="section-title">Find by skill</h2>
              <p className="section-sub">Discover expertise across the organisation.</p>
            </div>
          </div>
          <input className="input" placeholder="Try SQL, leadership, Python..." value={skillQuery} onChange={(e) => setSkillQuery(e.target.value)} />
          <div style={{ marginTop: 14 }}>
            {skillQuery.trim().length < 2 && <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>Type at least 2 characters to search by skill or category.</p>}
            {skillQuery.trim().length >= 2 && (skillResults || []).length === 0 && <p className="muted" style={{ fontSize: 13 }}>No matching skills found.</p>}
            {(skillResults || []).map((r, i) => (
              <div className="list-row" key={`${r.employee_id}-${r.skill}-${i}`}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#1a1f1c' }}>{r.employee_name}</p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                    {r.job_role || 'Employee'}{r.department ? `, ${r.department}` : ''}
                  </p>
                  <p className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    {r.skill} / Proficiency {r.proficiency}/5{r.years_experience ? ` / ${r.years_experience} yrs` : ''}
                  </p>
                </div>
                <span className="badge badge-green">{r.skill}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
