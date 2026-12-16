// Inlined ahead of the stylesheet on the homepage only. All pictures and
// writing are still visible if scripts are disabled or blocked.
const root = document.documentElement
root.classList.add('dawn')
if (window.IntersectionObserver) root.classList.add('defer-plates')

document.addEventListener(
  'readystatechange',
  () => {
    const day = document.querySelector<HTMLImageElement>('.day-art')!
    let started = false
    function reveal() {
      if (!day.naturalWidth) day.hidden = true
      root.classList.remove('dawn')
      gallery()
    }
    if (day.complete) reveal()
    else {
      day.onload = day.onerror = reveal
      // Give the opening spread the connection until a visitor moves past it.
      if (location.hash || scrollY) gallery()
      else window.addEventListener('scroll', gallery, { once: true })
    }

    function gallery() {
      if (started || !window.IntersectionObserver) return
      started = true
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
    }
  },
  { once: true },
)
