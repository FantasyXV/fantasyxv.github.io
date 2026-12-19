import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { defaults, moment, production, schedule, visitLog, workshop, type Kind, type Line } from './model'
import { batches, encodeSetup, intervals, readSetup, settings, stationLimit } from './setup'
import { timing } from './timing'
import { showRunSheet } from './sheet'
import { stationName, workshopView } from './view'
import { showWatch } from './watch'
import { translateDemo } from '../browser/demo-link'
import { fillTrack } from '../browser/slider'

export function startLine(host: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const editor = host.querySelector<HTMLElement>('.line-editor')!
  const get = <E extends HTMLElement = HTMLElement>(s: string) => editor.querySelector<E>(s)!
  const key = (k: string) => get<HTMLButtonElement>('[data-line-' + k + ']')
  const select = (k: string) => get<HTMLSelectElement>('#' + k)
  const name = stationName(l)
  const sec = (v: number) => +v.toFixed(2) + t('\u00a0s', '\u00a0秒')
  const option = (v: number | string, text: string) => `<option value="${v}">${text}</option>`
  const scene = select('line-scenario'),
    pick = select('station-kind'),
    unit = select('unit')
  const count = select('part-count'),
    feed = select('feed-gap'),
    add = select('machine-add')
  const setting = get<HTMLInputElement>('#cycle')
  const bar = get<HTMLInputElement>('[data-time]')
  const play = key('play')
  const paceButton = key('pace')
  const figure = get('.batch-pace')
  const stage = get('.line-stage')
  const pace = timing(figure, l, sec)
  const paceUnit = select('pace-unit')
  const speed = get<HTMLSelectElement>('[data-speed]')
  const clock = get('[data-clock]'),
    out = get('[data-output]')
  const track = get<HTMLDetailsElement>('.line-report')
  const saved = get('[data-delta]'),
    report = get('tbody')
  const dialog = host.querySelector<HTMLDialogElement>('.line-zoom')!
  const mount = host.querySelector<HTMLElement>('.line-mount')!
  const code = new URLSearchParams(location.search).get('line')
  const restored = code !== null ? readSetup(code) : undefined
  let baseline = schedule(restored?.origin === 'floor' ? production : workshop)
  let run = restored ? schedule(restored.line) : baseline,
    reference = baseline
  const endTime = () => (figure.hidden ? run.duration : Math.max(run.duration, reference.duration))
  let at = restored?.time ?? run.block!.at,
    selected = restored?.selected ?? 2,
    focusPart = restored?.part ?? 5
  let ticker = 0,
    anchor = 0,
    changing = false
  type Edit = { line: Line; selected: number; part: number; time: number; baseline: typeof run }
  const history: Edit[] = []
  const draw = workshopView(editor, l, choose, restored?.view === 'plan')
  let values: number[] = []
  count.innerHTML = batches.map((n) => option(n, String(n))).join('')
  feed.innerHTML = intervals.map((n) => option(n, sec(n))).join('')
  add.innerHTML =
    option('', t('Add station…', '選擇工站…')) +
    Object.keys(defaults)
      .map((k) => option(k, name({ kind: k as Kind, value: 0 })))
      .join('')

  function remember() {
    history.push({ line: run.line, selected, part: focusPart, time: at, baseline })
    if (history.length > 24) history.shift()
  }
  function pause() {
    if (ticker) cancelAnimationFrame(ticker)
    ticker = 0
    play.innerHTML = icon('play') + '<span>' + t('Run', '播放') + '</span>'
    play.setAttribute('aria-label', t('Run batch', '播放批次'))
  }
  function paint() {
    const snap = moment(run, at)
    clock.textContent = at.toFixed(2) + ' / ' + sec(endTime())
    bar.value = String(at)
    bar.style.setProperty('--fill', (at * 100) / endTime() + '%')
    bar.setAttribute('aria-valuetext', sec(at))
    out.textContent = snap.done + ' / ' + run.line.batch
    if (figure.hidden) draw(run.line, snap, selected, focusPart)
    else pace.paint(at, snap.done, reference)
    if (track.open) {
      const part = run.parts[focusPart - 1]
      const visit = part.visits.find((v) => v.leave > at && v.start <= at)
      report
        .querySelectorAll('tr')
        .forEach((r) => r.classList.toggle('in-progress', !!visit && Number(r.dataset.i) === visit.station))
    }
  }
  function go(time: number) {
    pause()
    at = Math.max(0, Math.min(time, endTime()))
    paint()
  }
  function tick(now: number) {
    at = Math.min(endTime(), at + (Math.max(0, now - anchor) / 1000) * Number(speed.value))
    anchor = now
    paint()
    if (at >= endTime()) pause()
    else ticker = requestAnimationFrame(tick)
  }
  play.onclick = () => {
    if (ticker) return pause()
    if (at >= endTime()) at = 0
    play.innerHTML = icon('pause') + '<span>' + t('Pause', '暫停') + '</span>'
    play.setAttribute('aria-label', t('Pause playback', '暫停播放'))
    anchor = performance.now()
    ticker = requestAnimationFrame(tick)
  }
  key('start').onclick = () => go(0)
  key('end').onclick = () => go(endTime())
  function showTiming(show: boolean) {
    stage.hidden = show
    figure.hidden = !show
    paceButton.setAttribute('aria-expanded', String(show))
    paceButton.innerHTML = show
      ? icon('left') + t('View line', '看產線')
      : icon('steps') + t('Timing', '時間圖')
  }
  paceButton.onclick = () => {
    showTiming(figure.hidden)
    bar.max = String(endTime())
    partLog()
    go(at)
  }
  pace.scrub.oninput = () => go(+pace.scrub.value)
  bar.oninput = () => go(+bar.value)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && ticker) pause()
  }).observe(editor)
  function coach() {
    const { block, line } = run
    const jump = key('block')
    jump.disabled = !block
    jump.querySelector('span')!.textContent = block
      ? t('First block · ', '首次堵塞 · ') + sec(block.at)
      : t('No blockage', '沒有堵塞')
    let insight = ''
    if (block) {
      const i = block.station
      const visits = run.parts[block.id - 1].visits
      const held = visits.findIndex((v) => v.station === i && v.leave > v.end && v.end === block.at)
      const later = visits[held],
        next = visits[held + 1]
      const part = 'U' + block.id
      const station = name(line.stations[i])
      const duration = sec(later.leave - later.end)
      insight = t(
        `${part} waits ${duration} at ${station.toLowerCase()} for space downstream.`,
        `${part} 卡在${station}，等了 ${duration} 才有空位往下送。`,
      )
      if (line.stations[next.station].kind === 'buffer' && next.leave > next.end) {
        const queue = sec(next.leave - next.end)
        insight = t(
          `${part} waits ${duration} at the ${station.toLowerCase()}, then ${queue} in the buffer.`,
          `${part} 在${station}卡了 ${duration}，進暫存區後又等了 ${queue}。`,
        )
      }
    } else {
      const first = run.parts[0].done
      const last = run.parts[run.parts.length - 2]?.done
      insight =
        last === undefined
          ? t(`One part finishes in ${sec(first)}.`, `一件耗時 ${sec(first)}。`)
          : t(
              `First part at ${sec(first)}. The last two finish ${sec(run.duration - last)} apart.`,
              `首件在 ${sec(first)} 完工，最後兩件間隔 ${sec(run.duration - last)}。`,
            )
    }
    get('[data-batch-action]').textContent = insight
  }
  function partLog() {
    const trace = run.parts[focusPart - 1]
    showWatch(l, trace)
    unit.value = paceUnit.value = String(focusPart)
    if (!figure.hidden) pace.plot(run, reference, focusPart, endTime())
    get('[data-track-title]').textContent = track.open
      ? ''
      : `U${trace.id} · ${sec(trace.enter)} → ${sec(trace.done)}`
    report.innerHTML = run.line.stations
      .map((s, i) => {
        const entries = trace.visits.filter((v) => v.station === i)
        if (!entries.length) return ''
        const at = entries[0].start
        const wait = entries.reduce((a, b) => a + b.leave - b.end, 0)
        return `<tr data-i="${i}"><th scope="row"><button type="button" data-arrival="${at}" aria-label="${t('Visit', '前往')} ${name(s, i)} · ${sec(at)}">${name(s, i)}</button></th><td>${at}</td>
      <td>${wait}</td><td>${entries[entries.length - 1].leave}</td></tr>`
      })
      .join('')
  }
  function panel() {
    const selectedStation = run.line.stations[selected]
    const { kind, value } = selectedStation
    values = settings(kind)
    pick.value = String(selected)
    setting.min = '0'
    setting.step = '1'
    setting.max = String(values.length - 1)
    const index = values.indexOf(value)
    setting.value = String(index)
    fillTrack(setting)
    const text = kind === 'buffer' ? String(value) : sec(value)
    get('[data-cycle-label]').textContent =
      kind === 'conveyor'
        ? t('Time per 0.5 m', '每半公尺耗時')
        : kind === 'buffer'
          ? t('Buffer places', '暫存位置')
          : t('Cycle per part', '單件週期')
    get('[data-cycle-value]').textContent = text
    setting.setAttribute('aria-valuetext', text)
    key('subtract').disabled = index <= 0
    key('add').disabled = index >= values.length - 1
    const example = key('example')
    let preset: number
    if (kind === 'buffer') preset = value > 2 ? 2 : 4
    else if (kind === 'machine') preset = value > 1 ? 1 : 3
    else preset = value > 0.5 ? 0.5 : 2
    const action =
      kind === 'buffer'
        ? t(`Try ${preset} places`, `試試 ${preset} 個位置`)
        : t(`Try ${sec(preset)}`, `試試 ${sec(preset)}`)
    example.innerHTML = action + icon('arrow')
    example.onclick = () => setValue(preset)
    key('earlier').disabled = selected === 0
    key('later').disabled = selected === run.line.stations.length - 1
    key('remove').disabled =
      run.line.stations.filter((s) => s.kind !== 'buffer').length === 1 && kind !== 'buffer'
    add.disabled = run.line.stations.length >= stationLimit
    add.options[0].text = add.disabled ? t('12 stations max.', '已達 12 站') : t('Add station…', '選擇工站…')
  }
  function rebuild() {
    pause()
    const { line, duration } = run
    scene.value = baseline.line === production ? 'floor' : 'mill'
    pick.innerHTML = line.stations.map((s, i) => option(i, name(s, i))).join('')
    count.value = String(line.batch)
    feed.value = String(line.feed)
    key('undo').disabled = !history.length
    // Re-run the original route with the same number of parts for both views.
    reference =
      line.batch === baseline.line.batch ? baseline : schedule({ ...baseline.line, batch: line.batch })
    bar.max = String(endTime())
    at = Math.min(at, endTime())
    focusPart = Math.min(focusPart, line.batch)
    unit.innerHTML = paceUnit.innerHTML = run.parts.map((p) => option(p.id, 'U' + p.id)).join('')
    get('[data-duration]').textContent = sec(duration)
    const initial = reference.duration
    const diff = initial - duration
    saved.textContent =
      run.line === baseline.line
        ? t('Initial run', '初始批次')
        : diff === 0
          ? t('Same as original line', '與原產線相同')
          : t(
              `${sec(Math.abs(diff))} ${diff > 0 ? 'faster' : 'slower'} than ${sec(initial)}`,
              `比原本 ${sec(initial)} ${diff > 0 ? '快' : '慢'} ${sec(Math.abs(diff))}`,
            )
    saved.className = diff > 0 ? 'saving' : diff < 0 ? 'lag' : ''
    panel()
    partLog()
    coach()
    paint()
  }
  function choose(i: number) {
    selected = i
    panel()
    paint()
  }
  function edit(change: (line: Line) => void, record = true) {
    if (record) remember()
    const line = structuredClone(run.line)
    change(line)
    run = schedule(line)
    rebuild()
  }
  function setValue(value: number, record = true) {
    edit((line) => {
      line.stations[selected].value = value
    }, record)
  }
  function preset() {
    remember()
    baseline = run = schedule(scene.value === 'mill' ? workshop : production)
    selected = run.line.stations.findIndex((s) => s.kind === 'machine')
    at = run.block!.at
    focusPart = run.block!.id
    rebuild()
  }
  function move(delta: number) {
    edit((line) => {
      const [s] = line.stations.splice(selected, 1)
      selected += delta
      line.stations.splice(selected, 0, s)
    })
  }
  scene.onchange = preset
  key('reset').onclick = preset
  key('undo').onclick = () => {
    const previous = history.pop()
    if (!previous) return
    run = schedule(previous.line)
    baseline = previous.baseline
    selected = previous.selected
    at = previous.time
    focusPart = previous.part
    rebuild()
  }
  key('block').onclick = () => {
    if (!run.block) return
    focusPart = run.block.id
    partLog()
    go(run.block.at)
  }
  pick.onchange = () => choose(+pick.value)
  setting.oninput = () => {
    setValue(values[+setting.value], !changing)
    changing = true
  }
  setting.onchange = setting.onblur = () => {
    changing = false
  }
  key('subtract').onclick = () => setValue(values[+setting.value - 1])
  key('add').onclick = () => setValue(values[+setting.value + 1])
  count.onchange = () =>
    edit((line) => {
      line.batch = +count.value
    })
  feed.onchange = () =>
    edit((line) => {
      line.feed = +feed.value
    })
  key('earlier').onclick = () => move(-1)
  key('later').onclick = () => move(1)
  key('remove').onclick = () =>
    edit((line) => {
      line.stations.splice(selected, 1)
      selected = Math.min(selected, line.stations.length - 1)
    })
  add.onchange = () => {
    if (!add.value) return
    const kind = add.value as Kind
    edit((line) => {
      const value = defaults[kind]
      line.stations.splice(
        ++selected,
        0,
        kind === 'conveyor' ? { kind, value, sections: 4 } : { kind, value },
      )
    })
    add.value = ''
  }
  track.ontoggle = () => {
    partLog()
    paint()
  }
  unit.onchange = paceUnit.onchange = (event) => {
    focusPart = +(event.currentTarget as HTMLSelectElement).value
    partLog()
    go(run.parts[focusPart - 1].enter)
  }
  report.onclick = (event) => {
    const row = (event.target as HTMLElement).closest<HTMLTableRowElement>('tr')
    if (!row) return
    choose(+row.dataset.i!)
    go(+row.querySelector<HTMLElement>('[data-arrival]')!.dataset.arrival!)
  }
  function downloadVisits() {
    const file = URL.createObjectURL(new Blob([visitLog(run)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = file
    link.download = 'simulated-line-visits.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(file), 1000)
  }
  key('csv').onclick = downloadVisits
  const expand = key('expand')
  function fit(open: boolean) {
    const text = open ? t('Close expanded view', '關閉放大檢視') : t('Expand editor', '放大編輯器')
    expand.setAttribute('aria-label', text)
    expand.title = text
    expand.innerHTML = icon(open ? 'collapse' : 'expand')
    expand.focus({ preventScroll: true })
  }
  expand.onclick = () => {
    if (dialog.open) {
      dialog.close()
      return
    }
    mount.style.minHeight = editor.offsetHeight + 'px'
    dialog.append(editor)
    dialog.showModal()
    fit(true)
  }
  dialog.onclose = () => {
    mount.append(editor)
    mount.style.minHeight = ''
    fit(false)
  }
  const message = get('.line-share [role=status]')
  const manual = get<HTMLInputElement>('.line-share input')
  const share = key('link')
  let dismiss = 0
  function linkMessage(text = '', link = '') {
    clearTimeout(dismiss)
    message.textContent = text
    manual.hidden = !link
    manual.value = link
    if (link) {
      manual.focus()
      manual.select()
    } else if (text) dismiss = window.setTimeout(() => linkMessage(), 3900)
  }
  key('dismiss').onclick = () => {
    linkMessage()
    share.focus({ preventScroll: true })
  }
  function search() {
    return (
      '?line=' +
      encodeSetup({
        origin: baseline.line === production ? 'floor' : 'mill',
        line: run.line,
        selected,
        part: focusPart,
        time: at,
        view: !figure.hidden ? 'timing' : get('canvas').hidden ? 'plan' : 'model',
      })
    )
  }
  const runURL = () => location.origin + location.pathname + search() + '#demo'
  key('sheet').onclick = () => {
    pause()
    showRunSheet(l, run, reference, runURL(), downloadVisits, (id) => {
      const visits = run.parts[id - 1].visits
      const wait = visits.find((v) => v.leave > v.end)
      focusPart = id
      selected = (wait ?? visits[0]).station
      panel()
      partLog()
      go(wait?.end ?? visits[0].start)
      const focus = figure.hidden ? bar : pace.scrub
      focus.focus({ preventScroll: true })
      get('.line-player').scrollIntoView({ block: 'center', behavior: 'instant' })
    })
  }
  share.onclick = async () => {
    pause()
    const link = runURL()
    try {
      await navigator.clipboard.writeText(link)
      linkMessage(t('Link copied at ', '已複製連結，時間 ') + sec(at))
    } catch {
      linkMessage(t('Copy this link', '請手動複製'), link)
    }
  }
  translateDemo(search)
  showTiming(restored?.view === 'timing')
  if (code !== null && !restored)
    linkMessage(t('This setup is invalid. The original workshop is open.', '設定無效，已開啟原始產線。'))
  rebuild()
  editor.inert = false
}
