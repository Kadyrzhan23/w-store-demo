import type { Lang } from './i18n/engine'

/* Условная цена, пока сайт работает как демо: одна на все часы, наборы и бокс.
   null вернёт настоящие цены в долларах из data/mock.ts. */
export const DEMO_PRICE: number | null = 1000

const SUM: Record<Lang, string> = { ru: 'сум', uz: 'soʻm', en: 'UZS' }
export const currency = (lang: Lang = 'ru') => (DEMO_PRICE === null ? '$' : SUM[lang])
export const money = (n: number, lang: Lang = 'ru') => `${n.toLocaleString('ru-RU')} ${currency(lang)}`
export const shownPrice = (real: number) => DEMO_PRICE ?? real
