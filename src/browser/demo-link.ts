import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'

// Both language switches choose their destination chapter first. Read the
// current settings on activation, including edits made after the last scroll.
export function translateDemo(query: () => string) {
  for (const language of document.querySelectorAll<HTMLAnchorElement>('.language,[data-other]'))
    language.addEventListener('click', () => {
      // The project may already be carrying a setting across chapters.
      if (language.hash === '#demo' || language.search) language.search = query()
    })
}

export function demoLink(l: Lang, query: () => string, invalid: boolean) {
  translateDemo(query)
  const t = switchLang(l)
  const link = document.querySelector<HTMLButtonElement>('[data-copy-demo]')!
  const field = document.querySelector<HTMLInputElement>('[data-manual-link]')!
  const result = document.querySelector<HTMLElement>('[data-link-result]')!
  const original = link.innerHTML
  const copied = t('Link copied', '已複製連結')
  let timer = 0
  if (invalid)
    result.textContent = t(
      'This link was incomplete. The original example is open.',
      '連結不完整，已開啟預設範例。',
    )
  link.hidden = false
  link.onclick = async () => {
    const href = location.origin + location.pathname + query() + '#demo'
    clearTimeout(timer)
    result.textContent = ''
    field.hidden = true
    link.innerHTML = original
    try {
      await navigator.clipboard.writeText(href)
      result.classList.add('sr')
      result.textContent = copied
      link.innerHTML = icon('check') + '<span>' + copied + '</span>'
      timer = window.setTimeout(() => {
        link.innerHTML = original
        result.textContent = ''
      }, 2300)
    } catch {
      field.value = href
      field.hidden = false
      field.focus()
      field.select()
    }
  }
  field.onblur = () => {
    field.hidden = true
  }
  field.onkeydown = (e) => {
    if (e.key === 'Escape') link.focus()
  }
}
