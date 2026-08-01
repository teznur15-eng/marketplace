import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Project } from '../types'
import { getAllProjects } from '../utils/demoProjects'
import ProjectCard from '../components/ProjectCard'
import './Home.css'

const HERO_IMG = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80'

export default function Home() {
  const [trending, setTrending] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<{ items: Project[] }>('/projects?sort=popular&limit=6')
      .then((res) => {
        if (res.items && res.items.length > 0) {
          setTrending(res.items)
        } else {
          setTrending(getAllProjects().slice(0, 6))
        }
      })
      .catch(() => setTrending(getAllProjects().slice(0, 6)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="home fade-in">
      <section className="hero">
        <div className="hero-bg" style={{ backgroundImage: `url(${HERO_IMG})` }} />
        <div className="hero-overlay" />
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            10,000+ dasturchilar ishonadi
          </div>
          <h1 className="hero-title">
            <span className="text-gradient">Manba kod</span> xavfsiz sotuvda
          </h1>
          <p className="hero-subtitle">
            Premium shablonlar, botlar va to'liq ilovalar tasdiqlangan dasturchilardan.
          </p>
          <div className="hero-actions">
            <Link to="/marketplace" className="btn btn-primary btn-lg">
              Bozorni ko'rish
            </Link>
            <Link to="/developer" className="btn btn-ghost btn-lg">
              Sotishni boshlash
            </Link>
          </div>
        </div>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </section>

      <section className="stats-strip">
        <div className="stat-item">
          <span className="stat-value">2,400+</span>
          <span className="stat-label">Mahsulot</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-value">10K+</span>
          <span className="stat-label">Dasturchi</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-value">98%</span>
          <span className="stat-label">Mamnunlik</span>
        </div>
      </section>

      <section className="features">
        <Link to="/marketplace?category=cat-kino-bot" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-rose">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M7 3v18" />
              <path d="M3 7h4" />
              <path d="M3 17h4" />
              <path d="M17 3v18" />
              <path d="M17 7h4" />
              <path d="M17 17h4" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">Kino Botlar</span>
            <span className="feature-desc">Telegram kino & anime</span>
          </div>
        </Link>

        <Link to="/marketplace?category=cat-website" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" x2="22" y1="12" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">Web Saytlar</span>
            <span className="feature-desc">React, Next.js & PHP</span>
          </div>
        </Link>

        <Link to="/marketplace?category=cat-mobile" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-cyan">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
              <path d="M12 18h.01" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">Mobile Ilova</span>
            <span className="feature-desc">Flutter & iOS/Android</span>
          </div>
        </Link>

        <Link to="/marketplace?category=cat-bots" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-emerald">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 8V4H8" />
              <rect width="16" height="12" x="4" y="8" rx="2" />
              <path d="M2 14h2" />
              <path d="M20 14h2" />
              <path d="M15 13v2" />
              <path d="M9 13v2" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">Telegram Bot</span>
            <span className="feature-desc">Aiogram 3 & Node.js</span>
          </div>
        </Link>

        <Link to="/marketplace?category=cat-ai" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-violet">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">AI / ChatGPT</span>
            <span className="feature-desc">Midjourney & GPT-4o</span>
          </div>
        </Link>

        <Link to="/marketplace" className="feature-card glass">
          <div className="feature-icon-wrap feature-icon-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8v13H3V8" />
              <path d="M1 3h22v5H1z" />
              <path d="M10 12h4" />
            </svg>
          </div>
          <div className="feature-body">
            <span className="feature-title">ZIP / RAR Kod</span>
            <span className="feature-desc">Manba kodi bozori</span>
          </div>
        </Link>
      </section>

      <section className="home-trending">
        <div className="section-header">
          <h2>Mashhurlar</h2>
          <Link to="/marketplace" className="see-all">Barchasi →</Link>
        </div>
        <div className="project-grid">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 160, borderRadius: 14 }} />
              ))
            : trending.length > 0
              ? trending.slice(0, 4).map((p) => <ProjectCard key={p.id} project={p} />)
              : <p className="empty-inline">Hozircha loyihalar yo'q</p>}
        </div>
      </section>
    </div>
  )
}
