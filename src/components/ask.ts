import { Product } from '../data/mock'
import { effectivePrice } from '../store/products'
import { useI18n } from '../i18n/engine'
import { DEMO_PRICE, money } from '../money'
import { tgLink } from '../contact'

/* Ссылка на чат с уже написанным вопросом про конкретные часы */
export function useAsk() {
  const { t, lang } = useI18n()
  return (p: Product) => tgLink(t(DEMO_PRICE === null ? 'site.askText' : 'site.askDemo', { name: p.name, price: money(effectivePrice(p), lang) }))
}
