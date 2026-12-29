import { Product } from '../data/mock'
import photos from '../data/photos.json'
import { useI18n } from '../i18n/engine'

/* Фото часов. Файлы готовит `npm run photos` (см. photos-source/README.md).
   Пока снимка нет, показываем размер корпуса, а не чужое фото или рисунок. */
const MAP = photos as Record<string, { widths: number[] }[]>
export const photoCount = (id: number) => MAP[id]?.length ?? 0
export const photoSrc = (id: number, n: number, w: number) => `./photos/${id}-${n + 1}-${w}.jpg`

type Props = { product: Product; n?: number; sizes?: string; eager?: boolean; className?: string }

export default function WatchVisual({ product, n = 0, sizes = '(max-width: 700px) 100vw, 33vw', eager = false, className = '' }: Props) {
  const { t } = useI18n()
  const shot = MAP[product.id]?.[n]
  if (!shot) {
    return (
      <span className={`shot shot-empty ${className}`}>
        <b>{product.diameter.toLocaleString('ru-RU')}</b>
        <small>{t('units.mm')}</small>
        <i>{t('site.noPhoto')}</i>
      </span>
    )
  }
  const big = shot.widths[shot.widths.length - 1]
  return (
    <img
      className={`shot ${className}`}
      src={photoSrc(product.id, n, big)}
      srcSet={shot.widths.map(w => `${photoSrc(product.id, n, w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={600} height={800}
      alt={product.name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
