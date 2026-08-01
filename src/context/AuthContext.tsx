import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { api, setToken, clearToken } from '../api/client'
import { useTelegram } from '../hooks/useTelegram'
import type { AuthUser } from '../types'

const DEMO_USER_STORAGE_KEY = 'scripthub_auth_user'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: () => Promise<void>
  loginAsDemoDeveloper: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const { getInitData, getUser } = useTelegram()

  const loginAsDemoDeveloper = () => {
    const tgUser = getUser()
    const demoDev: AuthUser = {
      id: 'demo-dev-1',
      telegram_id: tgUser?.id || 99887766,
      first_name: tgUser?.first_name || 'Wentric',
      last_name: tgUser?.last_name || 'Developer',
      username: tgUser?.username || 'wentric_dev',
      full_name: `${tgUser?.first_name || 'Wentric'} ${tgUser?.last_name || 'Developer'}`.trim(),
      photo_url: tgUser?.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      language_code: tgUser?.language_code || 'uz',
      role: 'developer',
      is_verified_developer: true,
      store_name: 'Wentric Solutions',
      store_description: "Telegram Bot, Mini App va Web3 loyihalar bo'yicha yetakchi dasturchi",
      balance: 15400, // $154.00
      created_at: new Date().toISOString(),
    }
    localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoDev))
    setUser(demoDev)
  }

  const login = async () => {
    const initData = getInitData()
    const tgUser = getUser()

    if (!initData) {
      // Try loading saved user session from localStorage or auto-create if inside Telegram
      const saved = localStorage.getItem(DEMO_USER_STORAGE_KEY)
      if (saved) {
        try {
          setUser(JSON.parse(saved))
        } catch {
          localStorage.removeItem(DEMO_USER_STORAGE_KEY)
        }
      } else if (tgUser) {
        // Automatic login inside Telegram Mini App
        const autoTgUser: AuthUser = {
          id: `tg-${tgUser.id}`,
          telegram_id: tgUser.id,
          first_name: tgUser.first_name,
          last_name: tgUser.last_name,
          username: tgUser.username,
          full_name: `${tgUser.first_name} ${tgUser.last_name || ''}`.trim(),
          photo_url: tgUser.photo_url,
          language_code: tgUser.language_code || 'uz',
          role: 'developer',
          is_verified_developer: true,
          store_name: `${tgUser.first_name} Studio`,
          store_description: "Telegram Bot va Mini App dasturchisi",
          balance: 5000,
          created_at: new Date().toISOString(),
        }
        localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(autoTgUser))
        setUser(autoTgUser)
      }
      setLoading(false)
      return
    }

    try {
      const res = await api.post<{ token: string; user: AuthUser }>('/auth/telegram', {
        init_data: initData,
      })
      setToken(res.token)

      // Merge Telegram user data (photo_url, first_name, etc.) with backend response
      const enrichedUser: AuthUser = {
        ...res.user,
        photo_url: res.user.photo_url || tgUser?.photo_url,
        first_name: res.user.first_name || tgUser?.first_name,
        last_name: res.user.last_name || tgUser?.last_name,
        username: res.user.username || tgUser?.username,
        language_code: res.user.language_code || tgUser?.language_code,
        telegram_id: res.user.telegram_id || tgUser?.id,
      }
      setUser(enrichedUser)
      localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(enrichedUser))
    } catch {
      // When backend is unreachable, login as demo developer automatically
      const saved = localStorage.getItem(DEMO_USER_STORAGE_KEY)
      if (saved) {
        try {
          setUser(JSON.parse(saved))
        } catch {
          loginAsDemoDeveloper()
        }
      } else {
        loginAsDemoDeveloper()
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    clearToken()
    localStorage.removeItem(DEMO_USER_STORAGE_KEY)
    setUser(null)
  }

  useEffect(() => {
    login()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsDemoDeveloper, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
