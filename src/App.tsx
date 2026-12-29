import { createContext, lazy, Suspense, useContext, useEffect, useState } from 'react'
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Product from './pages/Product'
import GiftSets from './pages/GiftSets'
import Cart from './pages/Cart'
import Account from './pages/Account'
import Loyalty from './pages/Loyalty'
import WishlistPage from './pages/Wishlist'
import Passport from './pages/Passport'
import { CartProvider, useCart } from './store/cart'
import { WishlistProvider, useWishlist } from './store/wishlist'
import { I18nProvider, LANGS, useI18n } from './i18n/engine'
import { initTelegram } from './telegram'
import { CHANNEL, INSTAGRAM, MAP_URL, PHONE, PHONE_LABEL, tgLink } from './contact'
import { DEMO_PRICE } from './money'
import { onToast, toast, ToastMsg } from './toast'

/* Раздел сотрудников работает только при запуске на своём компьютере (npm run dev).
   В публичную сборку его код и данные не попадают. */
const Admin = import.meta.env.DEV ? lazy(() => import('./pages/Admin')) : null
const ProductEdit = import.meta.env.DEV ? lazy(() => import('./pages/ProductEdit')) : null

/* ---------- auth (демо) ---------- */
const AuthCtx = createContext<{ authed: boolean; toggle: () => void }>({ authed: false, toggle: () => {} })
export const useAuth = () => useContext(AuthCtx)

/* ---------- сброс скролла наверх при смене страницы ---------- */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/* ---------- строка «демо-версия»: стоит над шапкой и уезжает при прокрутке ---------- */
function DemoBar() {
  const { t } = useI18n()
  return <div className="demo-bar" role="note">{t('site.demo')}</div>
}

/* ---------- toast host ---------- */
function ToastHost() {
  const [msg, setMsg] = useState<ToastMsg | null>(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    onToast(t => {
      setMsg(t)
      setShow(true)
      clearTimeout(timer)
      timer = setTimeout(() => setShow(false), 5600)
    })
  }, [])
  if (!msg) return null
  return (
    <div role="status" className={`toast ${show ? 'show' : ''}`}>
      <div className="t-body">
        <div className="t-title">{msg.title}</div>
        <div className="t-text">{msg.text}</div>
      </div>
    </div>
  )
}

const LINKS = [
  { to: '/catalog', key: 'nav.catalog' },
  { to: '/gift-sets', key: 'nav.gifts' },
  { to: '/loyalty', key: 'footer.loyalty' },
  { to: '/account', key: 'nav.account' },
]

function Langs() {
  const { lang, setLang } = useI18n()
  return (
    <div className="langs">
      {LANGS.map(l => <button key={l.id} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>{l.label}</button>)}
    </div>
  )
}

function Header() {
  const { authed, toggle } = useAuth()
  const { count } = useCart()
  const { count: wishCount } = useWishlist()
  const { t } = useI18n()
  const links = LINKS.filter(l => authed || l.to !== '/account')
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const login = <button className="hdr-login" onClick={toggle}>{authed ? t('site.logout') : t('common.login')}</button>
  return (
    <header className="hdr">
      <div className="hdr-in">
        <NavLink to="/" className="logo">CHASI.UZ</NavLink>
        <nav className="nav">{links.map(l => <NavLink key={l.to} to={l.to}>{t(l.key)}</NavLink>)}</nav>
        <div className="hdr-right">
          <Langs />
          {login}
          <NavLink to="/wishlist" className="hdr-ico" aria-label={t('wish.label')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.7-9.2C.9 8.5 2.2 5.4 5.2 5c1.9-.2 3.5.9 4.3 2.3L12 10l2.5-2.7C15.3 5.9 16.9 4.8 18.8 5c3 .4 4.3 3.5 2.9 6.3-2.2 4.5-9.7 9.2-9.7 9.2Z" /></svg>
            {wishCount > 0 && <span>{wishCount}</span>}
          </NavLink>
          <NavLink to="/cart" className="hdr-ico" aria-label={t('common.cartTitle')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4.5 7.5h15l-1.2 12.6H5.7L4.5 7.5ZM8.6 7.5V6.4a3.4 3.4 0 0 1 6.8 0v1.1" /></svg>
            {count > 0 && <span>{count}</span>}
          </NavLink>
          <a className="hdr-tel" href={`tel:${PHONE}`}>{PHONE_LABEL}</a>
          <button className="burger" aria-expanded={open} aria-controls="mmenu" onClick={() => setOpen(o => !o)}>{open ? t('book.close') : t('site.menu')}</button>
        </div>
      </div>
      <nav id="mmenu" className="mmenu" hidden={!open}>
        {links.map(l => <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}>{t(l.key)}</NavLink>)}
        <div className="mmenu-foot"><Langs />{login}</div>
      </nav>
    </header>
  )
}

function Footer() {
  const { t } = useI18n()
  return (
    <footer>
      <div className="foot-grid">
        <div>
          <span className="logo">CHASI.UZ</span>
          <p>{t('footer.blurb')}</p>
        </div>
        <div>
          <h4>{t('footer.shop')}</h4>
          <p>{t('footer.addr1')}<br />{t('footer.addr2')}<br />{t('footer.hours')}</p>
        </div>
        <div>
          <h4>{t('footer.contact')}</h4>
          <a href={`tel:${PHONE}`}>{PHONE_LABEL}</a>
          <a href={CHANNEL} target="_blank" rel="noreferrer">{t('site.channel')}</a>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <div className="foot-bottom"><span>{t('footer.copyright')}</span>{DEMO_PRICE === null && <span>{t('footer.payments')}</span>}</div>
    </footer>
  )
}

/* ---------- нижняя панель на телефоне ---------- */
function CallBar() {
  const { t } = useI18n()
  return (
    <div className="callbar">
      <a href={`tel:${PHONE}`}>{t('site.call')}</a>
      <a href={tgLink(t('site.hello'))} target="_blank" rel="noreferrer">Telegram</a>
      <a href={MAP_URL} target="_blank" rel="noreferrer">{t('site.address')}</a>
    </div>
  )
}

export default function App() {
  const [authed, setAuthed] = useState(false)

  // Внутри Telegram: разворачиваем приложение и входим автоматически
  useEffect(() => { initTelegram().then(inside => { if (inside) setAuthed(true) }) }, [])

  const toggle = () => {
    const next = !authed
    setAuthed(next)
    toast(next
      ? { kind: 'gold', title: 'Добро пожаловать, Азиз!', text: 'Теперь за покупки начисляются баллы.' }
      : { kind: 'gold', title: 'Вы вышли', text: 'Каталог и цены по-прежнему доступны.' })
  }
  return (
    <AuthCtx.Provider value={{ authed, toggle }}>
      <I18nProvider>
      <HashRouter>
        <CartProvider>
        <WishlistProvider>
        <ScrollToTop />
        <div className={authed ? 'authed' : ''}>
          <DemoBar />
          <Header />
          <div className="page">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/product/:id" element={<Product />} />
              <Route path="/gift-sets" element={<GiftSets />} />
              <Route path="/loyalty" element={<Loyalty />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/account" element={<Account />} />
              {Admin && <Route path="/admin" element={<Suspense><Admin /></Suspense>} />}
              {ProductEdit && <Route path="/admin/product/:id" element={<Suspense><ProductEdit /></Suspense>} />}
              <Route path="/passport/:serial" element={<Passport />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
          </div>
          <CallBar />
          <ToastHost />
        </div>
        </WishlistProvider>
        </CartProvider>
      </HashRouter>
      </I18nProvider>
    </AuthCtx.Provider>
  )
}
