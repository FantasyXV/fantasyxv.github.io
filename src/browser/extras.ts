import { icon, switchLang } from '../html'
import { photos, type Photo } from '../../content/photos'
import { references } from '../../content/recognition'

const links = document.querySelectorAll<HTMLAnchorElement>('[data-photo]')
if (links.length) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
  const t = switchLang(lang)
  const dialog = document.createElement('dialog')
  dialog.className = 'lightbox'
  dialog.setAttribute('aria-labelledby', 'photo-title')
  dialog.innerHTML = `
    <div class="view-tools">
      <span id="photo-title"></span>
      <button data-detail hidden></button>
      <button data-zoom aria-pressed="false" aria-label="${t('Zoom', '放大')}">${icon('zoom')}</button>
      <button data-close autofocus aria-label="${t('Close', '關閉')}">${icon('close')}</button>
    </div>
    <div class="album-book">
      <div class="album-scroll" role="group" aria-label="${t('Photograph', '照片')}">
        <div class="album-frame"><img draggable="false" alt=""></div>
      </div>
      <div class="exhibit-note" hidden>
        <div class="glass" aria-hidden="true"><div class="glass-sample"></div></div>
        <strong class="book"></strong>
        <a class="out" target="_blank" rel="noopener noreferrer">${t('NTPU announcement', '臺北大學公告')} ${icon('external')}</a>
      </div>
    </div>
    <div class="album-bar">
      <button data-turn="-1" aria-label="${t('Previous photo', '上一張')}">${icon('left')}</button>
      <span role="status" aria-atomic="true"></span>
      <button data-turn="1" aria-label="${t('Next photo', '下一張')}">${icon('arrow')}</button>
    </div>`
  document.body.append(dialog)
  const view = dialog.querySelector<HTMLElement>('.album-scroll')!
  const detail = dialog.querySelector<HTMLButtonElement>('[data-detail]')!
  const note = dialog.querySelector<HTMLElement>('.exhibit-note')!
  const sample = note.querySelector<HTMLElement>('.glass-sample')!
  const wide = matchMedia('(min-width: 920px) and (min-height: 580px)')
  const frame = dialog.querySelector<HTMLElement>('.album-frame')!
  const image = dialog.querySelector('img')!
  const buttons = dialog.querySelectorAll<HTMLButtonElement>('[data-turn]')
  const zoom = dialog.querySelector<HTMLButtonElement>('[data-zoom]')!
  const status = dialog.querySelector<HTMLElement>('[role=status]')!
  const album: Photo[] = ['medal', 'exhibit']
  let current: Photo = 'medal',
    closeUp = false
  // The centres and diameters are fractions of the upright prints.
  const objects = {
    medal: {
      x: 0.8795,
      y: 0.4258,
      width: 0.225,
      short: t('Medal', '金牌'),
      caption: t('Gold Medal', '金牌獎'),
      notice: references.medal,
    },
    exhibit: {
      x: 0.364,
      y: 0.501,
      width: 0.357,
      short: t('Award', '獎座'),
      caption: t('Award for Outstanding Innovation', '傑出創新獎'),
      notice: references.innovation,
    },
  }
  let featured: typeof objects.medal | undefined
  function inspect(x: number, y: number) {
    // Translate in the original photograph's coordinates, before its quarter turn.
    sample.style.transform = photos[current].rotate
      ? `rotate(90deg) translate(${-y * 100}%,${(x - 1) * 100}%)`
      : `translate(${-x * 100}%,${-y * 100}%)`
  }
  function returnLens() {
    if (featured) inspect(featured.x, featured.y)
  }
  frame.addEventListener('pointermove', (event) => {
    if (!featured || !wide.matches || event.pointerType !== 'mouse' || closeUp) return
    const bounds = frame.getBoundingClientRect()
    inspect((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height)
  })
  frame.addEventListener('pointerleave', returnLens)
  detail.onclick = () => {
    if (featured) magnify(!closeUp, featured.x, featured.y)
  }

  function fit(x = 0.5, y = 0.5) {
    if (!dialog.open) return
    const { rotate, width, height } = photos[current]
    const w = rotate ? height : width,
      h = rotate ? width : height
    const normal = Math.min(view.clientWidth / w, view.clientHeight / h, current === 'study' ? 2 : 1.3)
    const scale = normal * (closeUp ? 2.5 : 1)
    frame.style.width = w * scale + 'px'
    frame.style.height = h * scale + 'px'
    image.style.width = width * scale + 'px'
    image.style.height = height * scale + 'px'
    image.classList.toggle('portrait-turn', rotate)
    view.scrollLeft = x * w * scale - view.clientWidth / 2
    view.scrollTop = y * h * scale - view.clientHeight / 2
  }
  function magnify(zoomed: boolean, x = 0.5, y = 0.5) {
    closeUp = zoomed
    returnLens()
    if (featured) {
      detail.textContent = closeUp ? t('Full photo', '全圖') : featured.short
      detail.title = closeUp
        ? t('Show the full photograph', '顯示整張照片')
        : t('Zoom to ' + featured.short.toLowerCase(), '放大' + featured.short)
      detail.setAttribute('aria-pressed', String(closeUp))
    }
    zoom.setAttribute('aria-pressed', String(closeUp))
    zoom.title = closeUp ? t('Fit to window', '符合視窗大小') : t('Zoom in', '放大')
    zoom.innerHTML = icon(closeUp ? 'shrink' : 'zoom')
    view.classList.toggle('magnified', closeUp)
    view.tabIndex = closeUp ? 0 : -1
    fit(x, y)
  }
  function show(id: Photo) {
    current = id
    const { file, title, alt } = photos[id]
    const n = album.indexOf(id)
    dialog.querySelector('#photo-title')!.textContent = title[lang]
    image.src = '/images/' + file
    image.alt = alt[lang]
    featured = id === 'medal' || id === 'exhibit' ? objects[id] : undefined
    note.hidden = detail.hidden = !featured
    if (featured) {
      const { width, height, rotate } = photos[id]
      sample.style.backgroundImage = 'url("/images/' + file + '")'
      sample.style.aspectRatio = width + '/' + height
      sample.style.width = (100 / featured.width) * (rotate ? width / height : 1) + '%'
      note.querySelector('strong')!.textContent = featured.caption
      note.querySelector('a')!.href = featured.notice
    }
    buttons.forEach((button) => (button.hidden = n === -1))
    status.textContent = (n === -1 ? '' : n + 1 + ' / ' + album.length + '   ·   ') + alt[lang]
    if (!dialog.open) dialog.showModal()
    magnify(false)
  }
  function turn(delta: number) {
    const index = album.indexOf(current)
    if (index >= 0) show(album[(index + delta + album.length) % album.length])
  }
  for (const button of buttons) button.onclick = () => turn(Number(button.dataset.turn))
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.close()
  zoom.onclick = () => magnify(!closeUp)
  dialog.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === '+' || e.key === '=') magnify(true)
    if (e.key === '-') magnify(false)
    if (!closeUp && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault()
      turn(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  let start: { x: number; y: number; left: number; top: number } | null = null
  frame.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) {
      start = null
      return
    }
    start = { x: e.clientX, y: e.clientY, left: view.scrollLeft, top: view.scrollTop }
    frame.setPointerCapture(e.pointerId)
  }
  frame.onpointermove = (e) => {
    if (!start || !closeUp || !frame.hasPointerCapture(e.pointerId)) return
    view.scrollLeft = start.left + start.x - e.clientX
    view.scrollTop = start.top + start.y - e.clientY
  }
  frame.onpointercancel = () => {
    start = null
  }
  frame.onpointerup = (e) => {
    if (!start || !frame.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    start = null
    if (!closeUp && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 1 : -1)
    else if (Math.hypot(dx, dy) < 6) {
      const r = frame.getBoundingClientRect()
      magnify(!closeUp, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    }
  }
  view.onclick = (e) => {
    if (e.target === view) dialog.close()
  }
  new ResizeObserver(() => fit()).observe(view)

  for (const link of links) {
    link.onclick = (e) => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return
      const id = link.dataset.photo as Photo
      if (!(id in photos)) return
      e.preventDefault()
      show(id)
    }
  }
}
