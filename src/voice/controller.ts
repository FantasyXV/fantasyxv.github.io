import type { Lang } from '../../content/profile'
import { tones } from '../../content/demos'
import { pitchWave } from './wave'
import { icon, switchLang } from '../html'
import { startDecoder } from './decoder'
import { player, waveform } from './player'
import { monitor } from './monitor'
import { listenRound } from './listening'
import { translateDemo } from '../browser/demo-link'
import { listen, seconds } from './microphone'
import { trace } from './pitch'
import { abscissa, brush, ceiling, curve, floor, guide, ordinate, stroke } from './plot'

export function startVoice(root: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const get = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const choose = [...root.querySelectorAll<HTMLButtonElement>('[data-tone]')]
  const sample = get('[data-listen]'),
    sound = get('[data-sound]')
  const mic = get('[data-mic]'),
    draw = get('[data-sketch-mode]'),
    clear = get<HTMLButtonElement>('[data-clear]')
  const field = get('.pitch-input')
  const editPoint = get<SVGCircleElement>('[data-edit-point]'),
    head = get<SVGCircleElement>('[data-heard]')
  const sketch = get<SVGPathElement>('[data-sketch]'),
    audio = get<SVGPathElement>('[data-live-wave]')
  const other = get('[data-my-line]'),
    result = get('.listen-result'),
    timer = get('.mic-timer')
  let selected = 2
  let ideal = guide(tones[selected].hz)
  let drawn: number[] | undefined,
    column = 0
  let recording: AbortController | undefined
  let playing: HTMLElement | undefined
  const canSynthesize = !!window.AudioContext
  if (!canSynthesize) {
    sound.innerHTML = icon('download') + '<span>' + t('Save WAV', '下載 WAV') + '</span>'
    get('.voice-heading p').textContent = t(
      'Listen to the same syllable in four tones. Draw the pitch you hear and save your line as a sound file.',
      '聽聽「ㄇㄚ」的四種聲調，畫出你聽到的音高，把線條存成聲音檔。',
    )
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  function dot(element: SVGCircleElement, u: number, hz: number) {
    element.setAttribute('cx', String(abscissa(u)))
    element.setAttribute('cy', String(ordinate(hz)))
  }
  const voice = player(
    (event) => {
      if (!event) {
        playing?.classList.remove('sounding')
        playing = undefined
        head.setAttribute('hidden', '')
        audio.removeAttribute('d')
        return
      }
      if (!playing) {
        playing = event.voice ? sample : sound
        playing.classList.add('sounding')
        if (event.samples) audio.setAttribute('d', waveform(event.samples, 350, 24))
      }
      if (!event.voice && !reduced.matches) {
        head.removeAttribute('hidden')
        dot(head, event.at, (drawn ?? ideal)[Math.round(event.at * 100)])
      }
    },
    () => {
      result.textContent = t(
        'Sound unavailable. The lines still show the pitch.',
        '裝置無法播放音訊，請看圖上的音高線條。',
      )
    },
  )

  function edit(active: boolean) {
    field.hidden = !active
    draw.setAttribute('aria-pressed', String(active))
    draw.querySelector('span')!.textContent = active ? t('Done', '完成') : t('Draw', '畫線')
    get('#draw-help').hidden = !active
    editPoint.toggleAttribute('hidden', !active)
  }
  function stopInput() {
    recording?.abort()
    recording = undefined
    timer.hidden = true
    mic.setAttribute('aria-pressed', 'false')
    mic.querySelector('span')!.textContent = t('Use mic', '麥克風')
  }
  function reset() {
    voice.stop()
    stopInput()
    edit(false)
    drawn = undefined
    sketch.removeAttribute('d')
    clear.disabled = other.hidden = true
    result.textContent = ''
    if (canSynthesize) sound.querySelector('span')!.textContent = t('Play pitch', '播放音高')
  }
  function silenceMic() {
    if (recording) reset()
  }
  monitor(l, voice, silenceMic)
  listenRound(l, voice, silenceMic)
  choose.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (i === selected) return
        reset()
        selected = i
        choose.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
        const tone = tones[i]
        ideal = guide(tone.hz)
        get('[data-han]').textContent = tone.han
        get('.tone-stamp').textContent = '一二三四'[i] + '聲'
        get('.word-pinyin').textContent = tone.pinyin
        get('[data-meaning]').textContent = tone.gloss[l]
        get('[data-tone-result]').textContent = tone.shape[l]
        get('[data-tone-guide]').setAttribute('d', curve(ideal))
        get('.ink-brush').setAttribute('d', brush(ideal))
        sample.querySelector('span span')!.textContent = t(tone.pinyin, tone.han)
      }),
  )

  for (const button of [sample, sound])
    button.onclick = () => {
      if (recording) {
        stopInput()
        result.textContent = ''
        sketch.removeAttribute('d')
        other.hidden = true
      }
      if (!canSynthesize && button === sound) {
        voice.stop()
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([pitchWave(drawn ?? ideal)], { type: 'audio/wav' }))
        link.download = drawn ? 'My-pitch.wav' : 'Tone-' + (selected + 1) + '.wav'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 15000)
        return
      }
      if (playing === button) voice.stop()
      else void voice.play(selected, button === sample, drawn)
    }
  function mark() {
    const hz = drawn![column]
    dot(editPoint, column / 100, hz)
    field.setAttribute('aria-valuenow', String(Math.round(hz)))
    field.setAttribute('aria-valuetext', column + '% · ' + Math.round(hz) + ' Hz')
    sketch.setAttribute('d', curve(drawn!))
  }
  draw.onclick = () => {
    if (!field.hidden) {
      edit(false)
      return
    }
    if (!drawn) {
      reset()
      drawn = Array(101).fill(175)
      column = 0
    }
    voice.stop()
    edit(true)
    clear.disabled = other.hidden = false
    if (canSynthesize) sound.querySelector('span')!.textContent = t('Play line', '播放線條')
    mark()
    field.focus({ preventScroll: true })
  }
  function move(event: PointerEvent, first = false) {
    const rect = field.getBoundingClientRect()
    const u = Math.min(1, Math.max(0, (((event.clientX - rect.left) / rect.width) * 720 - 10) / 700))
    const v = Math.min(1, Math.max(0, (((event.clientY - rect.top) / rect.height) * 280 - 10) / 260))
    const to = Math.round(u * 100)
    stroke(drawn!, first ? to : column, to, Math.round(ceiling - v * (ceiling - floor)))
    column = to
    mark()
  }
  field.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    voice.stop()
    field.setPointerCapture(e.pointerId)
    move(e, true)
  }
  field.onpointermove = (e) => {
    if (drawn && field.hasPointerCapture(e.pointerId)) move(e)
  }
  field.onkeydown = (e) => {
    if (!drawn || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    voice.stop()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      column = Math.min(100, Math.max(0, column + (e.key === 'ArrowLeft' ? -5 : 5)))
    } else {
      const hz = drawn[column] + (e.key === 'ArrowDown' ? -5 : 5)
      const target =
        e.key === 'Home' ? floor : e.key === 'End' ? ceiling : Math.max(floor, Math.min(ceiling, hz))
      const left = Math.max(0, column - 5),
        right = Math.min(100, column + 5)
      stroke(drawn, left, column, target)
      stroke(drawn, column, right, right === column ? target : drawn[right])
    }
    mark()
  }
  clear.onclick = () => {
    reset()
    draw.focus({ preventScroll: true })
  }

  mic.hidden = get('#mic-privacy').hidden = !navigator.mediaDevices?.getUserMedia || !canSynthesize
  mic.onclick = async () => {
    if (recording) {
      reset()
      return
    }
    reset()
    const session = new AbortController()
    recording = session
    mic.setAttribute('aria-pressed', 'true')
    mic.querySelector('span')!.textContent = t('Cancel', '取消')
    result.textContent = t('Waiting for microphone permission…', '等待麥克風授權中…')
    let line = '',
      gap = true
    try {
      const data = await listen(
        session.signal,
        () => {
          result.textContent = t(
            'Say “' + tones[selected].pinyin + '” once, slowly.',
            '請慢慢念一次「' + tones[selected].han + '」。',
          )
          timer.hidden = false
        },
        (p) => {
          timer.textContent = Math.max(0, Math.ceil(seconds - p.ms / 1000)) + t(' s', ' 秒')
          if (reduced.matches) return
          if (!p.hz) {
            gap = true
            return
          }
          line += (gap ? 'M' : 'L') + abscissa(Math.min(1, p.ms / (seconds * 1000))) + ' ' + ordinate(p.hz)
          sketch.setAttribute('d', line)
          gap = false
        },
      )
      if (recording !== session) return
      const measured = trace(data, ideal)
      if (!measured) {
        sketch.removeAttribute('d')
        result.textContent = t(
          'I couldn’t follow a clear pitch. Try a longer vowel in a quiet spot.',
          '這次沒有偵測到穩定的音高。可以到安靜的地方，把母音拉長一點。',
        )
        return
      }
      const d = measured.lines
        .map((part) =>
          part.map(({ x, hz }, i) => (i ? 'L' : 'M') + abscissa(x) + ' ' + ordinate(hz)).join(''),
        )
        .join('')
      sketch.setAttribute('d', d)
      clear.disabled = other.hidden = false
      result.textContent =
        measured.low +
        '–' +
        measured.high +
        ' Hz' +
        t(
          ' · Your line is centered to compare its shape. Gaps mark unclear pitch.',
          ' · 已將你的音高置中，方便對照曲線形狀。無法判斷音高時會留白。',
        )
    } catch (error) {
      if (recording !== session) return
      sketch.removeAttribute('d')
      result.textContent =
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? t('Mic permission declined. You can still draw a line.', '未授權麥克風，仍可用畫線體驗。')
          : t(
              'Mic unavailable. Check the input device or try drawing.',
              '麥克風無法使用，請檢查輸入裝置或改用畫線。',
            )
    } finally {
      if (recording === session) stopInput()
    }
  }
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (recording) {
      reset()
      mic.focus()
    } else if (!field.hidden) {
      edit(false)
      draw.focus()
    }
    voice.stop()
  })
  function leave() {
    voice.stop()
    if (recording) reset()
  }
  window.addEventListener('pagehide', leave)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave()
  })
  for (const button of choose) button.disabled = false
  const tone = new URLSearchParams(location.search).get('tone')
  if (tone && /^[1-4]$/.test(tone)) choose[Number(tone) - 1].click()
  translateDemo(() => '?tone=' + (selected + 1))
  get('.voice-actions').hidden = false
  startDecoder(document.querySelector<HTMLElement>('.decoder')!, l)
}
