import type { Lang } from '../../content/profile'
import { tones } from '../../content/demos'
import { icon, switchLang } from '../html'
import { sceneLink } from '../browser/scene-link'
import type { Event, Output, player } from './player'

function shuffle() {
  const order = tones.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

// Winding the tape transfers equal areas between the reels. Level lights
// show peaks in the current clip only when decoded samples are available.
function transport(dialog: HTMLDialogElement) {
  const hubs = dialog.querySelectorAll('[data-hub]')
  const reels = dialog.querySelectorAll('[data-reel-in],[data-reel-out]')
  const bars = dialog.querySelectorAll('[data-meter]')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let level = 0
  const light = (n: number) => {
    if (n === level) return
    level = n
    bars.forEach((bar, i) => bar.classList.toggle('lit', i < n))
  }
  function seek(at: number) {
    reels.forEach((r, i) => {
      const radius = Math.sqrt(75 ** 2 + (112 ** 2 - 75 ** 2) * (i ? at : 1 - at))
      r.setAttribute('r', String(radius))
      // Each turn takes up more tape as the roll grows.
      hubs[i].setAttribute('transform', 'rotate(' + (i ? radius - 75 : 112 - radius) * 27 + ')')
    })
  }
  function play(step: number, event: Event | null) {
    if (!event || still.matches) {
      light(0)
      return
    }
    seek((step + event.at) / tones.length)
    if (!event.samples) return
    const data = event.samples
    const end = Math.min(data.length, Math.floor(event.at * data.length) + 320)
    let peak = 0
    for (let i = Math.max(0, end - 640); i < end; i++) peak = Math.max(peak, Math.abs(data[i]))
    light(Math.max(0, Math.ceil(19 + (20 * Math.log10(peak)) / 2.25)))
  }
  return { seek, play }
}

export function listenRound(l: Lang, voice: ReturnType<typeof player>, silenceMic: () => void) {
  const t = switchLang(l)
  const link = document.querySelector<HTMLAnchorElement>('.ear-link')!
  const dialog = document.querySelector<HTMLDialogElement>('#listen')!
  const title = dialog.querySelector('#ear-question')!
  const question = title.textContent
  const feedback = dialog.querySelector('#ear-feedback')!
  const hear = dialog.querySelector<HTMLButtonElement>('[data-hear-clip]')!
  const next = dialog.querySelector<HTMLButtonElement>('[data-next-clip]')!
  const tracks = [...dialog.querySelectorAll<HTMLButtonElement>('[data-track]')]
  const choices = [...dialog.querySelectorAll<HTMLButtonElement>('[data-answer]')]
  const tape = transport(dialog)
  let order = shuffle()
  let step = 0
  let guesses: number[] = []
  let heard = false,
    running = false
  const missed = () => guesses[step] !== undefined && guesses[step] !== order[step]
  function button() {
    const text = running
      ? t('Stop', '停止')
      : missed()
        ? t('Compare pair', '聽聽差別')
        : heard
          ? t('Listen again', '再聽一次')
          : t('Play sound', '播放錄音')
    hear.innerHTML = icon(running ? 'stop' : 'play') + '<span>' + text + '</span>'
    if (!running && missed()) {
      const first = tones[guesses[step]],
        last = tones[order[step]]
      hear.setAttribute(
        'aria-label',
        t(
          `Compare pair. ${first.pinyin} then ${last.pinyin}`,
          `聽聽差別。先聽「${first.han}」，再聽「${last.han}」。`,
        ),
      )
    } else hear.removeAttribute('aria-label')
  }

  function show() {
    const actual = order[step]
    const guess = guesses[step]
    const review = guess !== undefined
    const done = guesses.length === tones.length
    const count = guesses.filter((which, i) => which === order[i]).length
    const score = t(`${count} of 4 correct`, `答對 ${count}／4 題`)
    title.textContent = done ? score : question
    tracks.forEach((b, i) => {
      b.disabled = i > guesses.length
      if (i === step) b.setAttribute('aria-current', 'step')
      else b.removeAttribute('aria-current')
      const correct = guesses[i] === order[i]
      const result = i >= guesses.length ? '' : correct ? t(', correct', '，答對') : t(', missed', '，答錯')
      b.setAttribute('aria-label', t(`Track 0${i + 1}`, `第 0${i + 1} 題`) + result)
      b.classList.toggle('missed', i < guesses.length && !correct)
    })
    choices.forEach((b, i) => {
      b.disabled = !heard
      const tone = tones[i]
      const correct = review && i === actual
      const missed = review && !correct && i === guess
      b.classList.toggle('answer-key', correct)
      b.classList.toggle('missed', missed)
      const mark = b.querySelector('.choice-mark')!
      mark.innerHTML = review ? icon(correct ? 'check' : missed ? 'close' : 'audio') : ''
      const hint = correct ? t('Correct answer. ', '正解。') : missed ? t('Your choice. ', '你選的字。') : ''
      b.setAttribute(
        'aria-label',
        hint +
          (review ? t('Play ', '播放') : '') +
          `${i + 1}. ${tone.han} · ${tone.pinyin} · ${tone.gloss[l]}`,
      )
    })
    next.hidden = !review
    const restart = done && step === order.length - 1
    next.innerHTML = restart
      ? t('Try again', '再玩一次') + icon('reset')
      : t('Next', '下一題') + icon('arrow')
    if (review) {
      const tone = tones[actual]
      const lead = guess === actual ? t('Yes, ', '答對了！') : t('You heard ', '你聽到的是')
      const clues = ['stays high', 'rises', 'dips, then rises', 'falls sharply']
      feedback.textContent =
        lead +
        t(
          tone.pinyin + (guess === actual ? ' ' : '. It ') + clues[actual] + '.',
          `「${tone.han}」。${tone.shape.zh}`,
        )
    } else
      feedback.textContent = heard
        ? t('Choose the word you heard.', '選出你聽到的字。')
        : t('Play the recording to start.', '先播放錄音。')
    button()
  }
  function play(index: number | number[] = order[step]) {
    let current = -1
    const output: Output = {
      update(event) {
        tape.play(step, event)
        if (!event) {
          running = false
          button()
          choices.forEach((b) => b.classList.remove('comparing'))
          return
        }
        if (!heard) {
          heard = true
          show()
        }
        if (guesses[step] !== undefined && current !== event.index) {
          current = event.index
          choices.forEach((b, i) => b.classList.toggle('comparing', i === current))
        }
      },
      error() {
        feedback.textContent = t(
          'The recording didn’t load. Tap play to retry.',
          '音訊載入失敗，請再按播放。',
        )
      },
    }
    if (running) voice.stop()
    running = true
    button()
    void voice.play(index, true, undefined, output)
  }
  function track(i: number) {
    step = i
    heard = guesses[i] !== undefined
    tape.seek(i / order.length)
    show()
    hear.focus({ preventScroll: true })
    play()
  }
  tracks.forEach((b, i) => (b.onclick = () => track(i)))
  choices.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (guesses[step] !== undefined) {
          play(i)
          return
        }
        voice.stop()
        guesses.push(i)
        show()
        next.focus({ preventScroll: true })
        next.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }),
  )
  next.onclick = () => {
    if (step === order.length - 1) {
      guesses = []
      order = shuffle()
      track(0)
    } else track(step + 1)
  }
  hear.onclick = () => (running ? voice.stop() : play(missed() ? [guesses[step], order[step]] : order[step]))
  dialog.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (/^[1-4]$/.test(e.key)) choices[Number(e.key) - 1].click()
  })
  dialog.addEventListener('close', voice.stop)
  const enter = sceneLink(
    dialog,
    ['#listen'],
    () => {
      voice.stop()
      silenceMic()
      if (!dialog.open) dialog.showModal()
      show()
      hear.focus({ preventScroll: true })
    },
    '#pitch',
    '.ear-link',
  )
  link.hidden = false
  link.onclick = (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    enter('#listen')
  }
}
