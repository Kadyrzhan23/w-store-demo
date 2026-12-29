import { shownPrice } from '../money'
/* ============ МОК-ДАННЫЕ ДЛЯ ДЕМОНСТРАЦИИ КЛИЕНТУ ============ */

export type Category = 'original'
export type Style = 'diver' | 'dress' | 'sport' | 'pilot' | 'chrono'

export const CATEGORY_LABEL: Record<Category, string> = {
  original: 'Оригинал',
}

export const STYLE_LABEL: Record<Style, string> = {
  diver: 'Дайверские', dress: 'Классика', sport: 'Спорт', pilot: 'Пилот', chrono: 'Хронограф',
}

export type Product = {
  id: number
  name: string
  brand: string
  category: Category
  style: Style
  gender: 'муж' | 'жен' | 'унисекс'
  price: number
  diameter: number
  glass: 'сапфировое' | 'минеральное'
  water: number          // м
  reserve: number        // ч запас хода
  movement: 'автоподзавод' | 'кварц' | 'механика'
  inStock: boolean
  stock: number          // остаток на складе (шт.)
  discount: number       // скидка на модель, %
  dial: [string, string]
  accent: string
}

// Порог «мало осталось» — ниже показываем срочность на витрине
export const LOW_STOCK = 3
// Варианты скидок для управления в CRM
export const DISCOUNT_OPTIONS = [0, 5, 10, 15, 20] as const

// Базовые данные без изменяемых полей склада — остаток/скидку добавляем ниже
type ProductBase = Omit<Product, 'stock' | 'discount'>

// Стартовые остатки (демо): часть моделей специально с малым запасом,
// чтобы показать срочность «осталось N — торопитесь». 0 — для «под заказ».
const START_STOCK: Record<number, number> = {
  1: 7, 2: 4, 3: 6, 4: 9, 12: 12, 13: 4, 14: 6,
}

const rawProducts: ProductBase[] = [
  { id: 1,  name: 'Tissot Seastar 1000',        brand: 'Tissot',              category: 'original',    style: 'diver',  gender: 'муж',     price: 850,  diameter: 43,   glass: 'сапфировое',  water: 300, reserve: 80, movement: 'автоподзавод', inStock: true,  dial: ['#123241', '#07141b'], accent: '#d4af6a' },
  { id: 2,  name: 'Longines HydroConquest',     brand: 'Longines',            category: 'original',    style: 'sport',  gender: 'муж',     price: 1750, diameter: 41,   glass: 'сапфировое',  water: 300, reserve: 72, movement: 'автоподзавод', inStock: true,  dial: ['#1c1f2b', '#0a0b11'], accent: '#f0d9a8' },
  { id: 3,  name: 'Frederique Constant Classics', brand: 'Frederique Constant', category: 'original',  style: 'dress',  gender: 'муж',     price: 1300, diameter: 40,   glass: 'сапфировое',  water: 50,  reserve: 38, movement: 'автоподзавод', inStock: true,  dial: ['#2b2118', '#120d08'], accent: '#d4af6a' },
  { id: 4,  name: 'Alpina Startimer Pilot',     brand: 'Alpina',              category: 'original',    style: 'pilot',  gender: 'муж',     price: 800,  diameter: 42,   glass: 'сапфировое',  water: 100, reserve: 42, movement: 'автоподзавод', inStock: true,  dial: ['#20262e', '#0b0d11'], accent: '#f0d9a8' },
  { id: 12, name: 'Orient Bambino',             brand: 'Orient',              category: 'original',    style: 'dress',  gender: 'муж',     price: 300,  diameter: 40.5, glass: 'минеральное', water: 30,  reserve: 40, movement: 'автоподзавод', inStock: true,  dial: ['#efe8d8', '#c9bfa8'], accent: '#8a6d3b' },
  { id: 13, name: 'FC Moonphase Limited',       brand: 'Frederique Constant', category: 'original',    style: 'dress',  gender: 'муж',     price: 2000, diameter: 40,   glass: 'сапфировое',  water: 50,  reserve: 38, movement: 'автоподзавод', inStock: true,  dial: ['#101a30', '#070b15'], accent: '#f0d9a8' },
  { id: 14, name: 'Longines Conquest V.H.P.',   brand: 'Longines',            category: 'original',    style: 'sport',  gender: 'муж',     price: 1100, diameter: 41,   glass: 'сапфировое',  water: 100, reserve: 0,  movement: 'кварц',        inStock: true,  dial: ['#22262c', '#0c0e11'], accent: '#d4af6a' },
  { id: 17, name: 'Breitling Superocean Heritage B31', brand: 'Breitling',      category: 'original',    style: 'diver',  gender: 'муж',     price: 4200, diameter: 44,   glass: 'сапфировое',  water: 200, reserve: 78, movement: 'автоподзавод', inStock: true,  dial: ['#1b2029', '#0a0c11'], accent: '#6ab3d4' },
]

export const products: Product[] = rawProducts.map(p => ({
  ...p,
  price: shownPrice(p.price),
  stock: START_STOCK[p.id] ?? 6,
  discount: 0,
}))

export const brands = [...new Set(products.map(p => p.brand))].sort()

/* ============ Личный кабинет: Азиз Каримов ============ */
export type Purchase = {
  id: number; productId: number; date: string; price: number
  serial: string; ref: string; warrantyUntil: string; nextService: string; daysToService: number
  history: { date: string; what: string }[]
}

export const myPurchases: Purchase[] = [
  {
    id: 1, productId: 1, date: '14.08.2025', price: shownPrice(850),
    serial: 'TS-2508-0341', ref: 'T120.607.11.041.02', warrantyUntil: '14.08.2027',
    nextService: '14.08.2026', daysToService: 43,
    history: [{ date: '14.08.2025', what: 'Покупка · выдан цифровой паспорт' }],
  },
  {
    id: 2, productId: 3, date: '02.12.2024', price: shownPrice(1300),
    serial: 'FC-2412-0958', ref: 'FC-303NB5B6', warrantyUntil: '02.12.2026',
    nextService: '02.12.2025', daysToService: -212,
    history: [
      { date: '02.12.2024', what: 'Покупка · выдан цифровой паспорт' },
      { date: '28.11.2025', what: 'Плановое ТО: чистка механизма, замена прокладок' },
    ],
  },
]

/* ============ Цифровые паспорта часов (по QR) ============ */
export type PassportInfo = {
  serial: string
  purchaseId: number
  recordNo: string          // № записи в реестре бутика
  producedDate: string      // дата производства
  caliber: string
  jewels: number
  frequency: string
  warrantyMonths: number
  serviceIntervalYears: number   // полное ТО
  waterCheckMonths: number       // проверка водозащиты
  freeVisitsTotal: number        // бесплатных визитов в первый год
  freeVisitsUsed: number
  verifiedDate: string
  verifiedBy: string
}

export const passports: PassportInfo[] = [
  {
    serial: 'TS-2508-0341', purchaseId: 1, recordNo: 'CHS-2025-00847',
    producedDate: '03.2025', caliber: 'Powermatic 80.111 (автоподзавод)', jewels: 23, frequency: '21 600 пк/ч (3 Гц)',
    warrantyMonths: 24, serviceIntervalYears: 4, waterCheckMonths: 12,
    freeVisitsTotal: 2, freeVisitsUsed: 0,
    verifiedDate: '14.08.2025', verifiedBy: 'Бутик CHASI.UZ · Ташкент, Мирабад 12',
  },
  {
    serial: 'FC-2412-0958', purchaseId: 2, recordNo: 'CHS-2024-00512',
    producedDate: '09.2024', caliber: 'FC-303 (автоподзавод)', jewels: 26, frequency: '28 800 пк/ч (4 Гц)',
    warrantyMonths: 24, serviceIntervalYears: 4, waterCheckMonths: 12,
    freeVisitsTotal: 2, freeVisitsUsed: 1,
    verifiedDate: '02.12.2024', verifiedBy: 'Бутик CHASI.UZ · Ташкент, Мирабад 12',
  },
]

export const myNotifications = [
  { id: 1, title: 'Пора на ТО', body: 'Вашему Tissot Seastar 1000 (TS-2508-0341) через 43 дня исполнится год. Рекомендуем плановое обслуживание механизма — запишитесь на удобное время.', date: '02.07.2026, 09:00', kind: 'ТО' },
  { id: 2, title: 'Персональная скидка −10%', body: 'Вы несколько раз смотрели Longines HydroConquest. Дарим скидку −10%, действует 48 часов. Промокод: AZIZ-LNG10.', date: '01.07.2026, 18:22', kind: 'Скидка' },
  { id: 3, title: 'Товар из wishlist в наличии', body: 'Alpina Startimer Pilot снова в бутике. Вы в списке первых — бронь действует 72 часа.', date: '29.06.2026, 12:10', kind: 'Wishlist' },
  { id: 4, title: 'Начислены баллы', body: '+124 балла за покупку. Ваш уровень: Gold. До Platinum осталось 2 760 баллов.', date: '14.08.2025, 15:47', kind: 'Баллы' },
]

/* ============ ПОДАРОЧНЫЙ БОКС (доп. услуга при оформлении) ============ */
export const GIFT_BOX = {
  price: shownPrice(25),
  title: 'Подарочный бокс CHASI.UZ',
  desc: 'Премиальная коробка с ложементом, фирменная лента, открытка с рукописным пожеланием и пакет для переноски. Часы будут выглядеть презентабельно как подарок.',
}

/* ============ ПОДАРОЧНЫЕ НАБОРЫ (кастомные комплекты к часам) ============ */
export type GiftSet = {
  id: number
  name: string
  tagline: string
  price: number
  items: string[]           // что входит
  dial: [string, string]    // для визуала-заглушки
  accent: string
  popular?: boolean
}

export const giftSets: GiftSet[] = [
  {
    id: 101, name: 'Набор «Джентльмен»', tagline: 'Классика для делового подарка', price: shownPrice(60),
    items: ['Подарочный бокс с ложементом', 'Кожаный чехол для часов', 'Салфетка из микрофибры', 'Открытка с пожеланием'],
    dial: ['#2b2118', '#120d08'], accent: '#d4af6a', popular: true,
  },
  {
    id: 102, name: 'Набор «Дайвер»', tagline: 'Для активных и спортивных', price: shownPrice(75),
    items: ['Влагозащищённый бокс', 'Запасной каучуковый ремешок', 'Инструмент для смены ремешка', 'Фирменная наклейка'],
    dial: ['#0e2a1e', '#05130c'], accent: '#7fc97f',
  },
  {
    id: 103, name: 'Набор «Престиж»', tagline: 'Максимально презентабельно', price: shownPrice(120),
    items: ['Премиальный бокс из эко-кожи', 'Шкатулка-подставка для часов', 'Средство для чистки', 'Сертификат подлинности в рамке', 'Открытка + лента'],
    dial: ['#16213a', '#090d18'], accent: '#6ab3d4', popular: true,
  },
  {
    id: 104, name: 'Набор «Она»', tagline: 'Нежный подарок для неё', price: shownPrice(70),
    items: ['Подарочный бокс пастельных тонов', 'Мини-шкатулка для украшений', 'Открытка с пожеланием', 'Фирменная лента'],
    dial: ['#ece7dc', '#c4bca9'], accent: '#c98aa8',
  },
]

/* ============ КОРЗИНА И ЗАКАЗЫ С САЙТА (localStorage, без сервера) ============ */
export type CartItem = {
  productId: number
  qty: number
}

export type PaymentMethod = 'payme' | 'click' | 'cod'
export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  payme: 'Payme',
  click: 'Click',
  cod: 'Оплата при получении',
}

export type OrderStatus = 'новый' | 'оформлен'

export type OnlineOrder = {
  id: string
  createdAt: string          // ISO
  items: CartItem[]
  giftBox: boolean
  giftSetId: number | null
  payment: PaymentMethod
  customer: { name: string; phone: string; address: string; comment: string }
  itemsTotal: number         // сумма часов
  extrasTotal: number        // бокс + набор
  total: number
  status: OrderStatus
}

/* ============ Записи на ТО (клиент записывается с витрины) ============ */
export type BookingStatus = 'новая' | 'подтверждена' | 'отказано'
export type ServiceBooking = {
  id: string
  createdAt: string      // ISO
  name: string
  phone: string
  watch: string          // бренд / модель, свободный ввод
  year: number
  date: string           // YYYY-MM-DD — выбранный день
  status: BookingStatus
  rejectReason?: string  // причина отказа
}

/* Демо-записи на ТЕКУЩУЮ неделю (даты считаются от реальной даты).
   Статус «подтверждена» — чтобы график был заполнен, но счётчик НОВЫХ
   заявок стартовал с нуля; новые появляются только при реальной заявке. */
const _pad = (n: number) => String(n).padStart(2, '0')
function _weekDay(offset: number): string {
  const d = new Date()
  const wd = (d.getDay() + 6) % 7      // 0 = понедельник
  d.setDate(d.getDate() - wd + offset) // понедельник текущей недели + offset
  return `${d.getFullYear()}-${_pad(d.getMonth() + 1)}-${_pad(d.getDate())}`
}

export const serviceBookings: ServiceBooking[] = [
  { id: 'SB-9001', createdAt: _weekDay(0) + 'T09:10:00', name: 'Тимур Рахимов',      phone: '+998 97 401 77 02', watch: 'Tissot Seastar 1000',   year: 2024, date: _weekDay(0), status: 'подтверждена' },
  { id: 'SB-9002', createdAt: _weekDay(1) + 'T11:40:00', name: 'Дильноза Юсупова',   phone: '+998 93 220 18 44', watch: 'Longines HydroConquest', year: 2023, date: _weekDay(1), status: 'подтверждена' },
  { id: 'SB-9003', createdAt: _weekDay(2) + 'T13:05:00', name: 'Малика Ахмедова',    phone: '+998 90 555 90 31', watch: 'FC Classics',           year: 2022, date: _weekDay(2), status: 'подтверждена' },
  { id: 'SB-9004', createdAt: _weekDay(3) + 'T15:20:00', name: 'Нодира Салимова',    phone: '+998 99 812 40 19', watch: 'Longines Conquest V.H.P.', year: 2025, date: _weekDay(3), status: 'подтверждена' },
  { id: 'SB-9005', createdAt: _weekDay(4) + 'T10:30:00', name: 'Сардор Тошматов',    phone: '+998 91 733 55 80', watch: 'Alpina Startimer',      year: 2023, date: _weekDay(4), status: 'подтверждена' },
  { id: 'SB-9006', createdAt: _weekDay(5) + 'T16:15:00', name: 'Камола Нуриддинова', phone: '+998 95 640 12 97', watch: 'Orient Bambino', year: 2024, date: _weekDay(5), status: 'подтверждена' },
]
