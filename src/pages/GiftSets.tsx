import { money } from '../money'
import { useNavigate } from 'react-router-dom'
import { giftSets, GIFT_BOX } from '../data/mock'
import { useCart } from '../store/cart'
import { useI18n } from '../i18n/engine'
import { giftSetText } from '../i18n/giftsets'
import { toast } from '../toast'

export default function GiftSets() {
  const navigate = useNavigate()
  const { t, lang } = useI18n()
  const { giftSetId, setGiftSetId, count } = useCart()

  const choose = (id: number, name: string) => {
    setGiftSetId(id)
    toast({
      kind: 'gold',
      title: 'Набор выбран ',
      text: `«${name}» добавится к заказу при оформлении. ${count > 0 ? 'Перейдите в корзину, чтобы завершить.' : 'Добавьте часы в корзину — набор уже закреплён.'}`,
    })
  }

  return (
    <>
      <section style={{ padding: '50px var(--pad) 10px' }}>
        <span className="sec-label">{t('gift.label')}</span>
        <h1 className="big" style={{ fontSize: 'clamp(2.4rem,4.5vw,4rem)' }}>{t('gift.titleA')} <em>{t('gift.titleEm')}</em></h1>
        <p className="muted" style={{ maxWidth: 640, marginTop: 16, lineHeight: 1.7, fontWeight: 400 }}>
          {t('gift.intro', { price: money(GIFT_BOX.price, lang) })}
        </p>
      </section>

      <section style={{ padding: '20px var(--pad) 60px' }}>
        <div className="gifts">
          {giftSets.map(g => {
            const active = giftSetId === g.id
            const gt = giftSetText(lang, g.id, { name: g.name, tagline: g.tagline, items: g.items })
            return (
              <div key={g.id} className={`gift-card ${active ? 'on' : ''}`}>
                {/* рисунок набора (blender-hero/gift-boxes), а не фото товара. Настоящие снимки класть в public/gifts */}
                <div className="gift-photo">
                  <img src={`./gifts/box-${g.id}-1200.jpg`} srcSet={`./gifts/box-${g.id}-640.jpg 640w, ./gifts/box-${g.id}-1200.jpg 1200w`} sizes="(max-width: 1000px) 100vw, 30vw" width={1200} height={800} alt="" loading="lazy" decoding="async" />
                  {(active || g.popular) && <span>{active ? t('gift.chosen') : t('gift.popular')}</span>}
                </div>
                <h2>{gt.name}</h2>
                <div className="cat">{gt.tagline}</div>
                <ul className="gift-items">
                  {gt.items.map(it => <li key={it}>{it}</li>)}
                </ul>
                <div className="gift-row">
                  <div className="price">+{money(g.price, lang)}</div>
                  {active ? (
                    <button className="btn btn-ghost" onClick={() => setGiftSetId(null)}>{t('gift.remove')}</button>
                  ) : (
                    <button className="btn btn-ghost" onClick={() => choose(g.id, gt.name)}>{t('gift.choose')}</button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="panel" style={{ marginTop: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>{t('gift.howTitle')}</h3>
            <div className="muted" style={{ fontSize: '.875rem', fontWeight: 400, maxWidth: 520, lineHeight: 1.7 }}>
              {t('gift.howText')}
            </div>
          </div>
          <div className="product-actions">
            <button className="btn btn-ghost" onClick={() => navigate('/catalog')}>{t('gift.toWatches')}</button>
            {count > 0 && <button className="btn btn-gold" onClick={() => navigate('/cart')}>{t('gift.toCart', { n: count })}</button>}
          </div>
        </div>
      </section>
    </>
  )
}
