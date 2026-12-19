import type { Lang } from '../../content/profile.ts'
import { switchLang } from '../html.ts'
import { player } from '../voice/player.ts'
import { view, read } from './view.ts'
import { stops, count, itinerary, outcome, title } from './route.ts'
import { races } from './lab.ts'
import { journalLink } from '../town/memory.ts'
import { chimes } from './sound.ts'
import { windowSeat } from './window.ts'
import { ticket } from './ticket.ts'

const l: Lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
const t = switchLang(l)
const list = itinerary(l)
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-stop]'))
const panels = Array.from(document.querySelectorAll<HTMLElement>('.station'))
const choices = panels.map((div) => [...div.querySelectorAll<HTMLButtonElement>('[data-choice]')])
const board = read('[data-board]')
const announce = read('[data-announce]')
const opening = read('#loop')
const heading = read('h1')
const homeTitle = heading.innerHTML
const pass = read('[data-pass]')
const total = read('[data-stamps]')
const language = read<HTMLAnchorElement>('.language')
const chime = chimes(l)
const viewfinder = view(l, (index) => visit(index))
const punched = stops.map(() => -1)
let current = -1,
  performing = 0
let speaking = -1

const samples = player(
  (event) => {
    if (event) {
      speaking = event.index
      viewfinder.act(0, speaking, viewfinder.still.matches ? 1 : event.at)
    } else if (speaking >= 0) {
      viewfinder.act(0, speaking, 1)
      speaking = -1
    }
  },
  () => {
    const message = t('Audio could not load. Tap a tone to try again.', '聲音載入失敗，請再選一次聲調。')
    panels[0].querySelector('.outcome')!.textContent = message
  },
)
function stop() {
  samples.stop()
  cancelAnimationFrame(performing)
  if (performing && current >= 0) viewfinder.act(current, punched[current], 1)
  performing = 0
}
function updateTicket() {
  const n = punched.filter((i) => i !== -1).length
  total.textContent = n + '/5'
  pass.classList.toggle('complete', n === 5)
  pass.setAttribute('aria-label', t('My ticket ' + n + '/5 stamps', '我的車票 ' + n + '/5 枚印章'))
  read('.ticket-ready').hidden = n !== 5
  links.forEach((a, index) => a.classList.toggle('punched', index > 0 && punched[index - 1] !== -1))
  const address = shareLink()
  language.search = address.search
  language.hash = address.hash
}
function shareLink() {
  const address = new URL(location.href)
  address.search = ''
  address.hash = stops[current] ?? ''
  if (punched.some((n) => n >= 0))
    address.searchParams.set('ticket', punched.map((i) => (i < 0 ? '-' : i)).join(''))
  if (viewfinder.night()) address.searchParams.set('night', '1')
  return address
}
function present(i: number, choice: number) {
  choices[i].forEach((button, j) => button.setAttribute('aria-pressed', String(choice === j)))
  const note = outcome(l, i, choice)
  const label = document.createElement('strong')
  label.textContent = note.mark
  panels[i].querySelector('.outcome')!.replaceChildren(label, document.createTextNode(' ' + note.text))
  const link = panels[i].querySelector<HTMLAnchorElement>('.project-link')!
  if (i === 0) link.search = '?tone=' + (choice + 1)
  else if (i === 1) link.search = '?line=' + races[choice].setup
  else if (i === 2) link.search = choice ? '?block=corners' : '?block=center'
  else if (i === 3) link.search = choice ? '?plan=clear' : '?plan=blocked'
  else {
    const borrower = choice === 0 ? 1 : 2
    link.search = journalLink({ borrower, returned: false, day: 28 }, borrower)
  }
}
function experiment(i: number, choice: number) {
  stop()
  viewfinder.settle()
  punched[i] = choice
  present(i, choice)
  updateTicket()
  history.replaceState(
    { punched },
    '',
    location.pathname + (viewfinder.night() ? '?night=1' : '') + '#' + stops[i],
  )
  if (i === 0) {
    viewfinder.act(i, choice, 1)
    void samples.play(choice)
    return
  }
  if (viewfinder.still.matches) {
    viewfinder.act(i, choice, 1)
    return
  }
  const duration = i === 1 ? races[choice].duration * 156 : [1150, 0, 2640, 2310, 2650][i]
  const from = performance.now()
  function tick(now: number) {
    const progress = Math.min(1, Math.max(0, (now - from) / duration))
    viewfinder.act(i, choice, progress)
    performing = progress < 1 ? requestAnimationFrame(tick) : 0
  }
  performing = requestAnimationFrame(tick)
}

function visit(index: number, instant = false) {
  stop()
  const wasInPanel = document.activeElement?.closest('.station,.loop-opening')
  current = index
  const atHome = index === -1
  opening.hidden = !atHome
  panels.forEach((panel, i) => (panel.hidden = index !== i))
  const panel = atHome ? opening : panels[index]
  panel.querySelector('.rail-brow')!.after(heading)
  if (atHome) heading.innerHTML = homeTitle
  else heading.textContent = list[index].question
  read('.line-stops').style.setProperty('--distance', Math.max(0, index) / (links.length - 2) + '')
  document.body.classList.toggle('on-platform', !atHome)
  links.forEach((link) => {
    if (Number(link.dataset.stop) === index) link.setAttribute('aria-current', 'step')
    else link.removeAttribute('aria-current')
  })
  if (!instant) {
    const dest = new URL(location.href)
    dest.hash = stops[current] ?? ''
    dest.search = viewfinder.night() ? '?night=1' : ''
    history.replaceState({ punched }, '', dest)
    chime.ring(index)
    if (wasInPanel) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    announce.textContent = atHome ? title(l) : list[index].name + ' · ' + list[index].question
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  updateTicket()
  viewfinder.go(index, instant)
}

windowSeat(l, viewfinder, visit)
read('[data-light]').addEventListener('click', () => {
  const dest = new URL(location.href)
  if (viewfinder.night()) dest.searchParams.set('night', '1')
  else dest.searchParams.delete('night')
  history.replaceState(history.state, '', dest)
  updateTicket()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
for (const [i, buttons] of choices.entries())
  buttons.forEach((button, j) => (button.onclick = () => experiment(i, j)))
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-next]'))
  b.onclick = () => visit(current === 4 ? -1 : current + 1)
for (const link of links) {
  const i = Number(link.dataset.stop)
  link.href = i < 0 ? '#loop' : '#' + stops[i]
  link.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    visit(i)
  }
}
document.addEventListener('keydown', (e) => {
  if (
    e.defaultPrevented ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    viewfinder.expanded() ||
    document.querySelector('dialog[open]')
  )
    return
  if (e.key === 'Escape' && current >= 0) {
    visit(-1)
    return
  }
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  const i = e.key === 'ArrowLeft' ? (current < 0 ? 4 : current - 1) : current === 4 ? -1 : current + 1
  visit(i)
  if (document.activeElement?.closest('.loop-route')) links[i + 1].focus({ preventScroll: true })
})
function goToAddress(instant = false) {
  const key = location.hash.slice(1)
  if (key === 'ride') {
    visit(-1, true)
    read('[data-play]').click()
    return
  }
  if (!read('.window-seat').hidden) read('[data-alight]').click()
  visit(stops.indexOf(key), instant)
}
window.addEventListener('hashchange', () => goToAddress())
const search = new URLSearchParams(location.search).get('ticket')
const record =
  search === null ? history.state?.punched : /^[-0-3]{5}$/.test(search) ? Array.from(search, Number) : []
if (Array.isArray(record)) {
  count.forEach((size, i) => {
    const step = record[i]
    if (!Number.isInteger(step) || step < 0 || step >= size) return
    punched[i] = step
    viewfinder.act(i, step, 1)
    present(i, step)
  })
}
const openTicket = ticket(l, viewfinder, punched, shareLink, stop)
pass.onclick = read('[data-receipt]').onclick = openTicket
board.hidden = read('[data-tools]').hidden = pass.hidden = false
goToAddress(true)
void viewfinder.open()
