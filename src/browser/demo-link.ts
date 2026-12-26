import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { sharedPage } from './copy'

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
  shareLink(l, 'demo', query, invalid)
}

// Build a fresh link from the controls at this chapter. Never copy the
// incoming query, which can include unrelated data from another experiment.
export function shareLink(l: Lang, chapter: string, query: () => string, invalid = false) {
  const t = switchLang(l)
  const group = document.querySelector<HTMLElement>(`[data-link-to="${chapter}"]`)!
  const link = group.querySelector<HTMLButtonElement>('[data-copy-demo]')!
  const field = group.querySelector<HTMLInputElement>('[data-manual-link]')!
  const result = group.querySelector<HTMLElement>('[data-link-result]')!
  const original = link.innerHTML
  const copied = t('Copied', '已複製')
  let timer = 0
  if (invalid)
    result.textContent = t(
      'This link was incomplete. The original example is open.',
      '連結不完整，已開啟預設範例。',
    )
  link.hidden = false
  link.onclick = async () => {
    const url = sharedPage()
    url.search = query()
    url.hash = chapter
    const href = url.href
    clearTimeout(timer)
    result.textContent = ''
    field.hidden = true
    link.innerHTML = original
    link.style.removeProperty('min-width')
    result.classList.add('sr')
    try {
      await navigator.clipboard.writeText(href)
    } catch {
      field.value = href
      field.hidden = false
      result.classList.remove('sr')
      result.textContent = t('Copy the selected link manually.', '請手動複製選取的連結。')
      field.focus()
      field.select()
      return
    }
    result.textContent = t('Link copied', '已複製連結')
    // Keep neighbouring controls still while the shorter label is visible.
    link.style.minWidth = link.getBoundingClientRect().width + 'px'
    link.innerHTML = icon('check') + '<span>' + copied + '</span>'
    timer = window.setTimeout(() => {
      link.innerHTML = original
      link.style.removeProperty('min-width')
      result.textContent = ''
    }, 2300)
  }
  field.onblur = () => {
    field.hidden = true
    result.textContent = ''
  }
  field.onkeydown = (e) => {
    if (e.key === 'Escape') link.focus()
  }
}
