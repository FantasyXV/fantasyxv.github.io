// An instrument gets one history entry, even if the visitor switches models.
// Direct links can close locally without sending the reader off this site.
export function sceneLink(
  dialog: HTMLDialogElement,
  routes: string[],
  open: (hash: string) => void,
  fallback: string,
  focus: string,
) {
  let fromMenu = false
  const sync = () => {
    if (routes.includes(location.hash)) open(location.hash)
    else if (dialog.open) {
      dialog.close()
      if (fromMenu) document.querySelector<HTMLElement>('.menu')?.focus({ preventScroll: true })
    }
  }
  // Go back before exposing the page. A delayed history.back in a dialog's
  // close event can interrupt a click on the next destination.
  function dismiss() {
    if (history.state?.scene) {
      history.back()
      return
    }
    dialog.close()
    history.replaceState(null, '', fallback)
    document.querySelector(fallback)!.scrollIntoView({ behavior: 'instant' })
    document.querySelector<HTMLElement>(focus)!.focus({ preventScroll: true })
  }
  dialog.querySelector<HTMLButtonElement>('.dismiss')!.onclick = dismiss
  dialog.oncancel = (e) => {
    e.preventDefault()
    dismiss()
  }
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      dismiss()
  })
  window.addEventListener('hashchange', sync)
  sync()
  return (hash: string) => {
    fromMenu = !!document.querySelector('.top.open')
    history.pushState({ scene: true }, '', hash)
    open(hash)
  }
}
