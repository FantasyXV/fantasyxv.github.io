import './extras'
import { connectStudies } from '../sketchbook/controller'
import { setupRobot } from './motion'
import { previews } from './previews'
import { switchLang } from '../html'
import { attachDemo, connectFilm } from './demos'
import { gallery } from './gallery'
import { studioWindow } from './window'
const desk = document.querySelector<HTMLElement>('[data-gallery]')
if (desk) {
  gallery(desk)
  studioWindow()
  const l = document.documentElement.lang === 'en' ? 'en' : 'zh'
  previews(l)
  connectStudies(document.querySelector<HTMLElement>('.archive')!, l)
}
const demo = document.querySelector<HTMLElement>('[data-demo]')
if (demo) attachDemo(demo, document.documentElement.lang === 'en' ? 'en' : 'zh')
const film = document.querySelector<HTMLElement>('#film')
if (film) connectFilm(film)
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
const voiceLab = document.querySelector<HTMLElement>('.voice-lab')
if (voiceLab) {
  void import('../voice/controller')
    .then(({ startVoice }) => startVoice(voiceLab, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Pitch exercise unavailable', error)
      voiceLab.querySelector('.listen-result')!.textContent = t(
        'The pitch exercise could not load. Reload to retry.',
        '音高練習載入失敗，請重新整理頁面。',
      )
    })
}
const bench = document.querySelector<HTMLElement>('.inspection')
if (bench) {
  void import('../reach/controller')
    .then(({ startBench }) => startBench(bench, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Placement experiment unavailable', error)
      bench.querySelector('[data-render-status]')!.textContent = t(
        'The placement experiment could not load. Reload to try again.',
        '放置實驗載入失敗，請重新整理頁面。',
      )
    })
}
const town = document.querySelector<HTMLElement>('.town-lab')
if (town) {
  void import('../town/controller')
    .then(({ startTown }) => startTown(town, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('Willow Town could not load', error)
      town.querySelector('.lab-credit')!.textContent = t(
        'The story could not load. Reload this page to try again.',
        '小鎮故事載入失敗，請重新整理頁面。',
      )
    })
}
const planEditor = document.querySelector<HTMLElement>('.plan-lab')
if (planEditor) {
  void import('../plan/controller')
    .then(({ startDrawing }) =>
      startDrawing(planEditor, document.documentElement.lang === 'en' ? 'en' : 'zh'),
    )
    .catch((error) => {
      console.warn('Layout editor unavailable', error)
      planEditor.querySelector('.lab-credit')!.textContent = t(
        'The drawing editor could not load. Reload to retry.',
        '圖面編輯器載入失敗，請重新整理頁面。',
      )
    })
}
const lineEditor = document.querySelector<HTMLElement>('.line-lab')
if (lineEditor) {
  void import('../line/controller')
    .then(({ startLine }) => startLine(lineEditor, document.documentElement.lang === 'en' ? 'en' : 'zh'))
    .catch((error) => {
      console.warn('The editor failed to load', error)
      lineEditor.querySelector('.lab-credit')!.textContent = t(
        'The editor could not load. Reload this page or watch the recorded shift below.',
        '編輯器無法載入。請重新整理，或觀看下方的班次錄影。',
      )
    })
}
const menu = document.querySelector<HTMLButtonElement>('.menu')!
const header = document.querySelector('.top')!
function nav(open: boolean) {
  menu.setAttribute('aria-expanded', String(open))
  header.classList.toggle('open', open)
}
menu.onclick = () => nav(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target as Node)) nav(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    nav(false)
    menu.focus()
  }
})
const language = document.querySelector<HTMLAnchorElement>('.language')!
language.addEventListener('click', () => {
  language.hash = location.hash
})
const view = document.querySelector<HTMLElement>('.view-toggle')
if (view) {
  view.hidden = false
  const toggles = view.querySelectorAll<HTMLButtonElement>('[data-view]')
  for (const btn of toggles)
    btn.onclick = () => {
      document.querySelector('.collection')!.classList.toggle('rows', btn.dataset.view === 'list')
      toggles.forEach((other) => other.setAttribute('aria-pressed', String(other === btn)))
    }
}
const puzzle = document.querySelector('.puzzle')
if (puzzle) {
  const buttons = puzzle.querySelectorAll<HTMLButtonElement>('[data-move]')
  const msg = puzzle.querySelector('[data-go-status]')!,
    initial = msg.textContent
  const reset = puzzle.querySelector<HTMLButtonElement>('[data-go-reset]')!
  const whites = puzzle.querySelectorAll('.white')
  for (const b of buttons)
    b.onclick = () => {
      buttons.forEach((el) => el.classList.remove('wrong'))
      if (b.dataset.move === 'D3') {
        b.classList.add('played')
        whites.forEach((s) => {
          s.classList.remove('stone')
          s.setAttribute('aria-hidden', 'true')
        })
        buttons.forEach((el) => (el.disabled = true))
        msg.textContent = t(
          'D3 closes the last open point. You captured both stones.',
          'D3 是最後一口氣。兩顆白子都提掉了！',
        )
        reset.focus({ preventScroll: true })
      } else {
        b.classList.add('wrong')
        msg.textContent = t(
          'White still has a way out. Look just to the right of the pair.',
          '白棋還有一口氣，看看兩顆白子的右邊。',
        )
      }
    }
  reset.onclick = () => {
    buttons.forEach((el) => {
      el.disabled = false
      el.classList.remove('wrong', 'played')
    })
    whites.forEach((s) => {
      s.classList.add('stone')
      s.removeAttribute('aria-hidden')
    })
    msg.textContent = initial
  }
}

const viewport = document.querySelector<HTMLElement>('[data-arm]')
if (viewport) setupRobot(viewport, document.documentElement.lang === 'en' ? 'en' : 'zh')
