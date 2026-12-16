import { icon, switchLang } from '../html'
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')
const gallery = document.querySelectorAll<HTMLAnchorElement>('[data-photo]')
if (gallery.length) {
  const dialog = document.createElement('dialog')
  dialog.className = 'lightbox'
  const close = document.createElement('button')
  const view = document.createElement('div')
  const img = document.createElement('img')
  img.alt = ''
  close.innerHTML = icon('close')
  close.setAttribute('aria-label', t('Close', '關閉'))
  view.append(img)
  dialog.append(view, close)
  document.body.append(dialog)
  close.onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  for (const b of gallery) {
    b.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const source = b.closest('.photo')?.querySelector('img') ?? b.querySelector('img')!
      img.src = b.href
      img.alt = source.alt || b.innerText
      dialog.setAttribute('aria-label', img.alt)
      view.className = b.parentElement!.classList.contains('expo') ? 'expo-large' : ''
      dialog.showModal()
    }
  }
}
