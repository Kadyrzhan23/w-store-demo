/* Контакты магазина в одном месте. @chasiuz — канал, писать туда нельзя,
   поэтому сообщения идут в чат по номеру магазина. */
/* Адрес сайта: нужен для превью ссылок. При подключении домена поменять здесь. */
export const SITE = 'https://kadyrzhan23.github.io/w-store-demo/'

export const PHONE = '+998909030004'
export const PHONE_LABEL = '+998 90 903 00 04'
export const CHANNEL = 'https://t.me/chasiuz'
export const INSTAGRAM = 'https://www.instagram.com/chasi.uz3/'
export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Ташкент, улица Мирабад, 12')
export const tgLink = (text: string) => `https://t.me/${PHONE}?text=${encodeURIComponent(text)}`
export const openTg = (text: string) => { window.open(tgLink(text), '_blank', 'noopener') }
