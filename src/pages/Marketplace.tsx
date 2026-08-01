import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Project } from '../types'
import ProjectCard from '../components/ProjectCard'
import { useTelegram } from '../hooks/useTelegram'
import { MARKETPLACE_CATEGORIES, getAllProjects } from '../utils/demoProjects'
import './Marketplace.css'

const SORTS = [
  { value: 'new', label: 'Yangi' },
  { value: 'popular', label: 'Mashhur' },
  { value: 'price_low', label: 'Arzon' },
  { value: 'rating', label: 'Reyting' },
  { value: 'discount', label: 'Chegirma' },
]

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCat = searchParams.get('category') || 'cat-all'
  const [selectedCategory, setSelectedCategory] = useState(initialCat)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('new')
  const [search, setSearch] = useState('')
  const { haptic } = useTelegram()

  useEffect(() => {
    const cat = searchParams.get('category')
    if (cat && cat !== selectedCategory) {
      setSelectedCategory(cat)
    }
  }, [searchParams, selectedCategory])

  const loadProjects = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ sort, limit: '50' })
      if (search) params.set('search', search)
      if (selectedCategory !== 'cat-all') params.set('category', selectedCategory)

      const res = await api.get<{ items: Project[] }>(`/projects?${params}`)
      if (res.items && res.items.length > 0) {
        setProjects(res.items)
      } else {
        // Fallback to local demo projects filtered
        let all = getAllProjects()
        if (selectedCategory !== 'cat-all') {
          all = all.filter(p => p.category_id === selectedCategory)
        }
        if (search.trim()) {
          const q = search.toLowerCase()
          all = all.filter(p => p.name.toLowerCase().includes(q) || p.short_description.toLowerCase().includes(q) || p.technologies.toLowerCase().includes(q))
        }
        setProjects(all)
      }
    } catch {
      let all = getAllProjects()
      if (selectedCategory !== 'cat-all') {
        all = all.filter(p => p.category_id === selectedCategory)
      }
      if (search.trim()) {
        const q = search.toLowerCase()
        all = all.filter(p => p.name.toLowerCase().includes(q) || p.short_description.toLowerCase().includes(q) || p.technologies.toLowerCase().includes(q))
      }
      setProjects(all)
    } finally {
      setLoading(false)
    }
  }, [sort, search, selectedCategory])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId)
    if (catId === 'cat-all') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', catId)
    }
    setSearchParams(searchParams)
    haptic('light')
  }

  const handleSort = (s: string) => {
    setSort(s)
    haptic('light')
  }

  return (
    <div className="marketplace fade-in">
      <header className="market-header">
        <h1>Kodlar Bozori</h1>
        <div className="search-bar">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Kino bot, web sayt, flutter, ai qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadProjects()}
            className="input search-input"
          />
        </div>
      </header>

      {/* Category Pills */}
      <div className="category-scroll" style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '12px' }}>
        {MARKETPLACE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`btn btn-sm ${selectedCategory === cat.id ? 'btn-primary' : 'btn-ghost'}`}
            style={{ whiteSpace: 'nowrap', borderRadius: '20px' }}
            onClick={() => handleCategoryChange(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="sort-tabs">
        {SORTS.map((s) => (
          <button
            key={s.value}
            className={`sort-tab ${sort === s.value ? 'active' : ''}`}
            onClick={() => handleSort(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="project-list">
        {loading && projects.length === 0
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 100, borderRadius: 14 }} />
            ))
          : projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>

      {!loading && projects.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">📦</span>
          <p>Ushbu bo'limda loyihalar topilmadi</p>
          <button className="btn btn-ghost btn-sm mt-2" onClick={() => handleCategoryChange('cat-all')}>
            Barchasini ko'rish
          </button>
        </div>
      )}
    </div>
  )
}
