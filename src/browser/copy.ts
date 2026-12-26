import type { switchLang } from '../html'
import { commandMarkup } from '../code/command'

declare const SHARE_ORIGIN: string
// The presentation runs on a local laptop. Audience links must open on other devices.
// Start clean so that only settings chosen by the current demo enter the link.
export function sharedPage() {
  return new URL((SHARE_ORIGIN || location.origin) + location.pathname)
}

// Addresses and example commands both keep the copyable text directly before
// the button, so the fallback can select exactly what the clipboard would get.
export function copyText(t: ReturnType<typeof switchLang>, root: ParentNode = document) {
  for (const copy of root.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    copy.hidden = false
    const source = copy.previousElementSibling!
    const message = copy.nextElementSibling!
    let dismiss = 0
    copy.onclick = async () => {
      clearTimeout(dismiss)
      const text = source.textContent!
      try {
        await navigator.clipboard.writeText(text)
        if (text !== source.textContent) return
        copy.classList.add('copied')
        message.textContent = t('Copied', '已複製')
      } catch {
        if (text !== source.textContent) return
        copy.classList.remove('copied')
        const range = document.createRange()
        range.selectNodeContents(source)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
        message.textContent = t('Copy manually', '請手動複製')
      }
      dismiss = window.setTimeout(() => {
        message.textContent = ''
        copy.classList.remove('copied')
      }, 2400)
    }
  }
}

// A new command needs new copy feedback, even if the timer is still running.
export function showCommand(group: HTMLElement, text: string) {
  const source = group.querySelector('code')!
  group.hidden = false
  if (source.textContent === text) return
  source.innerHTML = commandMarkup(text)
  group.querySelector('[data-copy]')!.classList.remove('copied')
  group.querySelector('.copy-report')!.textContent = ''
}
