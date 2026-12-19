import { sceneLink } from '../browser/scene-link'
import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { type Note, durationOf, measures, midiFile, nocturne, noteName } from './score'
import { instrument, mediaInstrument, readKeys } from './sound'
import { skyline } from './skyline'
import type { musicStand } from './stand'

type Held = { midi: number; start: number; stop: (end: number) => void; entry?: Note }
type Session = {
  kind: 'score' | 'take' | number
  notes: Note[]
  start: number
  release: Array<(t: number) => void>
}
const timeLabel = (seconds: number) => '0:' + String(Math.ceil(seconds)).padStart(2, '0')

export function setupPiano(dialog: HTMLDialogElement, l: Lang) {
  const t = switchLang(l)
  const get = <T extends HTMLElement = HTMLElement>(q: string) => dialog.querySelector<T>(q)!
  const keys = [...dialog.querySelectorAll<HTMLButtonElement>('[data-note]')]
  const playScore = get<HTMLButtonElement>('[data-score]')
  const toggle = get<HTMLButtonElement>('[data-sheet]')
  const panel = get('#score')
  let stand: ReturnType<typeof musicStand> | undefined
  const mark = get('[data-elapsed]')
  const phrases = [...dialog.querySelectorAll<HTMLButtonElement>('[data-phrase]')]
  const shifts = [...dialog.querySelectorAll<HTMLButtonElement>('[data-transpose]')]
  const range = get('[data-range]')
  const record = get<HTMLButtonElement>('[data-record]')
  const listen = get<HTMLButtonElement>('[data-listen]')
  const clear = get<HTMLButtonElement>('[data-new-take]')
  const download = get<HTMLAnchorElement>('[data-midi]')
  const status = get('[role=status]')
  const guide = get('#key-guide')
  const narrow = matchMedia('(max-width:680px)')
  const defaultHelp = guide.textContent!
  const hands = new Map<string, Held>()
  let octave = 0,
    frame = 0
  let lights: SVGGElement[] = []
  let bank: Map<number, AudioBuffer> | undefined
  let samples: Promise<void> | undefined
  let ctx: AudioContext | undefined
  let strike: ReturnType<typeof instrument> | undefined
  let session: Session | undefined
  let recording = false,
    firstKey = 0,
    until = 0
  const take: Note[] = []
  let previous: Note[] = []
  function updateGuide() {
    if (recording) return
    guide.textContent = take.length
      ? t('Your take stays in this tab.', '錄製的琴鍵只會留在這個分頁。')
      : previous.length
        ? t('Take cleared.', '已清除錄製的琴鍵。')
        : narrow.matches
          ? t('Tap or slide across the keys.', '輕觸或滑過琴鍵。')
          : defaultHelp
  }
  const height = (i: number) => 48 + i + 12 * octave

  function illuminate(current: Note[] = []) {
    const active = new Set(current.map((n) => n.midi))
    for (const held of hands.values()) active.add(held.midi)
    keys.forEach((key, i) => key.classList.toggle('sounding', active.has(height(i))))
    lights.forEach((el, i) => el.classList.toggle('lit', active.has(48 + i)))
  }
  function transpose(shift: number) {
    const min = narrow.matches ? -1 : 0
    octave = Math.max(min, Math.min(1, shift))
    shifts[0].disabled = octave === min
    shifts[1].disabled = octave === 1
    range.textContent = noteName(height(narrow.matches ? 12 : 0)) + ' – ' + noteName(height(24))
    keys.forEach((key, i) => {
      const name = noteName(height(i))
      key.setAttribute('aria-label', name + ' · ' + key.getAttribute('aria-keyshortcuts'))
      key.title = name
    })
    illuminate()
    updateGuide()
  }

  function error(cause: unknown) {
    console.warn('Piano audio unavailable', cause)
    status.textContent = t(
      'This browser could not play sound. You can still save the MIDI.',
      '瀏覽器無法播放聲音，仍可下載 MIDI。',
    )
  }
  const clock = {
    get currentTime() {
      return performance.now() / 1000
    },
  }
  function enable() {
    if (!window.AudioContext) {
      strike ??= mediaInstrument((cause) => {
        silence()
        error(cause)
      })
      return clock
    }
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioContext({ latencyHint: 'interactive' })
        strike = instrument(ctx)
      }
      if (ctx.state !== 'running') {
        const current = ctx
        void current.resume().catch((cause) => {
          if (ctx !== current) return
          silence()
          error(cause)
        })
      }
      return ctx
    } catch (cause) {
      error(cause)
    }
  }
  function transport() {
    const all = session?.kind === 'score',
      playingTake = session?.kind === 'take'
    playScore.setAttribute('aria-pressed', String(all))
    listen.setAttribute('aria-pressed', String(playingTake))
    playScore.disabled = recording
    playScore.innerHTML =
      (all ? icon('stop') : icon('play')) +
      '<span>' +
      (all ? t('Stop', '停止') : t('Play étude', '播放小品')) +
      '</span>'
    mark.textContent = timeLabel(durationOf(nocturne))
    playScore.append(mark)
    phrases.forEach((button, i) => {
      button.disabled = recording
      button.setAttribute('aria-pressed', String(session?.kind === i))
      button.classList.toggle('following', session?.kind === i)
    })
    record.hidden = !recording && !!take.length
    record.innerHTML = recording
      ? icon('stop') + t('Finish', '完成')
      : '<i aria-hidden="true"></i>' + t('Record keys', '錄下琴鍵')
    record.classList.toggle('rolling', recording)
    listen.hidden = recording || !take.length
    clear.hidden = recording || (!take.length && !previous.length)
    clear.innerHTML = icon(previous.length ? 'undo' : 'clear')
    clear.setAttribute(
      'aria-label',
      previous.length ? t('Undo clear', '復原清除') : t('Clear take', '清除錄製'),
    )
    clear.title = clear.getAttribute('aria-label')!
    listen.innerHTML =
      (playingTake ? icon('stop') : icon('play')) + (playingTake ? t('Stop', '停止') : t('Replay', '回放'))
    download.hidden = recording
    stand?.state(typeof session?.kind === 'number' ? session.kind : -1, recording)
    updateGuide()
  }
  function saveMidi() {
    if (download.href) URL.revokeObjectURL(download.href)
    download.href = URL.createObjectURL(
      new Blob([midiFile(take.length ? take : nocturne)], { type: 'audio/midi' }),
    )
    download.download = take.length ? 'My-take.mid' : 'Taipei-in-Four-Tones.mid'
    download.querySelector('span')!.textContent = take.length
      ? t('Save MIDI', '下載 MIDI')
      : t('Étude MIDI', '小品 MIDI')
  }
  function stop() {
    if (!session) return
    cancelAnimationFrame(frame)
    for (const release of session.release) release((ctx ?? clock).currentTime)
    session = undefined
    transport()
    illuminate()
  }
  function tick() {
    if (!session) return
    const { start, notes, kind } = session
    const now = (ctx ?? clock).currentTime - start
    const remaining = durationOf(notes) - now
    if (remaining <= 0) {
      stop()
      return
    }
    if (kind === 'score') {
      const index = measures.reduce((last, m, i) => (m.start <= now ? i : last), 0)
      const shape = measures[index].shape
      if (!panel.hidden) stand?.follow(index, now)
      phrases.forEach((button, i) => button.classList.toggle('following', shape === i))
      const label = timeLabel(remaining)
      if (mark.textContent !== label) mark.textContent = label
    } else if (typeof kind === 'number' && !panel.hidden) stand?.follow(kind, now + measures[kind].start)
    illuminate(notes.filter((n) => now >= n.time && now < n.time + n.duration))
    frame = requestAnimationFrame(tick)
  }
  async function play(kind: Session['kind']) {
    const same = session?.kind === kind
    stop()
    if (same || recording) return
    const audio = enable()
    if (!audio) return
    const notes =
      typeof kind === 'number'
        ? measures[kind].notes.map((n) => ({ ...n, time: n.time - measures[kind].start }))
        : kind === 'score'
          ? nocturne
          : take
    const run: Session = { kind, notes, start: 0, release: [] }
    session = run
    transport()
    // Give the sampled instrument a moment on slow networks. A local synth
    // keeps both the study and the keyboard playable offline.
    if (samples && !bank) await Promise.race([samples, new Promise((resolve) => setTimeout(resolve, 850))])
    if (session !== run || !dialog.open) return
    run.start = audio.currentTime + 0.03
    for (const note of notes) {
      const at = run.start + note.time
      const end = strike!(bank, note.midi, at, note.strength)
      end(at + note.duration)
      run.release.push(end)
    }
    tick()
  }

  function up(id: string) {
    const held = hands.get(id)
    if (!held) return
    hands.delete(id)
    held.stop(Math.max(held.start + 0.075, (ctx ?? clock).currentTime))
    if (held.entry)
      held.entry.duration = Math.max(
        0.075,
        Math.min(4.5, (performance.now() - firstKey) / 1000 - held.entry.time),
      )
    illuminate()
  }
  function letGo() {
    for (const id of hands.keys()) up(id)
  }
  function down(id: string, key: HTMLButtonElement) {
    const audio = enable()
    if (!audio) return
    const midi = 60 + Number(key.dataset.note) + 12 * octave
    if (hands.get(id)?.midi === midi) return
    up(id)
    const held: Held = { midi, start: audio.currentTime, stop: strike!(bank, midi, audio.currentTime, 0.85) }
    if (recording) {
      const at = performance.now()
      if (!take.length) {
        firstKey = at
        previous = []
      }
      held.entry = { midi, time: (at - firstKey) / 1000, duration: 0.15, strength: 0.85 }
      take.push(held.entry)
    }
    hands.set(id, held)
    illuminate()
  }
  function finish() {
    if (!recording) return
    cancelAnimationFrame(frame)
    letGo()
    recording = false
    saveMidi()
    transport()
  }
  function count() {
    if (!recording) return
    const left = until - performance.now()
    if (left <= 0) {
      finish()
      return
    }
    const label = t('Keys only', '只記錄琴鍵') + ' · ' + timeLabel(left / 1000)
    if (label !== guide.textContent) guide.textContent = label
    frame = requestAnimationFrame(count)
  }
  record.onclick = () => {
    if (recording) {
      finish()
      return
    }
    stop()
    letGo()
    if (!enable()) return
    recording = true
    until = performance.now() + 30000
    transport()
    count()
  }
  clear.onclick = () => {
    stop()
    if (take.length) previous = take.splice(0)
    else {
      take.push(...previous)
      previous = []
    }
    saveMidi()
    transport()
  }
  playScore.onclick = () => void play('score')
  async function score(open: boolean) {
    panel.hidden = !open
    dialog.classList.toggle('reading-score', open)
    toggle.setAttribute('aria-expanded', String(open))
    const name = open ? t('City view', '看夜景') : t('Sheet music', '看樂譜')
    toggle.title = name
    toggle.setAttribute('aria-label', name)
    toggle.innerHTML = icon(open ? 'moon' : 'pages') + '<span>' + name + '</span>'
    if (!open || stand) return
    try {
      const { musicStand } = await import('./stand')
      stand ??= musicStand(panel, l, (i) => void play(i), stop)
      stand.state(typeof session?.kind === 'number' ? session.kind : -1, recording)
    } catch (error) {
      console.warn('Interactive score unavailable', error)
      get('.systems').textContent = t('Open the PDF to see the score.', '可開啟 PDF 觀看樂譜。')
    }
  }
  toggle.onclick = () => {
    const show = panel.hidden
    void score(show)
    history.replaceState(history.state, '', show ? '#score' : '#piano')
  }
  listen.onclick = () => void play('take')
  phrases.forEach((button, i) => (button.onclick = () => void play(i)))
  shifts.forEach((button) => (button.onclick = () => transpose(octave + Number(button.dataset.transpose))))
  narrow.addEventListener('change', () => transpose(octave))
  for (const key of keys) {
    key.onpointerdown = (e) => {
      if (e.button !== 0) return
      key.setPointerCapture(e.pointerId)
      down('pointer' + e.pointerId, key)
    }
    key.onpointermove = (e) => {
      if (!key.hasPointerCapture(e.pointerId)) return
      const target = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLButtonElement>('[data-note]')
      if (target) down('pointer' + e.pointerId, target)
      else up('pointer' + e.pointerId)
    }
    key.onlostpointercapture = (e) => up('pointer' + e.pointerId)
    key.onclick = (e) => {
      if (e.detail !== 0) return
      const id = 'press' + key.dataset.note
      down(id, key)
      setTimeout(() => up(id), 250)
    }
  }
  dialog.onkeydown = (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
    const letter = e.key.toUpperCase()
    const key = keys.find((k) => k.getAttribute('aria-keyshortcuts') === letter && k.offsetWidth > 0)
    if (!key) return
    e.preventDefault()
    down('key' + e.code, key)
  }
  dialog.onkeyup = (e) => up('key' + e.code)
  function silence() {
    stop()
    finish()
    letGo()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence()
  })
  window.addEventListener('blur', letGo)
  dialog.onclose = () => {
    silence()
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(error)
    ctx = undefined
    strike = undefined
  }
  function open(hash: string) {
    void score(hash === '#score')
    if (dialog.open) return
    dialog.showModal()
    playScore.focus({ preventScroll: true })
    if (!lights.length) lights = skyline(dialog.querySelector('.xinyi svg')!)
    if (!download.href) saveMidi()
    status.textContent = ''
    transport()
    transpose(octave)
    if (!window.AudioContext) {
      dialog.dataset.sound = 'media'
      return
    }
    samples ??= readKeys()
      .then((values) => {
        bank = values
        dialog.dataset.sound = 'grand'
      })
      .catch((cause) => {
        console.warn('Using synthesized keys', cause)
        dialog.dataset.sound = 'synth'
        samples = undefined
      })
  }
  const enter = sceneLink(dialog, ['#piano', '#score'], open, '#about', '.play-piano')
  for (const btn of document.querySelectorAll<HTMLElement>(
    '.piano-pin,.play-piano,.concert-link,.nav-piano,.incipit',
  )) {
    btn.hidden = false
    btn.onclick = (e) => {
      if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        e.preventDefault()
        enter(btn.matches('.incipit') ? '#score' : '#piano')
      }
    }
  }
}
