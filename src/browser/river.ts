// The landscape itself never moves. Both cuts slide only while visible.
export function crossRiver() {
  const panel = document.querySelector<HTMLElement>('.crossing')!
  const car = panel.querySelector<HTMLElement>('.night-train')!
  const leaves = panel.querySelector<HTMLElement>('.banks')!
  panel.querySelector<HTMLAnchorElement>('.express')!.hidden = false
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  function place() {
    const rect = panel.getBoundingClientRect()
    const at = (innerHeight * 0.5 - rect.top - rect.height * 0.5) / (innerHeight + rect.height)
    // Keep more of the carriage in a narrow crop.
    const small = rect.width <= 880
    car.style.transform = `translate3d(${at * (small ? 108 : 196)}%,0,0)`
    leaves.style.transform = `translate3d(${-at * 3.8}%,0,0)`
  }
  let visible = false
  function attach() {
    const active = visible && !media.matches
    if (active) place()
    else {
      car.style.transform = ''
      leaves.style.transform = ''
    }
    for (const name of ['scroll', 'resize']) {
      if (active) window.addEventListener(name, place, { passive: true })
      else window.removeEventListener(name, place)
    }
  }
  media.addEventListener('change', attach)
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting
      attach()
    },
    { rootMargin: '60px' },
  ).observe(panel)
}
