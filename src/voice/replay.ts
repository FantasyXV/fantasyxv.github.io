import { setupReel } from '../browser/reel'
import { sceneLink } from '../browser/scene-link'
import { phrases, queryFor, type Phrase } from '../../content/mandarin'
import { air } from '../../content/recognition-runs'
import type { Lang } from '../../content/profile'
import { switchLang, icon } from '../html'
import { demoLink, shareLink } from '../browser/demo-link'
import { bookCuts, phrasePlayer, type Excerpt, type Moment } from './playback'
import { monitor } from './monitor'
import { connectDecoder } from './choices'
import { airGraph, script } from './recognition'
import { align } from './align'
import { repair } from '../../content/ctc'
import { editControls } from './repair'

export function replay(l: Lang, pausePitch: () => void, tone: () => number) {
  const t = switchLang(l)
  const audio = phrasePlayer()
  const screen = monitor(l)
  const get = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
  const demo = get('.recognition')
  const intro = get('[data-script]')
  const status = get('.asr-status')
  const compare = get<HTMLButtonElement>('[data-compare]')
  const shop = get('#books')
  const bookStatus = get('[data-book-status]')
  const airStatus = get('[data-air-status]')
  const ctcStatus = get('[data-align-status]')
  let scan: (at: number | null) => void
  const airMeter = get<HTMLInputElement>('#air-control')
  const airQuery = () => 'air=' + airMeter.value
  const options = [...demo.querySelectorAll<HTMLButtonElement>('[data-phrase]')]
  const decoder = connectDecoder(l, select)
  let chosen: Phrase = phrases[0],
    playing: HTMLButtonElement | undefined
  let syllable = -1,
    take = -1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function mark(event: Moment | null) {
    const index = event?.syllable ?? -1
    const row = event?.take ?? -1
    if (index === syllable && row === take) return
    syllable = index
    take = row
    intro.dataset.take = String(take)
    const markIndex = reduced.matches ? -1 : index
    intro
      .querySelectorAll('[data-isolate]')
      .forEach((tile, i) => tile.classList.toggle('hearing', i === markIndex))
  }
  function listen(button: HTMLButtonElement, request: Excerpt = {}) {
    if (button === playing) {
      audio.stop()
      return
    }
    audio.stop()
    pausePitch()
    const isCover = button === screen.button
    const isAir = request.airStep !== undefined
    const p = isAir ? phrases[0] : chosen
    const report =
      request.book !== undefined ? bookStatus : isAir ? airStatus : request.analysis ? ctcStatus : status
    report.textContent = ''
    playing = button
    button.classList.add('sounding')
    const start = button.innerHTML
    if (button === compare) button.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
    audio.play(
      p,
      request,
      (e) => {
        if (isCover) screen.update(p, e)
        else if (request.book !== undefined) {
          if (e && e.syllable === 1 && !reduced.matches) {
            shop.dataset.focus = String(e.take)
            // The two mel plots show 26 frames spaced 256 samples apart at 22.05 kHz.
            const frame = ((e.ms - bookCuts[e.take][1]) * 22.05) / 256
            shop.style.setProperty('--time', ((frame + 0.5) * 100) / 26 + '%')
          } else if (shop.dataset.focus !== undefined) delete shop.dataset.focus
        } else if (request.analysis) scan(e?.at ?? null)
        else if (!isAir) mark(e)
        if (!e) {
          button.classList.remove('sounding')
          if (button === compare) button.innerHTML = start
          playing = undefined
        }
      },
      () => {
        if (isCover) {
          screen.failed()
          return
        }
        report.classList.remove('sr')
        report.textContent = t('Audio unavailable. Tap to try again.', '無法播放音訊，請再試一次。')
      },
    )
  }
  const regular = get('[data-regular]'),
    alternate = get('[data-repair]')
  const disagreement = get<HTMLButtonElement>('[data-disagree]')
  function inspect(extra: boolean) {
    audio.stop()
    regular.hidden = extra
    alternate.hidden = !extra
    scan = align(
      l,
      extra ? repair : chosen,
      (button) => listen(button, { analysis: extra ? 'repair' : 'selected' }),
      audio.stop,
    )
  }
  editControls(l)
  disagreement.hidden = false
  disagreement.onclick = () => {
    inspect(true)
    location.hash = 'repair'
    get('#repair').focus({ preventScroll: true })
    listen(get<HTMLButtonElement>('[data-ctc]'), { analysis: 'repair' })
  }
  get<HTMLButtonElement>('[data-return]').onclick = () => {
    inspect(false)
    location.hash = 'making'
    disagreement.focus({ preventScroll: true })
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#repair' && alternate.hidden) inspect(true)
    else if (location.hash === '#making' && regular.hidden) inspect(false)
  })
  function select(p: Phrase, restore?: URLSearchParams) {
    audio.stop()
    chosen = p
    options.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.phrase === p.key)))
    intro.innerHTML = script(l, p)
    inspect(false)
    for (const btn of intro.querySelectorAll('button')) {
      btn.disabled = false
      btn.onclick = () => {
        if (btn.dataset.take !== undefined) listen(btn, { take: btn.dataset.take === '1' ? 1 : 0 })
        else
          listen(btn, {
            syllable: btn.dataset.isolate === undefined ? chosen.at : Number(btn.dataset.isolate),
          })
      }
    }
    decoder.select(p, restore)
    status.classList.add('sr')
    status.textContent = p.han + ' · ' + p.heard + ' → ' + p.target
  }
  options.forEach((btn, i) => {
    btn.disabled = false
    btn.onclick = () => {
      select(phrases[i])
      history.replaceState(history.state, '', queryFor(chosen) + '#demo')
    }
  })
  const params = new URLSearchParams(location.search)
  const key = params.get('phrase')
  const initial = phrases.find((p) => p.key === key)
  select(initial ?? phrases[0], initial || !key ? params : undefined)
  if (location.hash === '#repair') inspect(true)
  demoLink(l, () => queryFor(chosen), key !== null && !initial)
  // Legacy tone links led to #demo, now reserved for sentence recognition.
  if (!key && /^[1-4]$/.test(params.get('tone') ?? '') && location.hash === '#demo') {
    history.replaceState(history.state, '', location.search + '#pitch')
    get('#pitch').scrollIntoView({ behavior: 'instant' })
  }
  for (const language of document.querySelectorAll<HTMLAnchorElement>('.language,[data-other]')) {
    language.addEventListener('click', () => {
      if (language.hash === '#pitch') language.search = '?tone=' + tone()
      else if (language.hash === '#decoder') language.search = decoder.query()
      else if (language.hash === '#aspiration') language.search = airQuery()
      else if (['#making', '#repair'].includes(language.hash)) {
        language.search = queryFor(chosen)
        if (language.hash === '#making' && regular.hidden) language.hash = '#repair'
      }
    })
  }
  setupReel('#top', () => {
    audio.stop()
    pausePitch()
  })
  get<HTMLAnchorElement>('[data-sentence-link]').addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    select(phrases[1])
  })
  const launch = get<HTMLAnchorElement>('.speak-now')
  const dialog = get<HTMLDialogElement>('#practice')
  const message = get('[data-label]')
  let loaded: Promise<void> | undefined
  const openBooth = sceneLink(
    dialog,
    ['#practice'],
    () => {
      audio.stop()
      pausePitch()
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
      if (!loaded) {
        message.textContent = t('Loading the four phrases…', '載入四句話…')
        loaded = import('./booth')
          .then((m) => m.prepare(dialog, l, select))
          .catch((error) => {
            console.warn('Could not load phrase practice', error)
            loaded = undefined
            message.textContent = t(
              'Couldn’t load the samples. Close and reopen to try again.',
              '無法載入範例。關閉練習再開啟即可重試。',
            )
          })
      }
    },
    '#demo',
    '.speak-now',
  )
  launch.hidden = false
  launch.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openBooth('#practice')
  }
  for (const btn of shop.querySelectorAll<HTMLButtonElement>('[data-book],[data-alone]')) {
    const { book, alone } = btn.dataset
    const take = book ?? alone
    btn.disabled = false
    btn.onclick = () =>
      listen(btn, {
        book: take === 'pair' ? take : take === '1' ? 1 : 0,
        syllable: alone === undefined ? undefined : 1,
      })
  }
  compare.disabled = false
  compare.onclick = () => listen(compare)
  screen.button.onclick = () => listen(screen.button)
  airMeter.disabled = false
  const meter = get('output[for="air-control"]')
  const display = get('.air-display')
  const clips = document.querySelectorAll<HTMLButtonElement>('[data-air-clip]')
  const requested = params.get('air')
  if (requested && air.some((_, i) => String(i * 8) === requested)) airMeter.value = requested
  function updateAir() {
    audio.stop()
    const ms = airMeter.valueAsNumber
    for (const clip of clips)
      clip.setAttribute('aria-pressed', String(clip.dataset.airClip === airMeter.value))
    meter.textContent = ms + ' ms'
    display.innerHTML = airGraph(l, ms / 8)
    airMeter.setAttribute(
      'aria-valuetext',
      meter.textContent +
        ' · ' +
        [...display.querySelectorAll('.air-marks>div')]
          .map((el) => [...el.children].map((a) => a.textContent).join(' '))
          .join(' · '),
    )
  }
  airMeter.oninput = updateAir
  updateAir()
  get('.air-examples').hidden = false
  for (const clip of clips)
    clip.onclick = () => {
      airMeter.value = clip.dataset.airClip!
      updateAir()
      listen(clip, { airStep: airMeter.valueAsNumber / 8 })
    }
  shareLink(l, 'aspiration', airQuery)
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-air-listen],[data-air-raw]')) {
    btn.disabled = false
    btn.onclick = () =>
      listen(btn, { airStep: btn.hasAttribute('data-air-raw') ? 0 : airMeter.valueAsNumber / 8 })
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') audio.stop()
  })
  document.addEventListener(
    'click',
    (e) => {
      if ((e.target as Element).closest('.voice-lab,#listen,.article a,.reading-line')) audio.stop()
    },
    true,
  )
}
