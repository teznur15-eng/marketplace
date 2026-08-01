import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Project } from '../types'
import ProjectCard from '../components/ProjectCard'
import './Downloads.css'

export default function Downloads() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<{ items: { project_id: string }[] }>('/users/downloads')
      .then(async (res) => {
        const detailed = await Promise.all(
          res.items.map((d) =>
            api.get<Project>(`/projects/${d.project_id}`).catch(() => null)
          )
        )
        setProjects(detailed.filter(Boolean) as Project[])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="downloads fade-in">
      <h1 className="page-title">Yuklamalar</h1>
      {loading ? (
        <div className="project-list">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 100, borderRadius: 14 }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state glass" style={{ borderRadius: 14, padding: 48 }}>
          <div className="empty-icon-wrap">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </div>
          <p>Yuklamalar yo'q</p>
          <span className="empty-subtitle">Sotib olingan loyihalar shu yerda ko'rinadi</span>
        </div>
      ) : (
        <div className="project-list">
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  )
}
