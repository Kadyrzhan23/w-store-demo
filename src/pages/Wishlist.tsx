import { Link } from 'react-router-dom'
import WatchCard from '../components/WatchCard'
import { useShopProducts } from '../store/products'
import { useWishlist } from '../store/wishlist'
import { useI18n } from '../i18n/engine'

export default function Wishlist() {
  const { t } = useI18n()
  const { ids, remove } = useWishlist()
  const shop = useShopProducts()
  const items = ids.flatMap(id => shop.filter(p => p.id === id))

  return (
    <section className="band linen">
      <h1 className="big">{items.length ? t('wish.label') : t('wish.empty')}</h1>
      {items.length
        ? <div className="watches three">{items.map(p => <WatchCard key={p.id} p={p} onRemove={() => remove(p.id)} />)}</div>
        : <><p className="lead">{t('wish.emptyText')}</p><Link className="btn btn-gold" to="/catalog">{t('wish.toCatalog')}</Link></>}
    </section>
  )
}
