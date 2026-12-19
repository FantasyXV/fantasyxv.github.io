import { sceneLink } from './scene-link'

export function setupReel(fallback = '#projects', beforeOpen?: () => void) {
  const launch = document.querySelector<HTMLAnchorElement>('.run-reel')!
  const dialog = document.querySelector<HTMLDialogElement>('.reel')!
  const hash = '#' + dialog.id
  const screen = dialog.querySelector<HTMLElement>('.screen')!
  const strip = Array.from(dialog.querySelectorAll<HTMLElement>('[data-at]'))
  const cues = dialog.querySelectorAll<HTMLButtonElement>('button[data-at]')
  const error = screen.querySelector<HTMLElement>('[role=status]')!
  let video: HTMLVideoElement
  let lit: HTMLElement | undefined
  function highlight(at: number) {
    const link = strip.reduce((last, a) => (Number(a.dataset.at) <= at ? a : last))
    if (lit === link) return
    lit?.removeAttribute('aria-current')
    link.setAttribute('aria-current', 'step')
    lit = link
  }
  function open() {
    beforeOpen?.()
    // An inert template keeps the movie, poster and captions off the landing page.
    if (!video || video.error) {
      video?.remove()
      error.hidden = true
      for (const button of cues) button.disabled = false
      const template = screen.querySelector('template')!
      video = template.content.querySelector('video')!.cloneNode(true) as HTMLVideoElement
      video.poster = video.dataset.poster!
      video.ontimeupdate = () => highlight(video.currentTime)
      video.onerror = () => {
        video.hidden = true
        error.hidden = false
        for (const button of cues) button.disabled = true
      }
      screen.append(video)
      highlight(0)
    }
    dialog.showModal()
    dialog.scrollTop = 0
  }
  const enter = sceneLink(dialog, [hash], open, fallback, '.run-reel')
  launch.href = hash
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    enter(hash)
    play(0)
  }
  function play(start: number) {
    video.currentTime = start
    void video.play().catch((reason) => {
      // A browser can require a second tap on the native play control.
      if (reason.name !== 'AbortError' && reason.name !== 'NotAllowedError' && !video.error)
        console.warn('Playback could not start', reason)
    })
  }
  dialog.onclose = () => video.pause()
  window.addEventListener('pagehide', () => video?.pause())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video?.pause()
  })
  const notes = dialog.querySelector('details')
  if (notes)
    notes.ontoggle = () => {
      if (!notes.open || !lit) return
      const list = lit.parentElement!
      list.scrollTop +=
        lit.getBoundingClientRect().top -
        list.getBoundingClientRect().top -
        (list.clientHeight - lit.offsetHeight) / 2
    }
  for (const button of cues) {
    button.onclick = () => {
      play(Number(button.dataset.at))
      dialog.scrollTop = 0
    }
  }
  for (const link of dialog.querySelectorAll<HTMLAnchorElement>('.filmstrip a,[data-sentence-link]'))
    link.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      video.pause()
      if (link.pathname === location.pathname) dialog.close()
    }
}
