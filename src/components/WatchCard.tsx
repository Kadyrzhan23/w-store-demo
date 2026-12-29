import { Link } from 'react-router-dom'
import WatchVisual from './WatchVisual'
import Price from './Price'
import { Product } from '../data/mock'
import { isLowStock } from '../store/products'
import { useI18n } from '../i18n/engine'
import { useAsk } from './ask'

export default function WatchCard({ p, onRemove }: { p: Product; onRemove?: () => void }) {
  const { t } = useI18n()
  const ask = useAsk()
  const stock = !p.inStock ? t('enum.stockOrder') : isLowStock(p) ? t('enum.stockLeft', { n: p.stock }) : t('enum.stockIn')
  return (
    <article className="wcard">
      <Link to={`/product/${p.id}`} className="wcard-photo" tabIndex={-1} aria-hidden="true"><WatchVisual product={p} /></Link>
      <div className="wcard-body">
        <div className="wcard-meta">{t(`enum.style.${p.style}`)}, {stock}</div>
        <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
        <div className="wcard-spec">{p.diameter.toLocaleString('ru-RU')} {t('units.mm')}, {t(`enum.movement.${p.movement}`)}, {p.water} {t('units.m')}</div>
        <div className="wcard-row">
          <Price p={p} />
          <a className="ask" href={ask(p)} target="_blank" rel="noreferrer" aria-label={`${t('site.ask')}: ${p.name}`}>{t('site.ask')}</a>
        </div>
        {onRemove && <button className="link-del" onClick={onRemove}>{t('wish.remove')}</button>}
      </div>
    </article>
  )
}
