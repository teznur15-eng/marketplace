import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import { useTelegram } from '../hooks/useTelegram'
import './Profile.css'

export default function Profile() {
  const { user, loginAsDemoDeveloper, logout } = useAuth()
  const { haptic, getUser } = useTelegram()
  const tgUser = getUser()
  const [stats, setStats] = useState({ downloads: 0, favorites: 0, orders: 0 })

  useEffect(() => {
    Promise.all([
      api.get<{ items: unknown[] }>('/users/downloads').catch(() => ({ items: [] })),
      api.get<{ items: unknown[] }>('/users/favorites').catch(() => ({ items: [] })),
      api.get<{ items: unknown[] }>('/orders').catch(() => ({ items: [] })),
    ]).then(([d, f, o]) => {
      setStats({ downloads: d.items.length, favorites: f.items.length, orders: o.items.length })
    })
  }, [])

  const displayName = user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.username || tgUser?.first_name || 'Mehmon'
  const initial = displayName[0]?.toUpperCase() || '?'
  const photoUrl = user?.photo_url || tgUser?.photo_url || null
  const username = user?.username || tgUser?.username || null
  const language = user?.language_code || tgUser?.language_code || null

  return (
    <div className="profile fade-in">
      <div className="profile-header glass">
        <div className="profile-header-glow" />
        <div className="profile-brand-strip">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.5.5 0 0 1 .17.335c.01.1.014.234.014.394 0 .27-.005.55-.024.82-.02.293-.043.622-.07.982-.027.36-.056.746-.086 1.16-.03.41-.062.83-.096 1.26-.034.43-.07.87-.108 1.32-.04.45-.08.91-.12 1.38-.04.47-.082.94-.124 1.42-.042.48-.084.96-.126 1.44-.04.48-.082.95-.122 1.42-.04.47-.08.93-.118 1.38-.04.45-.078.89-.116 1.32-.038.43-.074.85-.108 1.25-.034.4-.066.78-.096 1.14-.03.36-.057.7-.082 1.02-.025.32-.048.61-.07.87-.02.26-.04.49-.058.69-.018.2-.034.36-.048.48l-.03.27c-.01.09-.02.17-.03.24a.5.5 0 0 1-.17.335.5.5 0 0 1-.335.14c-.1 0-.234-.01-.394-.03a1.5 1.5 0 0 1-.465-.14 1.5 1.5 0 0 1-.335-.17 1.5 1.5 0 0 1-.24-.2c-.07-.08-.14-.17-.2-.27a1.5 1.5 0 0 1-.14-.335 1.5 1.5 0 0 1-.03-.394c0-.1.01-.234.03-.394a1.5 1.5 0 0 1 .14-.465c.04-.1.09-.19.14-.27.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0c.08.01.16.03.24.07.08.04.15.09.21.15.06.06.12.13.17.21.05.08.1.17.14.27.04.1.07.21.09.33.02.12.03.25.03.39 0 .1-.01.2-.03.3a.5.5 0 0 1-.09.24.5.5 0 0 1-.15.17.5.5 0 0 1-.21.07.5.5 0 0 1-.24 0c-.08-.01-.16-.04-.24-.09a.5.5 0 0 1-.17-.15.5.5 0 0 1-.07-.21.5.5 0 0 1 0-.24c.01-.08.04-.16.09-.24.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0c.08.01.16.03.24.07.08.04.15.09.21.15.06.06.12.13.17.21.05.08.1.17.14.27.04.1.07.21.09.33.02.12.03.25.03.39 0 .1-.01.2-.03.3a.5.5 0 0 1-.09.24.5.5 0 0 1-.15.17.5.5 0 0 1-.21.07.5.5 0 0 1-.24 0c-.08-.01-.16-.04-.24-.09a.5.5 0 0 1-.17-.15.5.5 0 0 1-.07-.21.5.5 0 0 1 0-.24c.01-.08.04-.16.09-.24.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0z" />
          </svg>
          <span>Telegram bilan ulangan</span>
        </div>

        <div className="avatar-wrap">
          {photoUrl ? (
            <img src={photoUrl} alt={displayName} className="avatar-img" />
          ) : (
            <div className="avatar">{initial}</div>
          )}
          <span className="avatar-verified">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </div>

        <h2 className="profile-name">{displayName}</h2>
        {username && <span className="profile-username">@{username}</span>}

        {user ? (
          <span className="profile-role-badge">
            {user.role === 'admin' ? 'Administrator' : user.is_verified_developer ? 'Tasdiqlangan dasturchi' : 'A\'zo'}
          </span>
        ) : (
          <span className="profile-role-badge">Mehmon</span>
        )}

        {language && (
          <span className="profile-lang">Til: {language.toUpperCase()}</span>
        )}

        {user && (
          <div className="profile-balance">
            <div className="balance-left">
              <span className="balance-label">Hamyon balansi</span>
              <span className="balance-amount">${(user.balance / 100).toFixed(2)}</span>
            </div>
            <div className="balance-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {user ? (
        <div className="profile-stats">
          <div className="stat-card glass">
            <span className="stat-value">{stats.downloads}</span>
            <span className="stat-label">Yuklamalar</span>
          </div>
          <div className="stat-card glass">
            <span className="stat-value">{stats.favorites}</span>
            <span className="stat-label">Sevimlilar</span>
          </div>
          <div className="stat-card glass">
            <span className="stat-value">{stats.orders}</span>
            <span className="stat-label">Buyurtmalar</span>
          </div>
        </div>
      ) : (
        <div className="profile-signin glass" style={{ textAlign: 'center', padding: '24px 16px' }}>
          <p style={{ marginBottom: 16 }}>Yuklamalar, sevimlilar, xaridlar va Dasturchi paneliga kirish uchun tizimga kiring.</p>
          <button
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 12, background: 'linear-gradient(135deg, #2481cc, #1d69a6)', color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer' }}
            onClick={() => {
              haptic('medium')
              loginAsDemoDeveloper()
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.5.5 0 0 1 .17.335c.01.1.014.234.014.394 0 .27-.005.55-.024.82-.02.293-.043.622-.07.982-.027.36-.056.746-.086 1.16-.03.41-.062.83-.096 1.26-.034.43-.07.87-.108 1.32-.04.45-.08.91-.12 1.38-.04.47-.082.94-.124 1.42-.042.48-.084.96-.126 1.44-.04.48-.082.95-.122 1.42-.04.47-.08.93-.118 1.38-.04.45-.078.89-.116 1.32-.038.43-.074.85-.108 1.25-.034.4-.066.78-.096 1.14-.03.36-.057.7-.082 1.02-.025.32-.048.61-.07.87-.02.26-.04.49-.058.69-.018.2-.034.36-.048.48l-.03.27c-.01.09-.02.17-.03.24a.5.5 0 0 1-.17.335.5.5 0 0 1-.335.14c-.1 0-.234-.01-.394-.03a1.5 1.5 0 0 1-.465-.14 1.5 1.5 0 0 1-.335-.17 1.5 1.5 0 0 1-.24-.2c-.07-.08-.14-.17-.2-.27a1.5 1.5 0 0 1-.14-.335 1.5 1.5 0 0 1-.03-.394c0-.1.01-.234.03-.394a1.5 1.5 0 0 1 .14-.465c.04-.1.09-.19.14-.27.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0c.08.01.16.03.24.07.08.04.15.09.21.15.06.06.12.13.17.21.05.08.1.17.14.27.04.1.07.21.09.33.02.12.03.25.03.39 0 .1-.01.2-.03.3a.5.5 0 0 1-.09.24.5.5 0 0 1-.15.17.5.5 0 0 1-.21.07.5.5 0 0 1-.24 0c-.08-.01-.16-.04-.24-.09a.5.5 0 0 1-.17-.15.5.5 0 0 1-.07-.21.5.5 0 0 1 0-.24c.01-.08.04-.16.09-.24.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0c.08.01.16.03.24.07.08.04.15.09.21.15.06.06.12.13.17.21.05.08.1.17.14.27.04.1.07.21.09.33.02.12.03.25.03.39 0 .1-.01.2-.03.3a.5.5 0 0 1-.09.24.5.5 0 0 1-.15.17.5.5 0 0 1-.21.07.5.5 0 0 1-.24 0c-.08-.01-.16-.04-.24-.09a.5.5 0 0 1-.17-.15.5.5 0 0 1-.07-.21.5.5 0 0 1 0-.24c.01-.08.04-.16.09-.24.05-.08.1-.15.15-.21.05-.06.1-.12.15-.17a.5.5 0 0 1 .17-.14.5.5 0 0 1 .21-.07.5.5 0 0 1 .24 0z" />
            </svg>
            <span>Telegram bilan kirish (Dasturchi)</span>
          </button>
        </div>
      )}

      <div className="profile-menu">
        <Link to="/downloads" className="menu-item glass" onClick={() => haptic('light')}>
          <span className="menu-icon-wrap menu-icon-blue">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </span>
          <span className="menu-text">Yuklamalar</span>
          <span className="menu-arrow">→</span>
        </Link>
        <Link to="/favorites" className="menu-item glass" onClick={() => haptic('light')}>
          <span className="menu-icon-wrap menu-icon-rose">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </span>
          <span className="menu-text">Sevimlilar</span>
          <span className="menu-arrow">→</span>
        </Link>
        {user && (user.role === 'developer' || user.role === 'admin') && (
          <Link to="/developer" className="menu-item glass" onClick={() => haptic('light')}>
            <span className="menu-icon-wrap menu-icon-cyan">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m16 18 6-6-6-6" />
                <path d="m8 6-6 6 6 6" />
              </svg>
            </span>
            <span className="menu-text">Dasturchi paneli</span>
            <span className="menu-arrow">→</span>
          </Link>
        )}
        <Link to="/support" className="menu-item glass" onClick={() => haptic('light')}>
          <span className="menu-icon-wrap menu-icon-amber">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
            </svg>
          </span>
          <span className="menu-text">Yordam</span>
          <span className="menu-arrow">→</span>
        </Link>
        {user && (
          <button className="menu-item glass menu-logout" onClick={() => { haptic('medium'); logout() }}>
            <span className="menu-icon-wrap menu-icon-red">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </span>
            <span className="menu-text">Chiqish</span>
          </button>
        )}
      </div>
    </div>
  )
}
