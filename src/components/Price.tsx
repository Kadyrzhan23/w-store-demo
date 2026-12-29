import { Product } from '../data/mock'
import { useI18n } from '../i18n/engine'
import { money } from '../money'
import { effectivePrice } from '../store/products'


export default function Price({ p }: { p: Product }) {
  const { lang } = useI18n()
  return (
    <span className="price">
      {p.discount > 0 && <s>{money(p.price, lang)}</s>}
      {money(effectivePrice(p), lang)}
    </span>
  )
}
