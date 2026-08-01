import type { Project, Category } from '../types'

const DEMO_STORAGE_KEY = 'scripthub_custom_projects'
const DELETED_PROJECTS_KEY = 'scripthub_deleted_project_ids'
const PROJECT_STATUS_KEY = 'scripthub_project_statuses'

export const MARKETPLACE_CATEGORIES: Category[] = [
  {
    id: 'cat-all',
    name: 'Barcha Kodlar',
    slug: 'all',
    icon: 'FolderCode',
    description: "Barcha tayyor kodlar, botlar va web ilovalar"
  },
  {
    id: 'cat-kino-bot',
    name: 'Kino Botlar',
    slug: 'kino-bot',
    icon: 'Film',
    description: "Telegram Kino va Anime botlari, kod bilan qidirish, majburiy a'zolik"
  },
  {
    id: 'cat-website',
    name: 'Web Saytlar',
    slug: 'website',
    icon: 'Globe',
    description: "React, Next.js, Vue, PHP va Python da tayyor web saytlar"
  },
  {
    id: 'cat-mobile',
    name: 'Mobile Ilovalar',
    slug: 'mobile',
    icon: 'Smartphone',
    description: "Flutter, React Native, Kotlin va Swift mobil ilovalari"
  },
  {
    id: 'cat-bots',
    name: 'Telegram Botlar',
    slug: 'bots',
    icon: 'Bot',
    description: "Aiogram 3, Node.js va Python da tayyor botlar"
  },
  {
    id: 'cat-miniapps',
    name: 'Mini App (TMA)',
    slug: 'miniapps',
    icon: 'LayoutGrid',
    description: "Telegram Web3, o'yin va E-Commerce Mini App shablonlari"
  },
  {
    id: 'cat-ai',
    name: 'AI / ChatGPT',
    slug: 'ai',
    icon: 'Sparkles',
    description: "ChatGPT-4o, Midjourney, Claude va AI generatorlar"
  },
  {
    id: 'cat-scripts',
    name: 'Scriptlar & Avto',
    slug: 'scripts',
    icon: 'Code2',
    description: "Avtomatlashtirish, CRM, parsing va backend scriptlari"
  }
]

const INITIAL_DEMO_PROJECTS: Project[] = [
  {
    id: 'demo-kino-1',
    name: 'Telegram Kino & Anime Bot + Admin Panel',
    short_description: "Kod orqali kino topadigan, majburiy a'zolik va admin panelli bot",
    full_description: "To'liq avtomatlashgan Telegram Kino Boti. Foydalanuvchi kino kodini yozadi, bot kino videoni yuklab beradi. 5 tagacha kanalga majburiy a'zolik (sponsorlar), admin panel orqali kino qo'shish, o'chirish va barcha foydalanuvchilarga xabar tarqatish (broadcast) mavjud. ZIP fayl ichida to'liq Python Aiogram 3 va SQLite kodi bor.",
    price: 150000, // 150 000 UZS
    discount_percent: 25,
    discounted_price: 112500,
    rating_avg: 4.9,
    rating_count: 184,
    sales_count: 142,
    technologies: 'Python, Aiogram 3, SQLite, Docker',
    tags: 'kino,bot,telegram,anime,movie-bot',
    version: '3.2.0',
    is_featured: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-kino-bot',
    file_format: 'ZIP (Python kodi + README)',
    file_size: '14.8 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
    store_description: "Telegram Bot, Mini App va Web3 loyihalar bo'yicha yetakchi dasturchi",
  },
  {
    id: 'demo-web-1',
    name: 'Online Kino va Serial ko\'rish Web Sayti',
    short_description: "Next.js 14 + Tailwind CSS da yozilgan tezkor kino platformasi",
    full_description: "Zamonaviy dizaynga ega onlayn kino va serial ko'rish web sayti kodi. HLS streaming player, janrlar bo'yicha filtr, sevimli kinolarni saqlash, qorong'u/yorug' rejim va Admin panel orqali kino qo'shish moduli mavjud. RAR fayl ichida barcha manba kodlar va o'rnatish qo'llanmasi kiradi.",
    price: 490000, // 490 000 UZS
    discount_percent: 15,
    discounted_price: 416500,
    rating_avg: 5.0,
    rating_count: 92,
    sales_count: 68,
    technologies: 'Next.js 14, React, Tailwind CSS, Node.js, MongoDB',
    tags: 'website,cinema,movie,nextjs,react',
    version: '2.0.1',
    is_featured: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-website',
    file_format: 'RAR (Full Source Code)',
    file_size: '42.5 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
  },
  {
    id: 'demo-mobile-1',
    name: 'E-Commerce Online Do\'kon Mobil Ilovasi (Flutter)',
    short_description: "Android va iOS uchun tayyor Onlayn Do'kon Flutter kodi",
    full_description: "Har qanday do'kon (kiyim-kechak, elektronika, restoranda yetkazish) uchun mos keladigan Flutter mobil ilovasi. Savatcha, Click va Payme to'lov tizimlari integratsiyasi, push-xabarnomalar, buyurtma holati hamda backend kodi birga beriladi.",
    price: 590000, // 590 000 UZS
    rating_avg: 4.8,
    rating_count: 76,
    sales_count: 53,
    technologies: 'Flutter, Dart, Firebase, Node.js API',
    tags: 'mobile,flutter,android,ios,shop,ecommerce',
    version: '1.4.0',
    is_featured: true,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-mobile',
    file_format: 'ZIP (Flutter Project + Backend)',
    file_size: '88.2 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
  },
  {
    id: 'demo-1',
    name: 'Telegram E-Commerce Shop Bot (Click & Payme)',
    short_description: "To'lov tizimi (Click, Payme) ulangan to'liq onlayn do'kon boti",
    full_description: "Ushbu loyiha Telegram orqali har qanday mahsulotni sotish uchun mo'ljallangan. Ichida Click, Payme va Telegram Stars to'lov tizimlari tayyor ulangan. Dasturchi paneli orqali mahsulotlarni qo'shish va buyurtmalarni boshqarish mumkin.",
    price: 290000, // 290 000 UZS
    discount_percent: 20,
    discounted_price: 232000,
    rating_avg: 4.9,
    rating_count: 124,
    sales_count: 85,
    technologies: 'Python, Aiogram 3, PostgreSQL, FastAPI',
    tags: 'e-commerce,shop,bot,telegram-stars',
    version: '2.4.0',
    is_featured: true,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-bots',
    file_format: 'ZIP (Python Source)',
    file_size: '19.4 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
  },
  {
    id: 'demo-2',
    name: 'Telegram Mini App Crypto Wallet (TON & USDT)',
    short_description: "TON va USDT Web3 hamyon Mini App kodi (React + Vite)",
    full_description: "Telegram Mini App ko'rinishidagi tayyor Web3 kripto hamyon. TON Connect 2.0 integratsiyasi, USDT transfer, balansni real vaqtda kuzatish va tranzaksiya tarixi.",
    price: 390000, // 390 000 UZS
    rating_avg: 4.8,
    rating_count: 67,
    sales_count: 42,
    technologies: 'React, TypeScript, TON Connect, Tailwind CSS',
    tags: 'web3,wallet,ton,miniapp',
    version: '1.2.0',
    is_featured: false,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-miniapps',
    file_format: 'ZIP (React TMA Code)',
    file_size: '24.1 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
  },
  {
    id: 'demo-3',
    name: 'AI Chat Bot & Midjourney rasm generatori',
    short_description: "ChatGPT-4o va Midjourney rasm chizish boti (Python)",
    full_description: "O'zbek va rus tillarini to'liq qo'llab-quvvatlaydigan AI bot. Ovozli xabarlarni matnga aylantirish, matn yozish va Midjourney orqali rasm generatsiya qilish imkoniyati.",
    price: 250000, // 250 000 UZS
    rating_avg: 4.7,
    rating_count: 95,
    sales_count: 110,
    technologies: 'Python, Aiogram, OpenAI API, Midjourney API',
    tags: 'ai,chatgpt,midjourney,bot',
    version: '3.1.0',
    is_featured: false,
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
    developer_id: 'demo-dev-2',
    category_id: 'cat-ai',
    file_format: 'RAR (Python Code + Configs)',
    file_size: '18.3 MB',
    status: 'approved',
    store_name: 'AI Lab Uzbekistan',
  },
  {
    id: 'demo-4',
    name: 'Telegram CRM & Broadcast Admin Panel',
    short_description: "Bot foydalanuvchilari uchun statistika va brodcast paneli",
    full_description: "Botlaringiz uchun yagona admin panel. Foydalanuvchilar soni, faollik grafikasi, xabar tarqatish (broadcast) va foydalanuvchilar bilan suhbat (support) moduli.",
    price: 350000, // 350 000 UZS
    rating_avg: 5.0,
    rating_count: 38,
    sales_count: 29,
    technologies: 'React, Node.js, Express, MongoDB',
    tags: 'crm,admin,dashboard,broadcast',
    version: '1.0.5',
    is_featured: false,
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
    developer_id: 'demo-dev-1',
    category_id: 'cat-scripts',
    file_format: 'ZIP (Full Stack Code)',
    file_size: '31.0 MB',
    status: 'approved',
    store_name: 'Wentric Solutions',
  },
]

export function getCustomProjects(): Project[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveCustomProject(project: Project): void {
  const existing = getCustomProjects()
  const updated = [project, ...existing]
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated))
}

export function getDeletedProjectIds(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_PROJECTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function deleteProject(id: string): void {
  // 1. Remove from custom projects if it exists there
  const custom = getCustomProjects()
  const filteredCustom = custom.filter((p) => p.id !== id)
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(filteredCustom))

  // 2. Also record in deleted IDs so demo projects can be deleted too
  const deletedIds = getDeletedProjectIds()
  if (!deletedIds.includes(id)) {
    deletedIds.push(id)
    localStorage.setItem(DELETED_PROJECTS_KEY, JSON.stringify(deletedIds))
  }
}

export function getProjectStatuses(): Record<string, 'approved' | 'pending' | 'rejected'> {
  try {
    const raw = localStorage.getItem(PROJECT_STATUS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function updateProjectStatus(id: string, status: 'approved' | 'pending' | 'rejected'): void {
  // 1. Update in custom projects
  const custom = getCustomProjects()
  const idx = custom.findIndex((p) => p.id === id)
  if (idx !== -1) {
    custom[idx].status = status
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(custom))
  }

  // 2. Also record in status overrides map
  const statuses = getProjectStatuses()
  statuses[id] = status
  localStorage.setItem(PROJECT_STATUS_KEY, JSON.stringify(statuses))
}

export function getAllProjects(): Project[] {
  const deletedIds = getDeletedProjectIds()
  const statusOverrides = getProjectStatuses()
  const custom = getCustomProjects()

  // Combine custom projects first so newly added products show up at the top
  const all = [...custom, ...INITIAL_DEMO_PROJECTS]

  return all
    .filter((p) => !deletedIds.includes(p.id))
    .map((p) => {
      const overrideStatus = statusOverrides[p.id]
      return {
        ...p,
        status: overrideStatus || p.status || 'approved',
      }
    })
}

export function getProjectById(id: string): Project | undefined {
  const all = getAllProjects()
  return all.find((p) => p.id === id)
}
