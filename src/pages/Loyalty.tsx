import { Link } from 'react-router-dom'
import { EARN_RULES, SPEND_ITEMS, SPEND_RULES, TIERS, WARRANTY_SERVICE } from '../data/loyalty'
import { useLoyaltyText } from '../i18n/loyalty'

export default function Loyalty() {
  const tr = useLoyaltyText()
  return (
    <>
      <section className="band linen">
        <h1 className="big">{tr('Баллы CHASI.UZ')}</h1>
        <p className="lead">{tr('Копите баллы с каждой покупки и меняйте их на сервис, аксессуары и подарочные наборы.')}</p>
        <p className="lead">{tr('Курс: 100 баллов = $1. За каждый $1 покупки начисляем 3 балла.')} {tr('Баллы начисляются только с покупок по полной цене, без скидки.')}</p>
        <Link className="btn btn-gold" to="/catalog">{tr('В каталог')}</Link>
      </section>

      <section className="band white">
        <h2>{tr('За что начисляются баллы')}</h2>
        <dl className="rows">
          {EARN_RULES.map(r => (
            <div key={r.title}><dt>{tr(r.title)}{r.note && <small>{tr(r.note)}</small>}</dt><dd>{tr(r.value)}</dd></div>
          ))}
        </dl>
      </section>

      <section className="band linen">
        <h2>{tr('На что можно обменять баллы')}</h2>
        <p className="lead">{tr('Баллами оплачиваются услуги и аксессуары, но не сами часы.')}</p>
        <dl className="rows">
          {SPEND_ITEMS.map(s => (
            <div key={s.title}><dt>{tr(s.title)}<small>≈ ${s.usd}</small></dt><dd>{s.cost.toLocaleString('ru-RU')} {tr('баллов')}</dd></div>
          ))}
        </dl>
      </section>

      <section className="band walnut">
        <div className="after tiers">
          {TIERS.map(tier => (
            <div key={tier.id}>
              <h2>{tier.id}</h2>
              <p>{tr(tier.threshold)}</p>
              <ul>{tier.perks.map(p => <li key={p}>{tr(p)}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="band linen visit">
        <div>
          <h2>{tr('Бесплатное ТО по гарантии')}</h2>
          <p className="lead">{tr('Это отдельный бонус покупки, не за баллы. Зависит от срока гарантии на ваши часы.')}</p>
          <ul className="plain">{WARRANTY_SERVICE.map(w => <li key={w.years}>{tr(w.text)}</li>)}</ul>
        </div>
        <div>
          <h3>{tr('Правила и ограничения')}</h3>
          <ul className="plain">{SPEND_RULES.map(r => <li key={r}>{tr(r)}</li>)}</ul>
        </div>
      </section>
    </>
  )
}
