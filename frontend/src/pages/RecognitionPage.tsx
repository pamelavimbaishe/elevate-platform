import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Paginated, Recognition } from '@/lib/types'

export function RecognitionPage() {
  const { data } = useQuery({
    queryKey: ['recognitions'],
    queryFn: () => apiFetch<Paginated<Recognition>>('/recognition/recognitions/'),
  })
  const items = data?.results || []

  return (
    <div className="page">
      <div className="page-hero" style={{minHeight: 220}}>
        <div className="page-hero-media" style={{ backgroundImage: "url('https://images.pexels.com/photos/7643737/pexels-photo-7643737.jpeg?auto=compress&cs=tinysrgb&w=1600')", backgroundPosition: 'center 35%' }} aria-hidden="true" />
        <div className="page-hero-scrim" aria-hidden="true" />
        <div className="page-hero-content">
          <p className="page-kicker page-kicker-light">Recognition</p>
          <h1 className="page-title-hero">Appreciation that <em>builds culture.</em></h1>
          <p className="page-subtitle-hero">Celebrate the people and values that make your organisation thrive.</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="card stat-card"><p className="stat-label">Total</p><p className="stat-value">{data?.count ?? items.length}</p></div>
        <div className="card stat-card"><p className="stat-label">Awards</p><p className="stat-value">{items.filter(i => i.recognition_type === 'AWARD').length}</p></div>
        <div className="card stat-card"><p className="stat-label">Kudos</p><p className="stat-value">{items.filter(i => i.recognition_type === 'KUDOS').length}</p></div>
        <div className="card stat-card"><p className="stat-label">Milestones</p><p className="stat-value">{items.filter(i => i.recognition_type === 'MILESTONE').length}</p></div>
      </div>

      <div className="card card-pad">
        <div className="section-header">
          <div>
            <h2 className="section-title">Recent recognition</h2>
            <p className="section-sub">A record of appreciation across the organization.</p>
          </div>
        </div>
        <div className="feed">
          {items.map((r) => (
            <div className="feed-item" key={r.id}>
              <div className="feed-avatar">{r.recipient_name.split(' ').map(n => n[0]).slice(0,2).join('')}</div>
              <div className="feed-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                  <div>
                    <p className="feed-title"><strong>{r.recipient_name}</strong> <span className="muted">received {r.recognition_type.toLowerCase()}</span></p>
                    <p style={{ fontWeight: 600, marginTop: 4, fontSize: 14, color: '#1f2b29' }}>{r.title}</p>
                  </div>
                  <span className="badge badge-gray">{r.recognition_type.replace('_', ' ')}</span>
                </div>
                <p className="feed-msg">{r.message}</p>
                <p className="feed-meta">{r.given_by_name ? `From ${r.given_by_name}` : ''}{r.created_at ? ` · ${new Date(r.created_at).toLocaleDateString()}` : ''}</p>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="empty">No recognitions yet.</div>}
        </div>
      </div>
    </div>
  )
}
