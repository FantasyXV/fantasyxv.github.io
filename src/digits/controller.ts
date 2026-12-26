import type { StationOptions } from '../studies/boot'
import { switchLang } from '../html'
import { correct, decode, readDigit } from './network'
import { examples, numerals, raster, type Dot, type Hand } from './ink'
import { accuracyTable, compareDigits, impact, type Update } from './impact'
import { pct, tally } from './scorecard'
import { shareLink } from '../browser/demo-link'
import { showCommand } from '../browser/copy'

// The saved trials work even if the separate model download fails. Changing
// the trial never draws on the visitor's pad or modifies the model.
function trials({ l, select }: StationOptions) {
  const section = document.getElementById('impact')!
  const rows: Update[] = JSON.parse(section.dataset.updates!)
  const drawing = section.querySelector<HTMLSelectElement>('[data-drawing]')!
  const target = section.querySelector<HTMLSelectElement>('[data-lesson-label]')!
  const link = section.querySelector<HTMLAnchorElement>('[data-load-lesson]')!
  const specimens = section.querySelectorAll<SVGGElement>('[data-specimen]')
  const command = section.querySelector<HTMLElement>('[data-rerun=digits]')!
  function show(index: number, label: string) {
    drawing.selectedIndex = index
    target.value = label
    specimens.forEach((g, i) => (g.style.display = i === index ? 'inline' : 'none'))
    const result = impact(rows, numerals[index], Number(label))
    showCommand(command, `python -m digit_reader demo ${numerals[index]} --teach ${Number(label)}`)
    section.querySelector('[data-impact]')!.innerHTML = compareDigits(l, result)
    section.querySelector('[data-changes]')!.innerHTML = accuracyTable(l, result)
    link.search = select(index, { label })
    return link.search
  }
  drawing.onchange = target.onchange = () => {
    const query = show(drawing.selectedIndex, target.value)
    history.replaceState(history.state, '', query + '#impact')
  }
  drawing.disabled = target.disabled = false
  shareLink(l, 'impact', () => link.search)
  return { show, link, drawing, target }
}

export async function start(options: StationOptions) {
  const { l, root, initial } = options
  const params = new URLSearchParams(location.search)
  const requested = params.get('label') ?? ''
  const firstLabel = /^[0-9]$/.test(requested) ? requested : '9'
  const trial = trials(options)
  trial.show(initial, firstLabel)
  const t = switchLang(l)
  const get = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const tallyButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-tally]')]
  for (const [i, b] of tallyButtons.entries()) {
    b.disabled = false
    b.onclick = () => {
      for (const other of tallyButtons) other.setAttribute('aria-pressed', String(b === other))
      document.querySelector('[data-totals]')!.innerHTML = tally(l, i)
    }
  }
  const response = await fetch('/models/digits.bin')
  if (!response.ok) throw Error('Could not load digit model')
  const trained = decode(await response.arrayBuffer())
  const svg = get<SVGSVGElement>('[data-pad]'),
    drawing = get<SVGGElement>('[data-strokes]')
  const erase = get<HTMLButtonElement>('[data-clear]'),
    undo = get<HTMLButtonElement>('[data-undo]')
  const samples = [...root.querySelectorAll<HTMLButtonElement>('[data-numeral]')]
  const save = get<HTMLButtonElement>('[data-save-ink]')
  const inkFile = get('.digit-save')
  const impactLink = get<HTMLAnchorElement>('[data-impact-link]')
  const sampleLink = get('[data-link-to="demo"]')
  const teach = get<HTMLButtonElement>('[data-teach]'),
    answer = get<HTMLSelectElement>('[data-label]')
  const restore = get<HTMLButtonElement>('[data-revert]'),
    lesson = get('[data-lesson]')
  function labelPad(value: string) {
    answer.value = value
    showCommand(inkFile, `python -m digit_reader read digit-ink.json --teach ${Number(value)} --preview`)
  }
  labelPad(firstLabel)
  const best = get('[data-prediction]'),
    score = get('[data-best]'),
    report = get('[data-result]')
  const odds = [...root.querySelectorAll<HTMLElement>('.digit-odds li')]
  const pixels = get<HTMLCanvasElement>('[data-pixels]').getContext('2d')
  const units = get<HTMLCanvasElement>('[data-units]').getContext('2d')
  let ink: Hand = [],
    sample = -1,
    pen: number | undefined
  let base: ReturnType<typeof readDigit> | undefined,
    frame = 0
  function render(result?: ReturnType<typeof readDigit>) {
    best.textContent = String(result?.guess ?? '–')
    score.textContent = result ? pct(result.scores[result.guess]) : '–'
    for (const [i, row] of odds.entries()) {
      const value = result?.scores[i] ?? 0
      row.classList.toggle('is-best', i === result?.guess)
      row.querySelector('b')!.style.width = 100 * value + '%'
      row.lastElementChild!.textContent = result ? pct(value) : '–'
    }
    pixels?.clearRect(0, 0, 28, 28)
    units?.clearRect(0, 0, 256, 128)
    if (result && pixels) {
      pixels.fillStyle = '#85fade'
      result.pixels.forEach((value, i) => {
        pixels.globalAlpha = value
        pixels.fillRect(i % 28, Math.floor(i / 28), 1, 1)
      })
    }
    if (result && units) {
      units.fillStyle = '#8deedc'
      result.hidden.forEach((v, i) => {
        units.globalAlpha = 0.12 + 0.88 * v
        units.beginPath()
        units.arc((i % 16) * 16 + 8, Math.floor(i / 16) * 16 + 8, 5.6, 0, Math.PI * 2)
        units.fill()
      })
    }
    if (pen === undefined)
      report.textContent = result
        ? t('Read as ', '辨識為 ') + result.guess + ' · ' + score.textContent
        : t('Empty pad', '空白')
  }
  function redraw() {
    cancelAnimationFrame(frame)
    frame = 0
    const img = raster(ink)
    base = img.some((v) => v > 0) ? readDigit(trained, img) : undefined
    save.disabled = answer.disabled = teach.disabled = !base
    sampleLink.hidden = sample < 0
    restore.hidden = impactLink.hidden = true
    trial.link.target = sample < 0 && ink.length ? '_blank' : '_self'
    lesson.textContent = ''
    get('[data-blank]').hidden = ink.length > 0
    undo.disabled = ink.length === 0 || sample !== -1
    erase.disabled = ink.length === 0
    drawing.replaceChildren(
      ...ink.map((line) => {
        const stroke = document.createElementNS(svg.namespaceURI!, 'polyline')
        stroke.setAttribute('points', line.join(' '))
        return stroke
      }),
    )
    samples.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === sample)))
    render(base)
  }
  function example(i: number) {
    pen = undefined
    sample = i
    ink = examples[i] ?? []
    if (i >= 0) trial.show(i, answer.value)
    redraw()
  }
  samples.forEach((b, i) => (b.onclick = () => example(i)))
  trial.link.onclick = (event) => {
    if (trial.link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return
    labelPad(trial.target.value)
    example(trial.drawing.selectedIndex)
  }
  save.onclick = () => {
    const blob = new Blob([JSON.stringify({ version: 1, strokes: ink }) + '\n'], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = 'digit-ink.json'
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  erase.onclick = () => example(-1)
  undo.onclick = () => {
    pen = undefined
    ink.pop()
    redraw()
  }
  function point(e: PointerEvent): Dot {
    const { x, y, width, height } = svg.getBoundingClientRect()
    const scale = (amount: number) => Math.round(Math.min(1, Math.max(0, amount)) * 1000) / 10
    return [scale((e.clientX - x) / width), scale((e.clientY - y) / height)]
  }
  svg.onpointerdown = (e) => {
    if (e.button !== 0 || pen !== undefined) return
    svg.setPointerCapture(e.pointerId)
    pen = e.pointerId
    if (sample !== -1) {
      ink = []
      sample = -1
    }
    ink.push([point(e)])
    redraw()
  }
  function add(e: PointerEvent) {
    const a = point(e)
    const line = ink[ink.length - 1],
      prev = line[line.length - 1]
    if (Math.hypot(prev[0] - a[0], prev[1] - a[1]) > 0.45) line.push(a)
  }
  svg.onpointermove = (e) => {
    if (e.pointerId !== pen) return
    const events = e.getCoalescedEvents?.()
    if (events?.length) for (const event of events) add(event)
    else add(e)
    if (!frame) frame = requestAnimationFrame(redraw)
  }
  function finish(e: PointerEvent) {
    if (e.pointerId !== pen) return
    if (e.type === 'pointerup') add(e)
    pen = undefined
    redraw()
  }
  svg.onpointerup = svg.onpointercancel = svg.onlostpointercapture = finish
  function reset() {
    render(base)
    restore.hidden = impactLink.hidden = true
    teach.disabled = !base
    lesson.textContent = ''
  }
  answer.onchange = () => {
    reset()
    labelPad(answer.value)
    if (sample >= 0) trial.show(sample, answer.value)
  }
  impactLink.onclick = () => {
    if (sample < 0) return
    const query = trial.show(sample, answer.value)
    history.replaceState(history.state, '', query + location.hash)
  }
  restore.onclick = () => {
    reset()
    teach.focus()
  }
  function teachOnce() {
    if (!base) return
    const label = Number(answer.value)
    const adjusted = readDigit(correct(trained, base, label), base.pixels)
    render(adjusted)
    restore.hidden = false
    if (sample >= 0) {
      trial.show(sample, answer.value)
      impactLink.hidden = false
    }
    teach.disabled = true
    const before = pct(base.scores[label]),
      after = pct(adjusted.scores[label])
    lesson.textContent =
      t('Score for ', '標記 ') +
      label +
      t(' after one update', ' 更新一次後的分數') +
      '  ·  ' +
      before +
      ' → ' +
      after
  }
  teach.onclick = () => {
    teachOnce()
    restore.focus({ preventScroll: true })
  }
  sample = initial
  ink = examples[initial]
  redraw()
  if (
    params.get('trained') === '1' &&
    params.get('digit') === String(numerals[initial]) &&
    requested === firstLabel
  )
    teachOnce()

  // Only built-in samples get links. Freehand strokes leave the pad only
  // when the visitor explicitly downloads a drawing.
  function sampleQuery() {
    if (sample < 0) return ''
    return 'digit=' + numerals[sample] + '&label=' + answer.value + (restore.hidden ? '' : '&trained=1')
  }
  shareLink(l, 'demo', sampleQuery)
  for (const language of document.querySelectorAll<HTMLAnchorElement>('.language,[data-other]')) {
    language.addEventListener('click', () => {
      if (language.hash === '#demo') language.search = sampleQuery()
    })
  }
}
