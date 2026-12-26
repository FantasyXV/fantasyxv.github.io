// The directory stays usable with ordinary links. Only the currently browsed
// photograph is fetched, and only on layouts with space for the facing page.
export function guide() {
  const dialog = document.querySelector<HTMLDialogElement>('.directory')!
  const close = dialog.querySelector<HTMLButtonElement>('[data-shut]')!
  const label = dialog.querySelector<HTMLElement>('.folio-blurb')!
  const picture = dialog.querySelector<HTMLElement>('.folio-art')!
  const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('[data-section]')]
  const shelves = [...dialog.querySelectorAll<HTMLOListElement>('[data-shelf]')]
  const current = dialog.querySelector<HTMLAnchorElement>('[aria-current]')?.closest('li')
  let layer = 0
  const wide = matchMedia('(min-width: 800px) and (min-height: 580px)')
  let selected: HTMLLIElement
  function show(entry: HTMLLIElement) {
    selected?.classList.remove('chosen')
    selected = entry
    entry.classList.add('chosen')
    if (!wide.matches) return
    label.replaceChildren(entry.querySelector('template')!.content.cloneNode(true))
    const path = entry.dataset.preview!
    if (picture.querySelector('img')?.getAttribute('src') === path) return
    const frame = new Image()
    frame.alt = ''
    frame.onload = () => {
      if (selected !== entry || !dialog.open) return
      const old = picture.querySelector('img')
      if (old) old.replaceWith(frame)
      else picture.prepend(frame)
    }
    frame.onerror = () => {
      if (selected === entry) picture.querySelector('img')?.remove()
    }
    frame.src = path
  }
  function openShelf(index: number) {
    layer = index
    shelves.forEach((s, i) => {
      s.hidden = i !== index
      buttons[i].setAttribute('aria-pressed', String(i === index))
    })
    const shelf = shelves[index]
    show(current && shelf.contains(current) ? current : shelf.querySelector<HTMLLIElement>('.folio-line')!)
  }
  buttons.forEach((b, i) => (b.onclick = () => openShelf(i)))
  for (const item of dialog.querySelectorAll<HTMLLIElement>('[data-preview]')) {
    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') show(item)
    })
    item.addEventListener('focusin', () => show(item))
  }
  let returnTo: HTMLButtonElement
  const chapters = dialog.querySelector<HTMLElement>('.chapter-menu')!
  const items = chapters.querySelector<HTMLElement>('.chapter-items')!
  const inline = document.querySelector<HTMLElement>('.on-page')!
  const compact = matchMedia('(max-width: 1040px)')
  const opener = document.querySelector<HTMLButtonElement>('.reading-line [data-guide]')!
  const name = opener.getAttribute('aria-label')!
  const sectionsName = chapters.querySelector('h2')!.textContent
  const labelOpener = () =>
    opener.setAttribute('aria-label', compact.matches ? name + ' · ' + sectionsName : name)
  compact.addEventListener('change', labelOpener)
  labelOpener()
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-guide]')) {
    button.hidden = false
    button.onclick = () => {
      returnTo = button
      chapters.hidden = !compact.matches || !button.closest('.reading-line')
      if (!chapters.hidden) {
        // Use the same chapter order and current marker as the full reading bar.
        const sections = [...inline.querySelectorAll('a[href^="#"]')]
        items.replaceChildren(...sections.map((link) => link.cloneNode(true)))
      }
      dialog.setAttribute(
        'aria-labelledby',
        chapters.hidden ? 'directory-name' : 'chapter-heading directory-name',
      )
      // WebKit may leave focus on the document after a pointer click. Give
      // the dialog a concrete control to return focus to on Escape.
      button.focus({ preventScroll: true })
      dialog.showModal()
      dialog.scrollTop = 0
      openShelf(current ? shelves.indexOf(current.closest('ol')!) : 0)
      close.focus({ preventScroll: true })
    }
  }
  dialog.addEventListener('close', () => {
    // Opening from the small menu collapses that menu and hides its button.
    if (returnTo.closest('#nav') && !returnTo.offsetWidth)
      document.querySelector<HTMLButtonElement>('.menu')!.focus({ preventScroll: true })
  })
  wide.addEventListener('change', () => {
    if (wide.matches && dialog.open) show(selected)
  })
  close.onclick = () => dialog.close()
  window.addEventListener('hashchange', () => {
    if (dialog.open) dialog.close()
  })
  dialog.addEventListener('click', (event) => {
    const a = (event.target as Element).closest('a')
    if (event.target === dialog || (a && !a.download && !event.ctrlKey && !event.metaKey && !event.shiftKey))
      dialog.close()
  })
  dialog.addEventListener('keydown', (event) => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
    const side = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const next = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (
      !chapters.hidden &&
      (side || next) &&
      (event.target === close || chapters.contains(event.target as Node))
    ) {
      const links = [...chapters.querySelectorAll('a')]
      const i = links.indexOf(event.target as HTMLAnchorElement)
      event.preventDefault()
      const target =
        i === -1
          ? (links.find((a) => a.hasAttribute('aria-current')) ?? links[0])
          : links[(i + (side || next) + links.length) % links.length]
      target.focus()
      return
    }
    if (side) {
      event.preventDefault()
      openShelf((layer + side + shelves.length) % shelves.length)
      buttons[layer].focus()
      return
    }
    const entries = [...shelves[layer].querySelectorAll<HTMLLIElement>('[data-preview]')]
    const index = entries.indexOf(selected)
    if (!next) return
    event.preventDefault()
    entries[(index + next + entries.length) % entries.length]
      .querySelector<HTMLAnchorElement>('.folio-name')!
      .focus()
  })
}

export function readingLine() {
  const ribbon = document.querySelector<HTMLElement>('.reading-line')!
  const line = ribbon.querySelector('i')!
  const other = ribbon.querySelector<HTMLAnchorElement>('[data-other]')!
  const links = [...ribbon.querySelectorAll<HTMLAnchorElement>('.on-page a[href^="#"],.reader-contact')]
  const headings = links.map((a) => document.getElementById(a.hash.slice(1))!)
  const first = headings[0]
  const compact = matchMedia('(max-width: 960px), (max-height: 575px)')
  let previous = scrollY,
    visible = false,
    current = -1
  function update() {
    const y = scrollY
    const below = first.getBoundingClientRect().top < ribbon.offsetHeight + 100
    const destination = location.hash === '#main' || location.hash === '#top'
    const keyboard =
      ribbon.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')
    // At a chapter link the browser reserves a strip for us. Fill that
    // space on phones too, then tuck it away on the next downward scroll.
    const chapter = location.hash && document.getElementById(location.hash.slice(1))
    const atLink =
      chapter &&
      Math.abs(
        chapter.getBoundingClientRect().top -
          parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) -
          parseFloat(getComputedStyle(chapter).scrollMarginTop),
      ) < 2
    if (!below || (destination && y < innerHeight * 0.5)) visible = false
    else if (!compact.matches || keyboard || y < previous - 4 || atLink) visible = true
    else if (y > previous + 3) visible = false
    previous = y
    if (ribbon.inert === visible) {
      ribbon.inert = !visible
      ribbon.classList.toggle('in-reading', visible)
    }
    if (!visible) return
    const checkpoint = innerHeight * 0.29
    // Two headings can sit side by side on a wide screen. Keep an explicit
    // chapter jump selected until the reader scrolls away from that target.
    const target = chapter && atLink ? headings.indexOf(chapter) : -1
    let index = Math.max(0, target)
    if (target === -1) {
      for (let i = 1; i < headings.length; i++)
        if (headings[i].getBoundingClientRect().top <= checkpoint) index = i
    }
    const range = document.documentElement.scrollHeight - innerHeight
    if (y >= range - 2) index = headings.length - 1
    if (index !== current) {
      links[current]?.removeAttribute('aria-current')
      current = index
      links[index].setAttribute('aria-current', 'location')
    }
    line.style.transform = `scaleX(${Math.min(1, y / Math.max(1, range))})`
  }
  function matchChapter() {
    other.hash = links[current]?.hash ?? location.hash
    if (
      location.hash === '#setup-' + other.hash.slice(1) &&
      document.querySelector('.run-setup[open]:target')
    )
      other.hash = location.hash
    if (other.hash === '#about' && location.hash === '#go') other.hash = 'go'
    if (other.hash === '#projects' && document.querySelector('.findings.open'))
      other.hash = document.querySelector('#examples[open]') ? 'examples' : 'results'
    if (other.hash === '#projects' && document.querySelector('.collection.rows')) {
      const topic = document.querySelector<HTMLElement>('[data-topic][aria-pressed=true]')?.dataset.topic
      other.hash = topic ? 'topic-' + topic : 'index'
    }
    if (other.hash === '#experiments')
      other.hash = document.querySelector<HTMLInputElement>('[name=sketch]:checked')!.value
    other.search = document.querySelector<HTMLAnchorElement>('.language')!.search
  }
  other.addEventListener('click', matchChapter)
  ribbon.inert = true
  ribbon.hidden = false
  update()
  window.addEventListener('pageshow', update)
  window.addEventListener('hashchange', update)
  window.addEventListener('scroll', update, { passive: true })
  new ResizeObserver(update).observe(document.body)
}
