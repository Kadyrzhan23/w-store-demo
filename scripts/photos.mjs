/* npm run photos — готовит фото из photos-source/<id часов>/*.jpg:
   размеры 320, 1080, 1800 (не больше оригинала) и список для сайта. Только macOS (sips). */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const SRC = 'photos-source', OUT = 'public/photos'
for (const f of readdirSync(OUT)) if (/^\d+-\d+-\d+\.jpg$/.test(f)) rmSync(`${OUT}/${f}`)
const map = {}
for (const id of readdirSync(SRC).filter(d => /^\d+$/.test(d)).sort((a, b) => a - b)) {
  const files = readdirSync(`${SRC}/${id}`).filter(f => /\.(jpe?g|png|heic|webp)$/i.test(f)).sort()
  if (!files.length) continue
  map[id] = files.map((f, i) => {
    const from = `${SRC}/${id}/${f}`
    const w = Number(/pixelWidth: (\d+)/.exec(execFileSync('sips', ['-g', 'pixelWidth', from]).toString())[1])
    const widths = [...new Set([320, 1080, 1800].map(x => Math.min(x, w)))]
    for (const x of widths) execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '78', '--resampleWidth', String(x), from, '--out', `${OUT}/${id}-${i + 1}-${x}.jpg`], { stdio: 'ignore' })
    return { widths }
  })
}
writeFileSync('src/data/photos.json', JSON.stringify(map) + '\n')
console.log(existsSync(OUT) && Object.keys(map).length ? `Готово: ${Object.entries(map).map(([k, v]) => `${k} (${v.length})`).join(', ')}` : 'Фото пока нет')
