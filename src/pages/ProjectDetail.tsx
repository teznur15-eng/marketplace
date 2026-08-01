import { useParams, useNavigate, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api, API_BASE } from '../api/client'
import type { Project, Review } from '../types'
import { useTelegram } from '../hooks/useTelegram'
import { useAuth } from '../context/AuthContext'
import { formatUZS } from '../utils/currency'
import { getProjectById, updateProjectStatus, deleteProject } from '../utils/demoProjects'
import './ProjectDetail.css'

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { haptic, hapticNotify, tg } = useTelegram()
  const { user } = useAuth()
  const [project, setProject] = useState<Project | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [purchased, setPurchased] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    if (!id) return
    Promise.all([
      api.get<Project>(`/projects/${id}`).catch(() => null),
      api.get<{ items: Review[] }>(`/reviews/${id}`).catch(() => ({ items: [] })),
    ]).then(([p, r]) => {
      if (p) {
        setProject(p)
      } else {
        const fallback = getProjectById(id)
        if (fallback) setProject(fallback)
      }
      if (r) setReviews(r.items)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (project && user) {
      api.get<{ items: { project_id: string }[] }>('/users/favorites')
        .then((res) => setIsFavorite(res.items.some((f) => f.project_id === project.id)))
        .catch(() => {})
    }
  }, [project, user])

  const handleBuy = async () => {
    if (!project) return
    haptic('medium')
    try {
      await api.post('/orders', { project_id: project.id })
      hapticNotify('success')
      setPurchased(true)
    } catch (e) {
      hapticNotify('error')
      alert((e as Error).message)
    }
  }

  const handleDownload = () => {
    haptic('medium')
    if (project?.file_url) {
      tg?.openLink?.(`${API_BASE.replace('/api', '')}${project.file_url}`)
    }
  }

  const toggleFavorite = async () => {
    if (!project) return
    haptic('light')
    try {
      if (isFavorite) {
        await api.delete(`/users/favorites/${project.id}`)
        setIsFavorite(false)
      } else {
        await api.post(`/users/favorites/${project.id}`)
        setIsFavorite(true)
      }
    } catch {}
  }

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="skeleton" style={{ height: 200, borderRadius: 14, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 60, borderRadius: 14, marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 120, borderRadius: 14 }} />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="empty-state">
        <div className="empty-icon-wrap">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>
        <p>Loyiha topilmadi</p>
        <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 16 }}>Bozorga qaytish</Link>
      </div>
    )
  }

  const price = project.discounted_price || project.price
  const isFree = price === 0
  const hasDiscount = project.discount_percent && project.discount_percent > 0

  return (
    <div className="project-detail fade-in">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Orqaga
      </button>

      <div className="detail-hero glass">
        <div className="detail-hero-glow" />
        <div className="detail-icon-wrap">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <h1 className="detail-title">{project.name}</h1>
        <p className="detail-short">{project.short_description}</p>
        <div className="detail-stats">
          <div className="detail-stat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {project.rating_avg.toFixed(1)}
            <span className="detail-stat-sub">({project.rating_count})</span>
          </div>
          <div className="detail-stat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {project.sales_count} sotuv
          </div>
        </div>
      </div>

      <div className="detail-section glass">
        <h3>Tavsif</h3>
        <p className="detail-full">{project.full_description || project.short_description}</p>
      </div>

      {project.technologies && (
        <div className="detail-section glass">
          <h3>Texnologiyalar</h3>
          <div className="tech-tags">
            {project.technologies.split(',').map((t) => (
              <span key={t.trim()} className="tag">{t.trim()}</span>
            ))}
          </div>
        </div>
      )}

      {project.file_format && (
        <div className="detail-section glass">
          <h3>Fayl formati va hajm</h3>
          <div className="file-format-badge" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              {project.file_format.toUpperCase()}
            </span>
            {project.file_size && (
              <span className="tag" style={{ background: 'rgba(56, 189, 248, 0.15)', color: 'var(--primary)', fontWeight: 600 }}>
                📦 {project.file_size}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Admin Nazorati (Moderation Panel) */}
      {user && (
        <div className="detail-section glass" style={{ borderLeft: '3px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3>Admin / Dasturchi Nazorati</h3>
            <span className="tag" style={{
              background: project.status === 'pending' ? 'rgba(251, 191, 36, 0.2)' : project.status === 'rejected' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(16, 185, 129, 0.2)',
              color: project.status === 'pending' ? 'var(--warning)' : project.status === 'rejected' ? '#f43f5e' : '#10b981'
            }}>
              {project.status === 'pending' ? '⏳ Kutilmoqda' : project.status === 'rejected' ? '❌ Bekor qilingan' : '✅ Tasdiqlangan'}
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Mahsulot holatini o'zgartirish yoki bozor katologidan o'chirish:
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-sm"
              style={{ background: '#10b981', color: '#fff' }}
              onClick={() => {
                updateProjectStatus(project.id, 'approved')
                setProject({ ...project, status: 'approved' })
                hapticNotify('success')
              }}
            >
              ✅ Tasdiqlash
            </button>
            <button
              className="btn btn-sm"
              style={{ background: '#f59e0b', color: '#fff' }}
              onClick={() => {
                updateProjectStatus(project.id, 'rejected')
                setProject({ ...project, status: 'rejected' })
                hapticNotify('warning')
              }}
            >
              ❌ Bekor qilish
            </button>
            <button
              className="btn btn-sm"
              style={{ background: '#ef4444', color: '#fff' }}
              onClick={() => {
                if (window.confirm("Rostdan ham ushbu mahsulotni o'chirmoqchimisiz?")) {
                  deleteProject(project.id)
                  hapticNotify('success')
                  navigate('/marketplace')
                }
              }}
            >
              🗑️ O'chirish (Delete)
            </button>
          </div>
        </div>
      )}

      <div className="detail-section glass">
        <h3>Sharhlar ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="no-reviews">Sharhlar yo'q. Birinchi bo'ling!</p>
        ) : (
          <div className="review-list">
            {reviews.map((r) => (
              <div key={r.id} className="review-item">
                <div className="review-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < r.rating ? 'var(--warning)' : 'none'} stroke="var(--warning)" strokeWidth="2">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
                <p className="review-comment">{r.comment || 'Sharhsiz'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="detail-actions">
        <button className="btn btn-ghost fav-btn" onClick={toggleFavorite}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
        {purchased || isFree ? (
          <button className="btn btn-primary buy-btn" onClick={handleDownload}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Yuklab olish
          </button>
        ) : (
          <button className="btn btn-primary buy-btn" onClick={handleBuy}>
            {hasDiscount && <span className="buy-original">{formatUZS(project.price)}</span>}
            Sotib olish {formatUZS(price)}
          </button>
        )}
      </div>
    </div>
  )
}
