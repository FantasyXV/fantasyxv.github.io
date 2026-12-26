import type { Lang } from '../../content/profile.ts'
import { switchLang } from '../html.ts'
import { phrasePlayer } from '../voice/playback'
import { phrases } from '../../content/mandarin'
import { view, read } from './view.ts'
import { line, panels, stops, choices } from './platform'
import { decode, encode, recall, remember } from './punch'
import { routes } from './lines'
import { chimes } from './sound.ts'
import { windowSeat } from './window.ts'
import { ticket } from './ticket.ts'
import { sharedPage } from '../browser/copy'

const l: Lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
const t = switchLang(l)
const list = panels.map((el) => ({ name: el.dataset.name!, question: el.dataset.title! }))
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-stop]'))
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
const search = new URLSearchParams(location.search).get('ticket')
const explicit = search ?? history.state?.punched
const punched = explicit != null ? decode(explicit, line) : recall(line)
let current = -1,
  performing = 0
const samples = phrasePlayer()
const keys = [...document.querySelectorAll<HTMLButtonElement>('[data-dial]')]
function renderRadio(choice: number) {
  const phrase = phrases[choice]
  const words = phrase.pinyin.split(' ')
  keys.forEach((key, k) => {
    key.hidden = k >= words.length
    if (key.hidden) return
    key.textContent = words[k]
    key.classList.toggle('contrast', k === phrase.at)
    const label = phrase.han[k] + ' · ' + words[k]
    key.title = t('Hear both readings of ' + label, '比較兩段「' + label + '」的讀音')
    key.setAttribute('aria-label', key.title)
  })
}
if (keys.length) {
  renderRadio(0)
  keys.forEach((key, i) => (key.onclick = () => experiment(0, Math.max(0, punched[0]), i)))
}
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
  for (const anchor of document.querySelectorAll<HTMLAnchorElement>('[data-transfer]')) {
    anchor.search = viewfinder.night() ? '?night=1' : ''
  }
}
function shareLink() {
  const address = sharedPage()
  address.hash = stops[current] ?? ''
  if (punched.some((n) => n >= 0)) address.searchParams.set('ticket', encode(punched))
  if (viewfinder.night()) address.searchParams.set('night', '1')
  return address
}
function present(i: number, choice: number) {
  if (i === 0 && keys.length) renderRadio(choice)
  choices[i].forEach((button, j) => button.setAttribute('aria-pressed', String(choice === j)))
  const { mark, reply, query } = choices[i][choice].dataset
  const label = document.createElement('strong')
  label.textContent = mark!
  panels[i].querySelector('.outcome')!.replaceChildren(label, document.createTextNode(' ' + reply))
  panels[i].querySelector<HTMLAnchorElement>('.project-link')!.search = query!
}
function experiment(i: number, choice: number, syllable?: number) {
  const control = syllable === undefined ? choices[i][choice] : keys[syllable]
  const playing = control.classList.contains('audible')
  stop()
  if (playing) return
  viewfinder.settle()
  punched[i] = choice
  remember(line, punched)
  present(i, choice)
  updateTicket()
  history.replaceState(
    { punched },
    '',
    location.pathname + (viewfinder.night() ? '?night=1' : '') + '#' + stops[i],
  )
  if (i === 0 && line === 'taipei') {
    control.classList.add('audible')
    viewfinder.act(i, choice, viewfinder.still.matches ? 1 : 0, syllable)
    let previous = -1
    samples.play(
      phrases[choice],
      { syllable },
      (event) => {
        if (!event) control.classList.remove('audible')
        const at = event && !viewfinder.still.matches ? event.syllable : -1
        if (at !== previous) {
          keys[previous]?.classList.remove('current')
          keys[at]?.classList.add('current')
          previous = at
        }
        viewfinder.act(
          0,
          choice,
          !event || viewfinder.still.matches ? 1 : event.progress,
          event ? syllable : undefined,
        )
      },
      () => {
        panels[0].querySelector('.outcome')!.textContent = t(
          'Audio unavailable. Choose a sentence to retry.',
          '語音尚未載入，請再選一次句子。',
        )
      },
    )
    return
  }
  if (viewfinder.still.matches) {
    viewfinder.act(i, choice, 1)
    return
  }
  const duration = Number(choices[i][choice].dataset.duration)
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
    announce.textContent = atHome ? routes[line].name[l] : list[index].name + ' · ' + list[index].question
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
  if (key === 'ride' || key === 'tour') {
    visit(-1, true)
    read(key === 'ride' ? '[data-play]' : '[data-tour]').click()
    return
  }
  if (!read('.window-seat').hidden) read('[data-alight]').click()
  visit(stops.indexOf(key), instant)
}
window.addEventListener('hashchange', () => goToAddress())
punched.forEach((step, i) => {
  if (step < 0) return
  viewfinder.act(i, step, 1)
  present(i, step)
})
const openTicket = ticket(l, viewfinder, punched, shareLink, stop)
pass.onclick = read('[data-receipt]').onclick = openTicket
board.hidden = read('[data-tools]').hidden = pass.hidden = false
goToAddress(true)
void viewfinder.open()
