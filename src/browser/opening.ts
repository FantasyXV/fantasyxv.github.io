import { projectIndex } from './catalog'

// Inlined ahead of the stylesheet on the homepage only. All pictures and
// writing are still visible if scripts are disabled or blocked.
const root = document.documentElement
root.classList.add('dawn')
if (window.IntersectionObserver) root.classList.add('defer-plates')

document.addEventListener(
  'readystatechange',
  () => {
    const day = document.querySelector<HTMLImageElement>('.day-art')!
    function reveal() {
      if (!day.naturalWidth) day.hidden = true
      root.classList.remove('dawn')
    }
    if (day.complete) reveal()
    else day.onload = day.onerror = reveal

    // Resolve direct links before the first gallery paint. Otherwise the
    // full-size paintings load and jump into rows when the module arrives.
    projectIndex(root.lang === 'en' ? 'en' : 'zh')
    if (!window.IntersectionObserver) return

    // Show whatever is already in view. Once the reader starts moving,
    // give upcoming photographs half a screen of lead time.
    let photos: IntersectionObserver
    function gallery(advance: boolean) {
      photos?.disconnect()
      photos = new IntersectionObserver(
        (entries, observer) => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue
            target.classList.add('in-view')
            observer.unobserve(target)
          }
        },
        { rootMargin: advance ? '480px 0px' : '0px' },
      )
      for (const art of document.querySelectorAll('.plate-art:not(.in-view)')) photos.observe(art)
    }
    const moved = Boolean(location.hash || scrollY)
    gallery(moved)
    if (!moved) window.addEventListener('scroll', () => gallery(true), { once: true, passive: true })
  },
  { once: true },
)
