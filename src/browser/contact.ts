import { sceneLink } from './scene-link'

export function contact() {
  document.querySelector<HTMLElement>('.concert-link')!.hidden = false
  const footer = document.querySelector('footer')!
  const card = document.querySelector<HTMLDialogElement>('.name-card')!
  const launch = footer.querySelector<HTMLAnchorElement>('.card-launch')!
  const show = sceneLink(card, ['#card'], () => card.showModal(), '#contact', '.card-launch')
  launch.href = '#card'
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.onclick = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    show('#card')
  }
  const clock = footer.querySelector<HTMLTimeElement>('[data-taipei]')!
  const hands = clock.querySelectorAll('path')
  const label = clock.querySelector('span')!
  const taipei = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Taipei',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  let timer = 0
  function update() {
    const now = new Date()
    const value = taipei.format(now)
    const [hour, minute] = value.split(':').map(Number)
    clock.dateTime = now.toISOString()
    label.textContent = value
    hands[0].setAttribute('transform', `rotate(${(hour % 12) * 30 + minute / 2} 12 12)`)
    hands[1].setAttribute('transform', `rotate(${minute * 6} 12 12)`)
    clock.hidden = false
    timer = window.setTimeout(update, 60000 - (now.getTime() % 60000) + 50)
  }
  update()
  new IntersectionObserver(([entry]) => {
    clearTimeout(timer)
    if (entry.isIntersecting) update()
  }).observe(footer)
}
