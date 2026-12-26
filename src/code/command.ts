import type { Lang } from '../../content/profile'
import type { repository } from '../../content/repositories'
import { esc, icon, outside, root, switchLang } from '../html'

// Keep --options together on narrow screens. The markup changes wrapping
// only, leaving the copied command and manual text selection identical.
export function commandMarkup(text: string) {
  return esc(text).replace(/--[a-z]+(?:=[\d,-]+)?/g, '<span>$&</span>')
}

export function command(l: Lang, text: string) {
  const t = switchLang(l)
  return `<div class="run-command">
  <code>${commandMarkup(text)}</code>
  <button type="button" data-copy hidden aria-label="${t('Copy command', '複製指令')}" title="${t('Copy command', '複製指令')}">${icon('copy')}${icon('check')}</button>
  <span class="copy-report" role="status"></span>
 </div>`
}

export function localRun(l: Lang, id: keyof typeof repository, title: string, hint: string) {
  const t = switchLang(l)
  // A separate tab keeps the current drawing, run or filters intact.
  const setup = outside(root(l) + 'code/#setup-' + id, t('Setup and tests', '安裝與測試'))
  return `<details class="local-run" data-rerun="${id}" hidden>
    <summary>${esc(title)}${icon('chevron')}</summary>
    <p>${esc(hint)}</p>
    ${command(l, '')}
    ${setup}
   </details>`
}
