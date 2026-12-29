import { products } from './mock'

/* Демо-данные раздела сотрудников. Файл подключает только Admin.tsx,
   поэтому в публичную сборку он не попадает. */

/* ============ CRM: клиенты ============ */
export type Client = {
  id: number; name: string; phone: string
  level: 'Silver' | 'Gold' | 'Platinum'
  points: number; ltv: number; lastVisit: string
}

export const clients: Client[] = [
  { id: 1, name: 'Азиз Каримов',      phone: '+998 90 123 45 67', level: 'Gold',     points: 1240, ltv: 4150, lastVisit: 'сегодня' },
  { id: 2, name: 'Дильноза Юсупова',  phone: '+998 93 220 18 44', level: 'Platinum', points: 3820, ltv: 9600, lastVisit: 'вчера' },
  { id: 3, name: 'Тимур Рахимов',     phone: '+998 97 401 77 02', level: 'Silver',   points: 310,  ltv: 850,  lastVisit: '2 дня назад' },
  { id: 4, name: 'Малика Ахмедова',   phone: '+998 90 555 90 31', level: 'Gold',     points: 1780, ltv: 5200, lastVisit: 'сегодня' },
  { id: 5, name: 'Жасур Ибрагимов',   phone: '+998 94 118 23 65', level: 'Silver',   points: 150,  ltv: 500,  lastVisit: '5 дней назад' },
  { id: 6, name: 'Нодира Салимова',   phone: '+998 99 812 40 19', level: 'Gold',     points: 990,  ltv: 3300, lastVisit: 'вчера' },
  { id: 7, name: 'Сардор Тошматов',   phone: '+998 91 733 55 80', level: 'Silver',   points: 420,  ltv: 1300, lastVisit: '3 дня назад' },
  { id: 8, name: 'Камола Нуриддинова', phone: '+998 95 640 12 97', level: 'Platinum', points: 2650, ltv: 7450, lastVisit: 'сегодня' },
]

/* ============ CRM: интересы (кто что смотрел N раз) ============ */
export type Interest = { clientId: number; productId: number; views: number; lastSeen: string; discountSent: boolean }

export const interests: Interest[] = [
  { clientId: 1, productId: 2,  views: 6, lastSeen: '20 мин назад',  discountSent: false },
  { clientId: 4, productId: 13, views: 5, lastSeen: '1 час назад',   discountSent: false },
  { clientId: 6, productId: 1,  views: 3, lastSeen: 'вчера, 18:30',   discountSent: true },
]

/* ============ CRM: аналитика просмотров за 7 дней ============ */
export const views7d: { productId: number; views: number }[] = [
  { productId: 2,  views: 264 },
  { productId: 1,  views: 175 },
  { productId: 13, views: 118 },
]

export const dailyVisits = [
  { day: 'Чт', visits: 214 }, { day: 'Пт', visits: 268 }, { day: 'Сб', visits: 342 },
  { day: 'Вс', visits: 301 }, { day: 'Пн', visits: 190 }, { day: 'Вт', visits: 226 }, { day: 'Ср', visits: 254 },
]

/* ============ CRM: продажи (для отчёта и создания заказов) ============ */
export type Sale = {
  id: number
  date: string      // YYYY-MM-DD
  time: string      // HH:MM
  productId: number
  clientId: number
  discountPct: number
}

/**
 * История продаж с 1 января 2026 по сегодня (демо: 03.07.2026).
 * Генерация детерминированная (фиксированный seed) — при каждом запуске одни и те же данные.
 * Реалистичный разброс: есть дни без продаж, обычно 1–2, в выходные больше,
 * всплески в праздники (14 февраля, 8 марта, Навруз 21 марта).
 */
function genSales(): Sale[] {
  let seed = 20260703
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)]

  const ids = products.map(p => p.id)
  const out: Sale[] = []
  let id = 1

  const spikes: Record<string, number> = { '2026-02-14': 5, '2026-03-08': 9, '2026-03-21': 6 }

  const d = new Date(2026, 0, 1)
  const end = new Date(2026, 6, 2) // по 2 июля; 3 июля добавляем вручную ниже
  while (d <= end) {
    const date = `2026-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const weekend = d.getDay() === 0 || d.getDay() === 6
    let n: number
    if (spikes[date] !== undefined) n = spikes[date]
    else {
      const r = rnd()
      if (r < (weekend ? 0.12 : 0.30)) n = 0            // день без продаж
      else if (r < (weekend ? 0.45 : 0.68)) n = 1
      else if (r < (weekend ? 0.80 : 0.91)) n = 2
      else if (r < 0.97) n = 3
      else n = 4 + Math.floor(rnd() * 3)                 // редкий всплеск 4–6
    }
    for (let i = 0; i < n; i++) {
      out.push({
        id: id++, date,
        time: `${11 + Math.floor(rnd() * 10)}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}`,
        productId: pick(ids),
        clientId: 1 + Math.floor(rnd() * clients.length),
        discountPct: rnd() < 0.16 ? pick([5, 10, 15]) : 0,
      })
    }
    d.setDate(d.getDate() + 1)
  }

  // сегодняшний день — фиксированный, чтобы демо всегда открывалось с продажами
  out.push(
    { id: id++, date: '2026-07-03', time: '11:45', productId: 2,  clientId: 1, discountPct: 10 },
    { id: id++, date: '2026-07-03', time: '12:30', productId: 12, clientId: 5, discountPct: 0 },
    { id: id++, date: '2026-07-03', time: '18:20', productId: 3,  clientId: 4, discountPct: 0 },
  )
  return out.reverse()
}

export const salesMock: Sale[] = genSales()

/* PIN-код владельца для проведения скидки при продаже (демо) */
export const DISCOUNT_PIN = '2468'

/* ============ CRM: приближающееся ТО ============ */
export type ServiceDue = {
  id: number; clientId: number; model: string; serial: string
  purchased: string; due: string; daysLeft: number; reminded: boolean
}

export const serviceDue: ServiceDue[] = [
  { id: 1, clientId: 1, model: 'Tissot Seastar 1000',      serial: 'TS-2508-0341', purchased: '14.08.2025', due: '14.08.2026', daysLeft: 43, reminded: false },
  { id: 2, clientId: 2, model: 'FC Moonphase Limited',      serial: 'FC-2507-1102', purchased: '22.07.2025', due: '22.07.2026', daysLeft: 20, reminded: false },
  { id: 3, clientId: 4, model: 'Longines HydroConquest',    serial: 'LG-2509-0877', purchased: '03.09.2025', due: '03.09.2026', daysLeft: 63, reminded: true },
  { id: 4, clientId: 6, model: 'Alpina Startimer Pilot',    serial: 'AL-2508-0219', purchased: '29.08.2025', due: '29.08.2026', daysLeft: 58, reminded: false },
]
