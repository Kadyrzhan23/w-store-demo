/* ============ Интеграция с Telegram Mini App ============
   Работает, если сайт открыт внутри Telegram (webview).
   Токен бота здесь НЕ нужен — только на бэкенде для проверки подписи initData. */

type TgUser = { id: number; first_name?: string; last_name?: string; username?: string; language_code?: string }

type TgWebApp = {
  ready: () => void
  expand: () => void
  initData?: string
  initDataUnsafe?: { user?: TgUser }
  colorScheme?: 'light' | 'dark'
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp }
  }
}

export const tg = (): TgWebApp | undefined => window.Telegram?.WebApp

/** Запущены ли мы внутри Telegram (есть подписанные initData). */
export const isTelegram = (): boolean => !!tg()?.initData

/** Имя пользователя из Telegram (для автозаполнения; без проверки подписи). */
export const telegramUserName = (): string | null => {
  const u = tg()?.initDataUnsafe?.user
  if (!u?.first_name) return null
  return [u.first_name, u.last_name].filter(Boolean).join(' ')
}

/* Скрипт Telegram грузим только внутри Telegram: обычному посетителю он не нужен. */
const inTelegram = () =>
  /tgWebApp/.test(location.hash + location.search) || 'TelegramWebviewProxy' in window || !!sessionStorage.getItem('__telegram__initParams')

/** Разворачивает Mini App. Возвращает true, если сайт открыт внутри Telegram. */
export function initTelegram(): Promise<boolean> {
  if (!inTelegram()) return Promise.resolve(false)
  return new Promise(done => {
    const s = document.createElement('script')
    s.src = 'https://telegram.org/js/telegram-web-app.js'
    s.onerror = () => done(false)
    s.onload = () => {
      try {
        const wa = tg()
        wa?.ready()
        wa?.expand()
        wa?.setHeaderColor?.('#2b1a14')
        wa?.setBackgroundColor?.('#d9d8d2')
      } catch { /* старый клиент Telegram */ }
      done(isTelegram())
    }
    document.head.append(s)
  })
}
