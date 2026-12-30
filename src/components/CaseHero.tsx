import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/engine'
import { DEMO_PRICE } from '../money'
import { tgLink } from '../contact'

const TALL = '(max-width: 760px), (max-aspect-ratio: 1/1)'
const LAST = 239.5 / 30 // последний кадр ролика, секунды

/* Футляр: прокрутка листает ролик (в нём каждый кадр ключевой) и даёт --p от 0 до 1 для текста и сдвига.
   Фон ролика и страницы одинаково белый, поэтому краёв не видно.
   Без анимации (reduced motion, экономия трафика, низкий экран) стоит последний кадр. */
export default function CaseHero() {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)
  const [tall, setTall] = useState(() => window.matchMedia(TALL).matches)
  const [ready, setReady] = useState(false)
  const name = tall ? 'tall' : 'wide'

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 560px)')
    const shape = window.matchMedia(TALL)
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    const set = () => { setLive(motion.matches && !saver); setTall(shape.matches) }
    set()
    motion.addEventListener('change', set); shape.addEventListener('change', set)
    return () => { motion.removeEventListener('change', set); shape.removeEventListener('change', set) }
  }, [])

  /* Ролик качаем целиком: так перемотка не ждёт сеть. До этого виден первый кадр картинкой */
  useEffect(() => {
    const v = video.current
    if (!live || !v) return
    const stop = new AbortController()
    let url = ''
    setReady(false)
    fetch(`./film/${name}.mp4`, { signal: stop.signal })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.blob() })
      .then(b => {
        if (stop.signal.aborted) return
        url = URL.createObjectURL(b)
        v.src = url
        // iPhone показывает кадры только после запуска
        v.play().then(() => v.pause()).catch(() => {})
      })
      .catch(() => { if (!stop.signal.aborted) setLive(false) })
    return () => { stop.abort(); v.removeAttribute('src'); v.load(); if (url) URL.revokeObjectURL(url) }
  }, [live, name])

  useEffect(() => {
    const el = ref.current, v = video.current
    if (!el || !v) return
    if (!live) { el.style.removeProperty('--p'); el.classList.remove('is-open'); return }
    let raf = 0, shown = -1, last = 0
    const draw = (now = 0) => {
      raf = 0
      const dt = Math.min(100, now - last)
      last = now
      const stage = el.firstElementChild as HTMLElement
      const top = parseFloat(getComputedStyle(stage).top) || 0
      const goal = Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / (el.offsetHeight - stage.offsetHeight)))
      shown = shown < 0 || Math.abs(goal - shown) < .001 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt / 80)) // колесо мыши без рывков
      el.style.setProperty('--p', shown.toFixed(4))
      el.classList.toggle('is-open', shown > .15) // невидимые кнопки не нажимаются
      const time = Math.min(1, shown / .92) * LAST // в конце часы немного стоят
      if (v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - time) > .015) v.currentTime = time
      if (shown !== goal || v.seeking) ask()
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw) }
    const loaded = () => { v.pause(); setReady(true); ask() }
    draw()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    v.addEventListener('loadeddata', loaded)
    v.addEventListener('seeked', ask)
    v.addEventListener('pause', ask)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask)
      v.removeEventListener('loadeddata', loaded); v.removeEventListener('seeked', ask); v.removeEventListener('pause', ask)
    }
  }, [live, name])

  return (
    <section className={`case ${live ? 'live' : ''} ${tall ? 'tall' : ''}`} ref={ref}>
      <div className="case-stage">
        <div className="film" aria-hidden="true">
          <img src={`./film/${name}-${live ? 'first' : 'last'}.jpg`} alt="" width={tall ? 1080 : 2000} height={tall ? 1350 : 1125} {...{ fetchpriority: 'high' }} />
          {live && <video ref={video} className={ready ? 'on' : ''} muted playsInline preload="auto" tabIndex={-1} />}
        </div>
        <div className="case-text">
          <h1>{t('site.h1')}</h1>
          <p>{t(DEMO_PRICE === null ? 'site.lead' : 'site.leadDemo')}</p>
          <div className="lid-cta">
            <Link to="/catalog" className="btn btn-gold">{t('site.see')}</Link>
            <a href={tgLink(t('site.hello'))} target="_blank" rel="noreferrer" className="btn btn-line">{t('site.askTg')}</a>
          </div>
          {live && <span className="lid-hint">{t('site.hint')}</span>}
        </div>
      </div>
    </section>
  )
}
