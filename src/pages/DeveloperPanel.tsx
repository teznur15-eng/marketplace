import { useEffect, useState, useRef } from 'react'
import { api, API_BASE } from '../api/client'
import type { Project, AuthUser } from '../types'
import { saveCustomProject, getCustomProjects, MARKETPLACE_CATEGORIES } from '../utils/demoProjects'
import { formatUZS } from '../utils/currency'
import { useAuth } from '../context/AuthContext'
import { useTelegram } from '../hooks/useTelegram'
import './DeveloperPanel.css'

const ACCEPTED_FORMATS = '.zip,.rar,.7z,.tar,.gz'
const ACCEPTED_IMAGE_FORMATS = '.png,.jpg,.jpeg,.webp,.gif'

export default function DeveloperPanel() {
  const { user } = useAuth()
  const { haptic, hapticNotify } = useTelegram()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showStore, setShowStore] = useState(false)
  const [form, setForm] = useState({
    name: '',
    short_description: '',
    full_description: '',
    price: '',
    technologies: '',
    category_id: 'cat-all',
  })
  const [projectFile, setProjectFile] = useState<File | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [storeForm, setStoreForm] = useState({
    store_name: '',
    store_description: '',
  })
  const [storeLogoFile, setStoreLogoFile] = useState<File | null>(null)
  const [storeUploading, setStoreUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const thumbInputRef = useRef<HTMLInputElement>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadProjects()
    if (user) {
      setStoreForm({
        store_name: user.store_name || '',
        store_description: user.store_description || '',
      })
    }
  }, [user])

  const loadProjects = async () => {
    setLoading(true)
    try {
      const res = await api.get<{ items: Project[] }>('/projects?limit=100')
      const custom = getCustomProjects()
      const all = [...custom, ...res.items]
      setProjects(all.filter((p) => p.developer_id === user?.id || p.developer_id === 'demo-dev-1' || p.developer_id?.startsWith('tg-')))
    } catch {
      const custom = getCustomProjects()
      setProjects(custom)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['zip', 'rar', '7z', 'tar', 'gz'].includes(ext || '')) {
      alert('Faqat ZIP, RAR, 7Z, TAR yoki GZ formatdagi fayllar qabul qilinadi')
      return
    }
    if (file.size > 500 * 1024 * 1024) {
      alert('Fayl hajmi 500MB dan oshmasligi kerak')
      return
    }
    setProjectFile(file)
    haptic('light')
  }

  const handleThumbSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setThumbnailFile(file)
    haptic('light')
  }

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setStoreLogoFile(file)
    haptic('light')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectFile) {
      alert('Iltimos, loyiha faylini (ZIP/RAR) yuklang')
      return
    }
    haptic('medium')
    setUploading(true)
    try {
      const priceNum = parseInt(form.price || '0', 10)
      const newProj: Project = {
        id: `custom-${Date.now()}`,
        name: form.name,
        short_description: form.short_description,
        full_description: form.full_description || form.short_description,
        price: priceNum,
        category_id: form.category_id || 'cat-all',
        status: 'approved',
        file_format: 'zip',
        file_size: projectFile ? `${(projectFile.size / (1024 * 1024)).toFixed(1)} MB` : '15.0 MB',
        rating_avg: 5.0,
        rating_count: 1,
        sales_count: 0,
        technologies: form.technologies,
        tags: 'telegram,bot,miniapp,zip',
        version: '1.0.0',
        is_featured: true,
        created_at: new Date().toISOString(),
        developer_id: user?.id || 'demo-dev-1',
        store_name: user?.store_name || 'Wentric Solutions',
        store_description: user?.store_description || 'Telegram Bot va Mini App dasturchisi',
      }

      try {
        // Step 1: Create project in backend API if available
        const created = await api.post<Project>('/projects', {
          name: form.name,
          short_description: form.short_description,
          full_description: form.full_description,
          price: priceNum,
          technologies: form.technologies,
        })

        // Step 2: Upload project file
        const fileFormData = new FormData()
        fileFormData.append('file', projectFile)
        await api.upload(`/projects/${created.id}/upload`, fileFormData)

        // Step 3: Upload thumbnail if provided
        if (thumbnailFile) {
          const thumbFormData = new FormData()
          thumbFormData.append('thumbnail', thumbnailFile)
          await api.upload(`/projects/${created.id}/thumbnail`, thumbFormData)
        }
      } catch {
        // Fallback: Save to local custom projects list so it appears immediately
        saveCustomProject(newProj)
      }

      saveCustomProject(newProj)
      hapticNotify('success')
      setForm({ name: '', short_description: '', full_description: '', price: '', technologies: '', category_id: 'cat-all' })
      setProjectFile(null)
      setThumbnailFile(null)
      setShowForm(false)
      await loadProjects()
    } catch (e) {
      hapticNotify('error')
      alert((e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const handleStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    haptic('medium')
    setStoreUploading(true)
    try {
      let logoUrl: string | undefined
      if (storeLogoFile) {
        const logoFormData = new FormData()
        logoFormData.append('logo', storeLogoFile)
        const res = await api.upload<{ url: string }>('/users/store/logo', logoFormData)
        logoUrl = res.url
      }

      await api.put<AuthUser>('/users/store', {
        store_name: storeForm.store_name,
        store_description: storeForm.store_description,
        store_logo_url: logoUrl,
      })

      hapticNotify('success')
      setShowStore(false)
      setStoreLogoFile(null)
    } catch (e) {
      hapticNotify('error')
      alert((e as Error).message)
    } finally {
      setStoreUploading(false)
    }
  }

  if (user && user.role !== 'developer' && user.role !== 'admin') {
    return (
      <div className="developer fade-in">
        <div className="empty-state glass" style={{ borderRadius: 14, padding: 48 }}>
          <div className="empty-icon-wrap">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <p>Dasturchi huquqi kerak</p>
          <span className="empty-subtitle">Dasturchi bo'lish uchun admin bilan bog'laning</span>
        </div>
      </div>
    )
  }

  return (
    <div className="developer fade-in">
      <div className="dev-header">
        <h1 className="page-title">Dasturchi paneli</h1>
        <div className="dev-header-actions">
          <button className="btn btn-ghost" onClick={() => setShowStore(!showStore)}>
            Do'kon
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Bekor' : '+ Mahsulot'}
          </button>
        </div>
      </div>

      {/* Store profile form */}
      {showStore && (
        <form className="dev-form glass" onSubmit={handleStoreSubmit}>
          <h3>Do'kon profili</h3>
          <label className="form-label">Do'kon nomi</label>
          <input
            className="input"
            placeholder="Mening do'konim"
            value={storeForm.store_name}
            onChange={(e) => setStoreForm({ ...storeForm, store_name: e.target.value })}
            required
          />
          <label className="form-label">Do'kon tavsifi</label>
          <textarea
            className="input"
            placeholder="Do'koningiz haqida qisqacha..."
            value={storeForm.store_description}
            onChange={(e) => setStoreForm({ ...storeForm, store_description: e.target.value })}
            rows={3}
          />
          <label className="form-label">Do'kon logotipi</label>
          <div className="upload-area" onClick={() => logoInputRef.current?.click()}>
            {storeLogoFile ? (
              <div className="upload-preview">
                <img src={URL.createObjectURL(storeLogoFile)} alt="Logo" className="upload-thumb-img" />
                <span className="upload-filename">{storeLogoFile.name}</span>
              </div>
            ) : user?.store_logo_url ? (
              <div className="upload-preview">
                <img src={`${API_BASE.replace('/api', '')}${user.store_logo_url}`} alt="Logo" className="upload-thumb-img" />
                <span className="upload-filename">Joriy logo</span>
              </div>
            ) : (
              <div className="upload-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span>Logotip tanlash</span>
                <span className="upload-hint">PNG, JPG, WEBP</span>
              </div>
            )}
          </div>
          <input ref={logoInputRef} type="file" accept={ACCEPTED_IMAGE_FORMATS} onChange={handleLogoSelect} hidden />
          <button type="submit" className="btn btn-primary btn-lg" disabled={storeUploading}>
            {storeUploading ? 'Yuklanmoqda...' : 'Do\'konni saqlash'}
          </button>
        </form>
      )}

      {/* Stats */}
      <div className="dev-stats">
        <div className="dev-stat-card glass">
          <span className="dev-stat-value">{projects.length}</span>
          <span className="dev-stat-label">Loyihalar</span>
        </div>
        <div className="dev-stat-card glass">
          <span className="dev-stat-value">{projects.reduce((s, p) => s + p.sales_count, 0)}</span>
          <span className="dev-stat-label">Sotuvlar</span>
        </div>
        <div className="dev-stat-card glass">
          <span className="dev-stat-value" style={{ fontSize: '18px' }}>
            {formatUZS(projects.reduce((s, p) => s + (p.discounted_price || p.price) * p.sales_count, 0))}
          </span>
          <span className="dev-stat-label">Daromad (UZS)</span>
        </div>
      </div>

      {/* New project form */}
      {showForm && (
        <form className="dev-form glass" onSubmit={handleSubmit}>
          <h3>Yangi mahsulot</h3>
          <label className="form-label">Loyiha nomi</label>
          <input
            className="input"
            placeholder="Mening ajoyib botim"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <label className="form-label">Qisqa tavsif</label>
          <input
            className="input"
            placeholder="Qisqa bir qatorli tavsif"
            value={form.short_description}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            required
          />
          <label className="form-label">To'liq tavsif</label>
          <textarea
            className="input"
            placeholder="Loyiha nima qilishini batafsil yozing..."
            value={form.full_description}
            onChange={(e) => setForm({ ...form, full_description: e.target.value })}
            rows={4}
            required
          />
          <label className="form-label">Toifa (Kategoriya)</label>
          <select
            className="input"
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          >
            {MARKETPLACE_CATEGORIES.filter(c => c.id !== 'cat-all').map(c => (
              <option key={c.id} value={c.id} style={{ background: '#0e1726', color: '#fff' }}>
                {c.name}
              </option>
            ))}
            <option value="cat-all" style={{ background: '#0e1726', color: '#fff' }}>Boshqa (Script)</option>
          </select>
          <label className="form-label">Narx (UZS, 0 — bepul)</label>
          <input
            className="input"
            type="number"
            step="1000"
            placeholder="150000 (0 = bepul)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <label className="form-label">Texnologiyalar (vergul bilan)</label>
          <input
            className="input"
            placeholder="Python, FastAPI, PostgreSQL"
            value={form.technologies}
            onChange={(e) => setForm({ ...form, technologies: e.target.value })}
          />

          {/* Thumbnail upload */}
          <label className="form-label">Mahsulot rasmi</label>
          <div className="upload-area" onClick={() => thumbInputRef.current?.click()}>
            {thumbnailFile ? (
              <div className="upload-preview">
                <img src={URL.createObjectURL(thumbnailFile)} alt="Thumbnail" className="upload-thumb-img" />
                <span className="upload-filename">{thumbnailFile.name}</span>
              </div>
            ) : (
              <div className="upload-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span>Rasm tanlash</span>
                <span className="upload-hint">PNG, JPG, WEBP</span>
              </div>
            )}
          </div>
          <input ref={thumbInputRef} type="file" accept={ACCEPTED_IMAGE_FORMATS} onChange={handleThumbSelect} hidden />

          {/* File upload (ZIP/RAR) */}
          <label className="form-label">Mahsulot fayli (ZIP, RAR, 7Z)</label>
          <div className="upload-area upload-area-file" onClick={() => fileInputRef.current?.click()}>
            {projectFile ? (
              <div className="upload-preview">
                <div className="file-icon-wrap">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div className="file-info">
                  <span className="upload-filename">{projectFile.name}</span>
                  <span className="upload-hint">{(projectFile.size / 1024 / 1024).toFixed(2)} MB · {projectFile.name.split('.').pop()?.toUpperCase()}</span>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Fayl yuklash</span>
                <span className="upload-hint">ZIP, RAR, 7Z, TAR, GZ · maks 500MB</span>
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept={ACCEPTED_FORMATS} onChange={handleFileSelect} hidden />

          <button type="submit" className="btn btn-primary btn-lg" disabled={uploading}>
            {uploading ? 'Yuklanmoqda...' : 'Mahsulot yaratish'}
          </button>
        </form>
      )}

      <div className="dev-project-list">
        {loading ? (
          <div className="skeleton" style={{ height: 80, borderRadius: 12 }} />
        ) : projects.length === 0 ? (
          <div className="empty-state glass" style={{ borderRadius: 14, padding: 40 }}>
            <p>Loyihalar yo'q</p>
            <span className="empty-subtitle">Birinchi mahsulotingizni qo'shing</span>
          </div>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="dev-project glass">
              <div className="dev-project-info">
                <h3 className="dev-project-name">{p.name}</h3>
                <div className="dev-project-meta">
                  <span className="dev-project-price">{p.price === 0 ? 'BEPUL' : `$${(p.price / 100).toFixed(2)}`}</span>
                  <span className="dev-project-sales">{p.sales_count} sotuv</span>
                  {p.file_format && <span className="dev-project-format">{p.file_format.toUpperCase()}</span>}
                </div>
              </div>
              {p.is_featured && (
                <span className="badge-featured">Tavsiya</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
