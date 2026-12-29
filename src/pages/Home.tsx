import { Link } from 'react-router-dom'
import CaseHero from '../components/CaseHero'
import WatchCard from '../components/WatchCard'
import WatchVisual, { photoCount } from '../components/WatchVisual'
import Price from '../components/Price'
import ServiceBooking from '../components/ServiceBooking'
import { useAsk } from '../components/ask'
import { useShopProducts } from '../store/products'
import { useI18n } from '../i18n/engine'
import { MAP_URL, PHONE, PHONE_LABEL } from '../contact'

const FEATURED = [2, 3, 14, 17]
const CLOSE_UP = 17

export default function Home() {
  const { t } = useI18n()
  const ask = useAsk()
  const shop = useShopProducts()
  const featured = FEATURED.flatMap(id => shop.filter(p => p.id === id))
  const one = shop.find(p => p.id === CLOSE_UP) ?? shop[0]

  return (
    <>
      <CaseHero watches={shop.slice(0, 8)} />

      <section className="band linen">
        <div className="head">
          <h2>{t('site.pickTitle')}</h2>
          <Link to="/catalog" className="more">{t('site.all', { n: shop.length })}</Link>
        </div>
        <div className="watches">{featured.map(p => <WatchCard key={p.id} p={p} />)}</div>
      </section>

      <section className="band walnut closeup">
        <div className="closeup-photo"><WatchVisual product={one} n={photoCount(one.id) > 1 ? 1 : 0} sizes="(max-width: 900px) 100vw, 40vw" /></div>
        <div>
          <h2>{one.name}</h2>
          <dl className="facts">
            <div><dt>{t('product.sReserve')}</dt><dd>{one.reserve} {t('units.h')}</dd></div>
            <div><dt>{t('product.sWater')}</dt><dd>{one.water} {t('units.m')}</dd></div>
            <div><dt>{t('product.sDiameter')}</dt><dd>{one.diameter} {t('units.mm')}</dd></div>
          </dl>
          <div className="closeup-row">
            <Price p={one} />
            <a className="btn btn-gold" href={ask(one)} target="_blank" rel="noreferrer">{t('site.askTg')}</a>
            <Link className="btn btn-line" to={`/product/${one.id}`}>{t('site.details')}</Link>
          </div>
        </div>
      </section>

      <section className="band white">
        <h2>{t('site.afterTitle')}</h2>
        <div className="after">
          <div><h3>{t('home.svc1t')}</h3><p>{t('home.svc1d')}</p></div>
          <div><h3>{t('home.svc2t')}</h3><p>{t('home.svc2d')}</p></div>
          <div><h3>{t('home.svc4t')}</h3><p>{t('home.svc4d')}</p><Link to="/loyalty" className="more">{t('footer.loyalty')}</Link></div>
        </div>
      </section>

      <section className="band linen"><ServiceBooking /></section>

      <section className="band walnut founder">
        <blockquote>{t('home.founderQuote')}</blockquote>
        <div><p>{t('home.founderText')}</p><p className="sign">{t('site.founderSign')}</p></div>
      </section>

      <section className="band linen visit">
        <h2>{t('site.visitTitle')}</h2>
        <div>
          <p>{t('footer.addr1')}<br />{t('footer.addr2')}<br />{t('footer.hours')}</p>
          <div className="lid-cta">
            <a className="btn btn-ghost" href={MAP_URL} target="_blank" rel="noreferrer">{t('site.route')}</a>
            <a className="btn btn-ghost" href={`tel:${PHONE}`}>{PHONE_LABEL}</a>
          </div>
        </div>
      </section>
    </>
  )
}
