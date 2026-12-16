import './extras'
import { contact } from './contact'
import { connectStudies } from '../sketchbook/controller'
import { setupGo } from '../go/controller'
import { setupRobot } from './motion'
import { setupReel } from './reel'
import { previews } from './previews'
import { switchLang } from '../html'
import { attachDemo, connectFilm } from './demos'
import { gallery } from './gallery'
import { studioWindow } from './window'
// Keep the ink drawing visible while a large cover downloads, or if it fails.
for (const image of document.querySelectorAll<HTMLImageElement>('.underprint + img, .bench-sampler img')) {
  if (image.naturalWidth) continue
  image.classList.add('waiting-for-art')
  image.onload = () => image.classList.remove('waiting-for-art')
}
const desk = document.querySelector<HTMLElement>('[data-gallery]')
if (desk) {
  gallery(desk)
  studioWindow()
  const l = document.documentElement.lang === 'en' ? 'en' : 'zh'
  previews(l)
  setupReel()
  connectStudies(document.querySelector<HTMLElement>('.archive')!, l)
}
const demo = document.querySelector<HTMLElement>('[data-demo]')
if (demo) attachDemo(demo, document.documentElement.lang === 'en' ? 'en' : 'zh')
const film = document.querySelector<HTMLElement>('#film')
if (film) connectFilm(film)
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
contact(t)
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
      for (const node of bench.querySelectorAll<HTMLElement>('[inert]')) node.hidden = true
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
      for (const node of planEditor.querySelectorAll<HTMLElement>('[inert]')) node.hidden = true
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
      lineEditor.querySelector<HTMLElement>('.line-editor')!.hidden = true
      lineEditor.querySelector('.lab-credit')!.textContent = t(
        'The editor could not load. Reload this page or watch the recorded shift below.',
        '編輯器無法載入。請重新整理，或觀看下方的班次錄影。',
      )
    })
}
const menu = document.querySelector<HTMLButtonElement>('.menu')!
const header = document.querySelector('.top')!
function nav(open: boolean) {
  if (open) header.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  menu.setAttribute('aria-expanded', String(open))
  header.classList.toggle('open', open)
}
menu.onclick = (event) => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  nav(open)
  if (open && event.detail === 0) header.querySelector<HTMLElement>('nav a')!.focus({ preventScroll: true })
}
matchMedia('(max-width: 760px)').addEventListener('change', () => nav(false))
document.addEventListener('focusin', (e) => {
  if (header.classList.contains('open') && !header.contains(e.target as Node)) nav(false)
})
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
const puzzle = document.querySelector<HTMLElement>('.puzzle')
if (puzzle) setupGo(puzzle, document.documentElement.lang === 'en' ? 'en' : 'zh')

const viewport = document.querySelector<HTMLElement>('[data-arm]')
if (viewport) setupRobot(viewport, document.documentElement.lang === 'en' ? 'en' : 'zh')
