import { currency } from '../money'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import WatchCard from '../components/WatchCard'
import { Style, STYLE_LABEL } from '../data/mock'
import { useShopProducts } from '../store/products'
import { useI18n } from '../i18n/engine'

type Wrist = 'any' | 'slim' | 'mid' | 'wide'
const WRIST_KEY: Record<Wrist, string> = {
  any: 'catalog.wristAny', slim: 'catalog.wristSlim', mid: 'catalog.wristMid', wide: 'catalog.wristWide',
}

type Avail = 'all' | 'in' | 'order'

export default function Catalog() {
  const { t, lang } = useI18n()
  const [sp] = useSearchParams()
  const [q, setQ] = useState('')
  const [selBrands, setSelBrands] = useState<string[]>([])
  const [gender, setGender] = useState<'все' | 'муж' | 'жен' | 'унисекс'>('все')
  const [styles, setStyles] = useState<Style[]>([])
  const [pMin, setPMin] = useState(''); const [pMax, setPMax] = useState('')
  const [wrist, setWrist] = useState<Wrist>('any')
  const [water300, setWater300] = useState(false)
  const [reserve60, setReserve60] = useState(false)
  const [sapphire, setSapphire] = useState(false)
  const [avail, setAvail] = useState<Avail>('all')
  const [movement, setMovement] = useState('')
  const [sort, setSort] = useState('pop')
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Применяем фильтры из URL (?brand=, ?cat=, ?style=, ?stock=, ?type=, ?movement=).
  // Работает и при переходе по тегу на уже открытый каталог.
  useEffect(() => {
    setQ(sp.get('q') ?? '')
    setSelBrands(sp.getAll('brand'))
    const st = sp.get('style') as Style | null
    setStyles(st && st in STYLE_LABEL ? [st] : [])
    const s = sp.get('stock')
    setAvail(s === 'in' ? 'in' : s === 'order' ? 'order' : 'all')
    setMovement(sp.get('movement') ?? '')
  }, [sp])

  // блокируем скролл фона, пока открыта мобильная панель фильтров
  useEffect(() => {
    document.body.classList.toggle('no-scroll', filtersOpen)
    return () => document.body.classList.remove('no-scroll')
  }, [filtersOpen])

  const shopProducts = useShopProducts()

  const list = useMemo(() => {
    let r = shopProducts.filter(p => {
      if (q && !(p.name + ' ' + p.brand).toLowerCase().includes(q.toLowerCase())) return false
      if (movement && p.movement !== movement) return false
      if (selBrands.length && !selBrands.includes(p.brand)) return false
      if (gender !== 'все' && p.gender !== gender) return false
      if (styles.length && !styles.includes(p.style)) return false
      if (pMin && p.price < +pMin) return false
      if (pMax && p.price > +pMax) return false
      if (wrist === 'slim' && p.diameter > 39) return false
      if (wrist === 'mid' && (p.diameter < 39 || p.diameter > 42)) return false
      if (wrist === 'wide' && p.diameter < 42) return false
      if (water300 && p.water < 300) return false
      if (reserve60 && p.reserve < 60) return false
      if (sapphire && p.glass !== 'сапфировое') return false
      if (avail === 'in' && !p.inStock) return false
      if (avail === 'order' && p.inStock) return false
      return true
    })
    if (sort === 'asc') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'desc') r = [...r].sort((a, b) => b.price - a.price)
    if (sort === 'dia') r = [...r].sort((a, b) => a.diameter - b.diameter)
    return r
  }, [shopProducts, q, movement, selBrands, gender, styles, pMin, pMax, wrist, water300, reserve60, sapphire, avail, sort])

  const brands = [...new Set(shopProducts.map(p => p.brand))].sort()
  const brandCount = (b: string) => shopProducts.filter(p => p.brand === b).length

  const reset = () => {
    setQ(''); setSelBrands([]); setGender('все'); setStyles([])
    setPMin(''); setPMax(''); setWrist('any'); setWater300(false); setReserve60(false); setSapphire(false)
    setAvail('all'); setMovement('')
  }

  // Активные фильтры-теги — снимаемые чипы над списком
  const genderKey = gender === 'муж' ? 'муж' : gender === 'жен' ? 'жен' : 'унисекс'
  const activeFilters: { label: string; clear: () => void }[] = []
  if (q) activeFilters.push({ label: `${t('catalog.filters')} ${q}`, clear: () => setQ('') })
  selBrands.forEach(b => activeFilters.push({ label: b, clear: () => setSelBrands(s => s.filter(x => x !== b)) }))
  styles.forEach(s => activeFilters.push({ label: t(`enum.style.${s}`), clear: () => setStyles(x => x.filter(y => y !== s)) }))
  if (movement) activeFilters.push({ label: t(`enum.movement.${movement}`), clear: () => setMovement('') })
  if (avail !== 'all') activeFilters.push({ label: avail === 'in' ? t('enum.stockIn') : t('enum.stockOrder'), clear: () => setAvail('all') })
  if (gender !== 'все') activeFilters.push({ label: t(`enum.genderFull.${genderKey}`), clear: () => setGender('все') })

  return (
    <>
      <section className="top">
        <h1 className="big">{t('catalog.titleA')} {t('catalog.titleEm')} {t('catalog.titleB')}</h1>
      </section>

      <div className="catalog">
        {/* мобильный бэкдроп */}
        {filtersOpen && <div className="filters-backdrop" onClick={() => setFiltersOpen(false)} />}

        {/* -------- ФИЛЬТРЫ -------- */}
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filters-m-head">
            <span>{t('catalog.filtersBtn')}</span>
            <button className="filters-close" aria-label={t('book.close')} onClick={() => setFiltersOpen(false)}>✕</button>
          </div>
          <input className="search-inp" aria-label={t('catalog.search')} placeholder={t('catalog.search')} value={q} onChange={e => setQ(e.target.value)} />

          <div className="fgroup">
            <h4>{t('catalog.wristTitle')}</h4>
            <select className="select" aria-label={t('catalog.wristTitle')} style={{ width: '100%' }} value={wrist} onChange={e => setWrist(e.target.value as Wrist)}>
              {(Object.keys(WRIST_KEY) as Wrist[]).map(w => <option key={w} value={w}>{t(WRIST_KEY[w])}</option>)}
            </select>
            <div className="muted" style={{ fontSize: '.875rem', marginTop: 10, lineHeight: 1.6 }}>
              {t('catalog.wristHint')}
            </div>
          </div>

          <div className="fgroup">
            <h4>{t('catalog.brandTitle')}</h4>
            {brands.map(b => (
              <label key={b} className="fitem">
                <input type="checkbox" checked={selBrands.includes(b)}
                  onChange={() => setSelBrands(s => (s.includes(b) ? s.filter(x => x !== b) : [...s, b]))} />
                {b}<span className="cnt">{brandCount(b)}</span>
              </label>
            ))}
          </div>

          <div className="fgroup">
            <h4>{t('catalog.styleTitle')}</h4>
            <div className="chips">
              {(Object.keys(STYLE_LABEL) as Style[]).map(s => (
                <button key={s} className={`chip ${styles.includes(s) ? 'on' : ''}`}
                  onClick={() => setStyles(x => (x.includes(s) ? x.filter(y => y !== s) : [...x, s]))}>
                  {t(`enum.style.${s}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="fgroup">
            <h4>{t('catalog.forWhomTitle')}</h4>
            <div className="chips">
              {(['все', 'муж', 'жен', 'унисекс'] as const).map(g => (
                <button key={g} className={`chip ${gender === g ? 'on' : ''}`} onClick={() => setGender(g)}>
                  {g === 'все' ? t('enum.genderAll') : t(`enum.genderFull.${g}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="fgroup">
            <h4>{t('catalog.priceTitle', { cur: currency(lang) })}</h4>
            <div className="range-row">
              <input type="number" aria-label={t('catalog.priceTitle', { cur: currency(lang) }) + ' ' + t('catalog.from')} placeholder={t('catalog.from')} value={pMin} onChange={e => setPMin(e.target.value)} />
              <span className="muted">—</span>
              <input type="number" aria-label={t('catalog.priceTitle', { cur: currency(lang) }) + ' ' + t('catalog.to')} placeholder={t('catalog.to')} value={pMax} onChange={e => setPMax(e.target.value)} />
            </div>
          </div>

          <div className="fgroup">
            <h4>{t('catalog.specialTitle')}</h4>
            <label className="fitem"><input type="checkbox" checked={water300} onChange={e => setWater300(e.target.checked)} />{t('catalog.fWater')}</label>
            <label className="fitem"><input type="checkbox" checked={reserve60} onChange={e => setReserve60(e.target.checked)} />{t('catalog.fReserve')}</label>
            <label className="fitem"><input type="checkbox" checked={sapphire} onChange={e => setSapphire(e.target.checked)} />{t('catalog.fSapphire')}</label>
            <label className="fitem"><input type="checkbox" checked={avail === 'in'} onChange={e => setAvail(e.target.checked ? 'in' : 'all')} />{t('catalog.fInStock')}</label>
          </div>

          <button className="reset-btn" onClick={reset}>{t('catalog.resetAll')}</button>

          {/* мобильная кнопка «Показать N» — закрывает панель */}
          <button className="filters-apply btn btn-gold" onClick={() => setFiltersOpen(false)}>{t('catalog.apply', { n: list.length })}</button>
        </aside>

        {/* -------- СПИСОК -------- */}
        <div>
          {/* мобильная кнопка открытия фильтров */}
          <button className="filters-toggle" onClick={() => setFiltersOpen(true)}>
            {t('catalog.filtersBtn')}{activeFilters.length > 0 && ` · ${activeFilters.length}`}
          </button>

          <div className="cat-top">
            <div className="muted" style={{ fontSize: '.875rem' }}>{t('catalog.found')} <b style={{ color: 'var(--gold2)' }}>{list.length}</b></div>
            <select className="select" aria-label={t('site.sort')} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="pop">{t('catalog.sortPop')}</option>
              <option value="asc">{t('catalog.sortAsc')}</option>
              <option value="desc">{t('catalog.sortDesc')}</option>
              <option value="dia">{t('catalog.sortDia')}</option>
            </select>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              <span className="muted" style={{ fontSize: '.875rem' }}>{t('catalog.filters')}</span>
              {activeFilters.map((f, i) => (
                <button key={i} className="afchip" onClick={f.clear}>{f.label} <span>✕</span></button>
              ))}
              <button className="reset-btn" style={{ marginLeft: 4 }} onClick={reset}>{t('catalog.clearAll')}</button>
            </div>
          )}

          {list.length === 0 && (
            <div className="empty">{t('catalog.empty')}</div>
          )}

          <div className="watches three">{list.map(p => <WatchCard key={p.id} p={p} />)}</div>
        </div>
      </div>
    </>
  )
}
