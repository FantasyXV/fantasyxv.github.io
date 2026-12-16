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

    // Ask for the next cover in advance. A tall browser's native
    // lazy-load margin can otherwise fetch the entire gallery immediately.
    if (!window.IntersectionObserver) return
    const photos = new IntersectionObserver(
      (entries, observer) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          target.classList.add('in-view')
          observer.unobserve(target)
        }
      },
      { rootMargin: '480px 0px' },
    )
    for (const art of document.querySelectorAll('.plate-art')) photos.observe(art)
  },
  { once: true },
)
