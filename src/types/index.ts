export interface Project {
  id: string
  name: string
  short_description: string
  full_description?: string
  price: number
  discount_percent?: number
  discounted_price?: number
  rating_avg: number
  rating_count: number
  sales_count: number
  technologies: string
  tags?: string
  version?: string
  is_featured?: boolean
  created_at?: string
  developer_id?: string
  category_id?: string
  thumbnail_url?: string
  file_url?: string
  file_format?: string
  file_size?: string
  status?: 'approved' | 'pending' | 'rejected'
  store_name?: string
  store_description?: string
  store_logo_url?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  description: string | null
}

export interface Review {
  id: string
  user_id: string
  rating: number
  comment: string | null
  created_at: string
}

export interface Order {
  id: string
  project_id: string
  amount: number
  status: string
  created_at: string
}

export interface AuthUser {
  id: string
  username?: string
  full_name?: string
  role: string
  balance: number
  is_verified_developer: boolean
  telegram_id?: number
  photo_url?: string
  first_name?: string
  last_name?: string
  language_code?: string
  store_name?: string
  store_logo_url?: string
  store_description?: string
  created_at?: string
}

export interface DeveloperStore {
  store_name: string
  store_logo_url?: string
  store_description?: string
}
