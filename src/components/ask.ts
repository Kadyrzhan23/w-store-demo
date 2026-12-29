import { Product } from '../data/mock'
import { effectivePrice } from '../store/products'
import { useI18n } from '../i18n/engine'
import { money } from '../money'
import { tgLink } from '../contact'

/* Ссылка на чат с уже написанным вопросом про конкретные часы */
export function useAsk() {
  const { t, lang } = useI18n()
  return (p: Product) => tgLink(t('site.askText', { name: p.name, price: money(effectivePrice(p), lang) }))
}
