import { sceneLink } from './scene-link'

export function setupReel() {
  const launch = document.querySelector<HTMLAnchorElement>('.run-reel')!
  const dialog = document.querySelector<HTMLDialogElement>('.reel')!
  const screen = dialog.querySelector<HTMLElement>('.screen')!
  const strip = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('.filmstrip a'))
  const error = screen.querySelector<HTMLElement>('[role=status]')!
  let video: HTMLVideoElement
  let lit: HTMLAnchorElement | undefined
  function highlight(at: number) {
    const link = strip.reduce((last, a) => (Number(a.dataset.at) <= at ? a : last))
    if (lit === link) return
    lit?.removeAttribute('aria-current')
    link.setAttribute('aria-current', 'step')
    lit = link
  }
  function open() {
    // An inert template keeps the movie, poster and captions off the landing page.
    if (!video || video.error) {
      video?.remove()
      error.hidden = true
      const template = screen.querySelector('template')!
      video = template.content.querySelector('video')!.cloneNode(true) as HTMLVideoElement
      video.poster = video.dataset.poster!
      video.ontimeupdate = () => highlight(video.currentTime)
      video.onerror = () => {
        video.hidden = true
        error.hidden = false
      }
      screen.append(video)
      highlight(0)
    }
    dialog.showModal()
  }
  const enter = sceneLink(dialog, ['#tour'], open, '#projects', '.run-reel')
  launch.href = '#tour'
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    enter('#tour')
    video.currentTime = 0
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
  for (const link of strip)
    link.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      video.pause()
      if (link.pathname === location.pathname) dialog.close()
    }
}
