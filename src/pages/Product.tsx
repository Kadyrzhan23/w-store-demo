import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import WatchVisual, { photoCount } from '../components/WatchVisual'
import WatchCard from '../components/WatchCard'
import Price from '../components/Price'
import EarnBadge from '../components/EarnBadge'
import WishBtn from '../components/WishBtn'
import { useAsk } from '../components/ask'
import { useCart } from '../store/cart'
import { isLowStock, useShopProducts } from '../store/products'
import { catalogLink, relatedProducts } from '../store/tags'
import { useI18n } from '../i18n/engine'

export default function Product() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { add, items } = useCart()
  const { t } = useI18n()
  const ask = useAsk()
  const shop = useShopProducts()
  const p = shop.find(x => x.id === Number(id))
  const [shot, setShot] = useState(0)

  useEffect(() => {
    setShot(0)
    if (p) document.title = `${p.name} · CHASI.UZ`
    return () => { document.title = 'CHASI.UZ · Оригинальные часы в Ташкенте' }
  }, [id, p?.name])

  if (!p) {
    return (
      <section className="band linen">
        <h1 className="big">{t('product.notFound')}</h1>
        <p className="lead">{t('product.notFoundText')}</p>
        <Link className="btn btn-gold" to="/catalog">{t('product.toCatalog')}</Link>
      </section>
    )
  }

  const inCart = items.find(i => i.productId === p.id)?.qty ?? 0
  const shots = photoCount(p.id)
  const related = relatedProducts(p, shop, 3)
  const water = p.water >= 200 ? t('product.waterSwim') : p.water >= 100 ? t('product.waterSplash') : t('product.waterRain')
  const stock = !p.inStock ? t('enum.stockOrder') : isLowStock(p) ? t('enum.stockLeft', { n: p.stock }) : t('enum.stockIn')
  const specs: [string, string][] = [
    [t('product.sMovement'), t(`enum.movement.${p.movement}`)],
    [t('product.sReserve'), p.reserve > 0 ? t('product.reserveVal', { n: p.reserve }) : t('product.reserveQuartz')],
    [t('product.sWater'), `${p.water} ${t('units.m')}, ${water}`],
    [t('product.sGlass'), t(`enum.glassFull.${p.glass}`)],
    [t('product.sDiameter'), `${p.diameter.toLocaleString('ru-RU')} ${t('units.mm')}`],
    [t('product.sStyle'), t(`enum.style.${p.style}`)],
    [t('product.sFor'), t(`enum.genderFull.${p.gender}`)],
    [t('product.sWarranty'), t('product.warrantyVal')],
  ]

  return (
    <>
      <section className="band linen pd">
        <div className="pd-media">
          <WatchVisual product={p} n={shot} eager sizes="(max-width: 900px) 100vw, 45vw" />
          {shots > 1 && (
            <div className="pd-thumbs">
              {Array.from({ length: shots }, (_, i) => (
                <button key={i} aria-label={t('site.photo', { n: i + 1 })} aria-pressed={i === shot} onClick={() => setShot(i)}>
                  <WatchVisual product={p} n={i} sizes="90px" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pd-info">
          <Link to={catalogLink({ brand: p.brand })} className="more">{t('product.allBrand', { brand: p.brand })}</Link>
          <h1 className="big">{p.name}</h1>
          <p className="pd-stock">{stock}</p>
          <Price p={p} />
          <EarnBadge product={p} variant="page" />
          <div className="pd-cta">
            <a className="btn btn-gold" href={ask(p)} target="_blank" rel="noreferrer">{t('site.askTg')}</a>
            {p.inStock && (
              <button className="btn btn-ghost" onClick={() => (inCart ? navigate('/cart') : add(p.id))}>
                {inCart ? t('common.goToCart') : t('common.addToCart')}
              </button>
            )}
            <WishBtn id={p.id} name={p.name} />
          </div>
          <table className="spec-table"><tbody>
            {specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
          </tbody></table>
          <p className="pd-note">{t('product.note')} <Link to="/gift-sets">{t('product.noteLink')}</Link>.</p>
        </div>
      </section>
      {related.length > 0 && (
        <section className="band white">
          <h2>{t('product.similarTitle')}</h2>
          <div className="watches three">{related.map(r => <WatchCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </>
  )
}
