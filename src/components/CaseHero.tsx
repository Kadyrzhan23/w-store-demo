import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import WatchVisual from './WatchVisual'
import Price from './Price'
import { Product } from '../data/mock'
import { useI18n } from '../i18n/engine'
import { DEMO_PRICE } from '../money'
import { tgLink } from '../contact'

/* Футляр: прокрутка даёт одно число --p от 0 до 1, от него зависят крышка и свет.
   Без анимации (reduced motion, низкий экран) крышка и лоток просто стоят друг под другом. */
export default function CaseHero({ watches }: { watches: Product[] }) {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const [live, setLive] = useState(false)

  useLayoutEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)')
    const set = () => setLive(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!live) { el.style.removeProperty('--p'); el.classList.remove('is-open'); return }
    let raf = 0
    const draw = () => {
      raf = 0
      const stage = el.firstElementChild as HTMLElement
      const run = el.offsetHeight - stage.offsetHeight
      const top = parseFloat(getComputedStyle(stage).top) || 0
      const p = Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / run))
      el.style.setProperty('--p', p.toFixed(4))
      el.classList.toggle('is-open', p > 0.55)
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask) }
  }, [live])

  /* с клавиатуры: фокус внутри лотка открывает футляр */
  const openOnFocus = () => {
    const el = ref.current
    if (!live || !el || el.classList.contains('is-open')) return
    const stage = el.firstElementChild as HTMLElement
    window.scrollTo(0, el.offsetTop + (el.offsetHeight - stage.offsetHeight) * 0.9)
  }

  return (
    <section className={`case ${live ? 'live' : ''}`} ref={ref}>
      <div className="case-stage">
        <div className="lid">
          <div className="lid-in">
            <div className="lid-text">
            <h1>{t('site.h1')}</h1>
            <p>{t(DEMO_PRICE === null ? 'site.lead' : 'site.leadDemo')}</p>
            <div className="lid-cta">
              <Link to="/catalog" className="btn btn-gold">{t('site.see')}</Link>
              <a href={tgLink(t('site.hello'))} target="_blank" rel="noreferrer" className="btn btn-line">{t('site.askTg')}</a>
            </div>
            {live && <span className="lid-hint">{t('site.hint')}</span>}
            </div>
            <div className="lid-photo"><WatchVisual product={watches[0]} eager sizes="(max-width: 760px) 100vw, 36vw" /></div>
          </div>
        </div>
        <div className="tray" onFocus={openOnFocus}>
          {watches.map((p, i) => (
            <Link key={p.id} to={`/product/${p.id}`} className="cell" style={{ '--i': i } as React.CSSProperties}>
              <WatchVisual product={p} eager={i < 4} sizes="(max-width: 700px) 50vw, 25vw" />
              <span className="cell-cap"><span>{p.name}</span><Price p={p} /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
