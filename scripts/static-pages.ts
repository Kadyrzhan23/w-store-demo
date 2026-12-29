import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { products } from '../src/data/mock'
import { DEMO_PRICE, money } from '../src/money'
import { PHONE, PHONE_LABEL, SITE, tgLink } from '../src/contact'

/* Готовая страница на каждые часы (dist/watch/*.html): её видят поисковики
   и люди без JavaScript. Данные те же, что у каталога. */
const list = products.filter(p => p.category === 'original')
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/* пока цены условные, поисковикам и в превью их не показываем */
const price = (p: { price: number }) => (DEMO_PRICE === null ? money(p.price) : 'Цена и наличие в Telegram')
const question = (p: { name: string; price: number }) => DEMO_PRICE === null
  ? `Здравствуйте! Интересуют часы ${p.name}, ${money(p.price)}. Они в наличии?`
  : `Здравствуйте! Интересуют часы ${p.name}. Сколько они стоят и есть ли в наличии?`

const page = (p: (typeof list)[number], photo: string, og: string) => `<!DOCTYPE html>
<html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} · CHASI.UZ, Ташкент</title>
<meta name="description" content="${p.name}: ${p.diameter} мм, ${p.movement}, ${p.water} м, стекло ${p.glass}. ${price(p)}. Магазин CHASI.UZ, Ташкент, улица Мирабад, 12.">
<meta property="og:type" content="website"><meta property="og:site_name" content="CHASI.UZ"><meta property="og:title" content="${p.name}"><meta property="og:description" content="${p.diameter} мм, ${p.movement}, ${p.water} м. ${price(p)}."><meta property="og:url" content="${SITE}watch/${slug(p.name)}.html"><meta property="og:image" content="${SITE}${og}">
<style>body{margin:0;background:#fff;color:#0e1a30;font:18px/1.5 Arial,sans-serif}header{border-bottom:1px solid #dcdfe4;padding:18px 5vw}header a{color:#0e1a30;font-weight:700;text-decoration:none}main{max-width:760px;padding:32px 5vw 64px}h1{font-size:2.4rem;line-height:1.05;margin:0 0 12px}img{width:100%;max-width:420px;height:auto}.p{font-size:2rem;font-weight:700}dl{display:grid;grid-template-columns:auto 1fr;gap:8px 24px}dd{margin:0}.b{display:inline-block;background:#0e1a30;color:#fff;padding:14px 22px;text-decoration:none;font-weight:700}main a{color:inherit}main .b{color:#fff}</style></head>
<body><header><a href="../index.html">CHASI.UZ</a></header><main><h1>${p.name}</h1>${photo}
<p class="p">${price(p)}</p>
<dl><dt>Бренд</dt><dd>${p.brand}</dd><dt>Диаметр</dt><dd>${p.diameter} мм</dd><dt>Механизм</dt><dd>${p.movement}</dd>${p.reserve ? `<dt>Запас хода</dt><dd>до ${p.reserve} ч</dd>` : ''}<dt>Водозащита</dt><dd>${p.water} м</dd><dt>Стекло</dt><dd>${p.glass}</dd></dl>
<p><a class="b" href="${tgLink(question(p))}">Написать в Telegram</a></p>
<p><a href="tel:${PHONE}">${PHONE_LABEL}</a>, Ташкент, улица Мирабад, 12</p>
<p><a href="../index.html#/product/${p.id}">Открыть в каталоге</a></p></main></body></html>`

export function staticPages(): Plugin {
  return {
    name: 'watch-pages',
    apply: 'build',
    transformIndexHtml: html => html.replaceAll('%SITE%', SITE).replace('<!--watch-links-->',
      `<noscript><h1>CHASI.UZ: оригинальные часы в Ташкенте</h1><ul>${list.map(p => `<li><a href="./watch/${slug(p.name)}.html">${p.name}</a></li>`).join('')}</ul><p><a href="tel:${PHONE}">${PHONE_LABEL}</a>, улица Мирабад, 12</p></noscript>`),
    closeBundle() {
      const shots = JSON.parse(readFileSync('src/data/photos.json', 'utf8')) as Record<string, { widths: number[] }[]>
      if (!existsSync('dist/watch')) mkdirSync('dist/watch', { recursive: true })
      for (const p of list) {
        const s = shots[p.id]?.[0]
        const photo = s ? `<img src="../photos/${p.id}-1-${s.widths[s.widths.length - 1]}.jpg" width="600" height="800" alt="${p.name}">` : ''
        writeFileSync(`dist/watch/${slug(p.name)}.html`, page(p, photo, s ? `photos/${p.id}-1-${s.widths[s.widths.length - 1]}.jpg` : 'og.jpg'))
      }
    },
  }
}
