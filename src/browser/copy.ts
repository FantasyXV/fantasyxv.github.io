import type { switchLang } from '../html'

declare const SHARE_ORIGIN: string
// The presentation runs on a local laptop. Audience links must open on other devices.
// Start clean so that only settings chosen by the current demo enter the link.
export function sharedPage() {
  return new URL((SHARE_ORIGIN || location.origin) + location.pathname)
}

// Addresses and example commands both keep the copyable text directly before
// the button, so the fallback can select exactly what the clipboard would get.
export function copyText(t: ReturnType<typeof switchLang>) {
  if (!navigator.clipboard?.writeText) return
  for (const copy of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    copy.hidden = false
    const source = copy.previousElementSibling!
    const message = copy.nextElementSibling!
    let dismiss = 0
    copy.onclick = async () => {
      clearTimeout(dismiss)
      try {
        await navigator.clipboard.writeText(source.textContent!)
        copy.classList.add('copied')
        message.textContent = t('Copied', '已複製')
      } catch {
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
