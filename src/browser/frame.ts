import './extras'
import { contact } from './contact'
import { copyText } from './copy'
import { guide, readingLine } from './guide'
import { switchLang } from '../html'
export const locale = document.documentElement.lang === 'en' ? 'en' : 'zh'
export const t = switchLang(locale)
// Keep the ink drawing visible while a large cover downloads, or if it fails.
for (const image of document.querySelectorAll<HTMLImageElement>('.underprint + img, .bench-sampler img')) {
  if (image.naturalWidth) continue
  image.classList.add('waiting-for-art')
  image.onload = () => image.classList.remove('waiting-for-art')
}

// Arrive directly at a shared example. Only animate in-page links the reader follows.
document.addEventListener(
  'click',
  (e) => {
    if (e.isTrusted) document.documentElement.classList.add('follow')
  },
  { capture: true },
)
contact()
copyText(t)
const menu = document.querySelector<HTMLButtonElement>('.menu')!
guide()
readingLine()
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
// Back, Forward and pasted chapter links bypass the menu's click handlers.
window.addEventListener('hashchange', () => nav(false))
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
