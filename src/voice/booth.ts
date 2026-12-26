import type { Lang } from '../../content/profile'
import { phrases, phraseAudio, type Phrase } from '../../content/mandarin'
import { switchLang, icon } from '../html'
import { matcher, type Match } from './match'
import { rate, samples } from './pcm'
type Clip = { pcm: Float32Array; url?: string }
import { record, limit } from './record'
import { spans } from './playback'
import { playRecording, resumeOutput } from './output'

async function getFile(path: string) {
  const response = await fetch(path)
  if (!response.ok) throw Error('Could not load rehearsal data')
  return response.arrayBuffer()
}

function peak(values: Float32Array) {
  let level = 0
  for (const sample of values) level = Math.max(level, Math.abs(sample))
  return level
}

function trace(levels: number[]) {
  return levels
    .map((v, i) => {
      const height = Math.sqrt(v) * 25
      return 'M' + (i * 4 + 2) + ' ' + (26 - height).toFixed(1) + 'v' + (height * 2).toFixed(1)
    })
    .join('')
}

// A visitor may listen to one example and then say another. The matching
// function gets a mono buffer only. It never sees which line they previewed.
export async function prepare(dialog: HTMLDialogElement, l: Lang, choose: (p: Phrase) => void) {
  const t = switchLang(l)
  const run = matcher(await getFile('/media/pinyin/booth-96.bin'))
  const el = <T extends Element = HTMLElement>(q: string) => dialog.querySelector<T>(q)!
  const mic = el<HTMLButtonElement>('[data-record]')
  const demo = el<HTMLButtonElement>('[data-surprise]')
  const label = el('[data-label]'),
    caption = el('[data-caption]'),
    han = el('[data-matched]')
  const needle = el<SVGPathElement>('.booth-needle'),
    head = el<SVGPathElement>('[data-tape-head]'),
    wave = el<SVGPathElement>('[data-levels]')
  const lines = [...dialog.querySelectorAll<HTMLButtonElement>('[data-line-audio]')]
  const pair = el<HTMLButtonElement>('[data-pair]'),
    own = el<HTMLButtonElement>('[data-own]')
  const listen = el('.booth-listen')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hasMic =
    !!window.AudioContext &&
    !!window.OfflineAudioContext &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof window.AudioWorkletNode === 'function'
  const micText = mic.innerHTML
  let index = -1,
    turn = 0,
    frame = 0,
    end: (() => void) | undefined
  let sample = Math.floor(Math.random() * phrases.length)
  let player: AudioContext | undefined
  let capture: AbortController | undefined
  let last: Clip | undefined
  let media: HTMLAudioElement | undefined
  let resource: AudioBufferSourceNode | undefined
  const set = (text: string, info = '', reading = '') => {
    label.textContent = text
    han.textContent = reading
    caption.textContent = info
  }
  function idle() {
    set(
      t('Which line did you pick?', '你選了哪一句？'),
      hasMic
        ? t('I’ll match the sound to one of these lines.', '我會依照聲音比對這四句話。')
        : t('Mic unavailable here. Try a synthetic voice.', '這裡無法使用麥克風，請試試合成語音。'),
    )
  }
  function meter(level: number) {
    const db = Math.max(-36, Math.min(0, 20 * Math.log10(level)))
    needle.style.transform = 'rotate(' + (-52 + ((db + 36) * 104) / 36) + 'deg)'
  }
  function release() {
    turn++
    capture?.abort()
    capture = undefined
    end = undefined
    if (resource) {
      resource.onended = null
      resource.stop()
      resource.disconnect()
      resource = undefined
    }
    if (media) {
      media.onloadedmetadata = media.onended = media.onerror = null
      media.pause()
      media = undefined
    }
    if (player && player.state !== 'closed') void player.close()
    player = undefined
    cancelAnimationFrame(frame)
    head.style.opacity = '0'
    meter(0)
    mic.innerHTML = micText
    dialog.removeAttribute('data-recording')
    for (const button of [...lines, demo, own]) {
      button.disabled = false
      button.classList.remove('on-air')
      button.setAttribute('aria-pressed', 'false')
    }
    el('.saying')?.classList.remove('saying')
  }
  function clear() {
    release()
    last = undefined
    index = -1
    lines.forEach((b) => b.classList.remove('best-fit'))
    listen.hidden = true
    wave.removeAttribute('d')
    idle()
  }
  function result(match: Match, clip: Clip, user: boolean) {
    release()
    last = clip
    index = match?.clear ? match.ranked[0].id : -1
    const phrase = phrases[index]
    if (phrase) {
      set(
        user ? t('Closest line', '最接近的句子') : t('Sample match', '合成語音比對'),
        phrase.pinyin,
        phrase.han,
      )
      lines[index].classList.add('best-fit')
    } else if (!match) {
      set(
        t('Too little sound', '聲音太短或太小'),
        t('Move closer and say the whole line.', '靠近一點，再說一次整句話。'),
      )
    } else {
      set(
        t('No clear match', '還聽不清楚'),
        t(
          'Try just one line at a steady pace. Background noise can change the result.',
          '請試著用穩定的速度念一句。聲音和環境都會影響比對結果。',
        ),
      )
    }
    listen.hidden = false
    pair.hidden = !phrase
    el('[data-own] span').textContent = user
      ? t('Hear my take', '聽我的錄音')
      : t('Replay sample', '重播範例')
  }
  function paint(voice: Float32Array) {
    const step = voice.length / 110
    const values = Array.from({ length: 110 }, (_, i) => peak(voice.subarray(i * step, (i + 1) * step)))
    const max = Math.max(0.012, ...values)
    wave.setAttribute('d', trace(values.map((v) => v / max)))
  }
  async function play(button: HTMLButtonElement, phrase?: Phrase) {
    if (button.classList.contains('on-air')) {
      release()
      if (!last) idle()
      return
    }
    const trial = button === demo
    if (trial) clear()
    else release()
    const id = turn
    const i = sample
    if (trial) {
      sample = (i + 1) % phrases.length
      set(
        t('Listening to a sample…', '正在比對範例…'),
        t('A synthetic voice from outside the reference set.', '這個合成聲音沒有用於建立比對範例庫。'),
      )
    }
    button.classList.add('on-air')
    button.setAttribute('aria-pressed', 'true')
    const fail = (error: unknown) => {
      if (id !== turn) return
      console.warn('Could not play this line', error)
      release()
      set(t('Audio unavailable', '無法播放'), t('Try again in a moment.', '請稍後再試。'))
    }
    try {
      const output = (player = window.AudioContext ? new AudioContext() : undefined)
      const ctx = output && (await resumeOutput(output)) ? output : undefined
      if (id !== turn) return
      let clip = last
      if (button !== own) {
        const url = phrase ? phraseAudio(phrase) : '/media/pinyin/booth-' + i + '.wav'
        clip = { url, pcm: samples(await getFile(url)) }
      }
      if (id !== turn || !clip) return
      const span = phrase ? spans(phrase, { take: 1 })[0] : undefined
      const start = span ? span.from / 1000 : 0,
        until = span ? span.until / 1000 : clip.pcm.length / rate
      const frames = clip.pcm.subarray(start * rate, until * rate)
      const parts = button.querySelectorAll('b span')
      let marked = -1
      paint(frames)
      const finish = () => {
        if (turn !== id) return
        if (trial) result(run(frames), clip, false)
        else release()
      }
      const from = ctx?.currentTime ?? start
      if (ctx) {
        // Browsers can detach the AudioBuffer's data on start(). Keep a separate
        // copy of the original samples for the meter and for matching.
        const speech = (resource = ctx.createBufferSource())
        speech.buffer = ctx.createBuffer(1, frames.length, rate)
        speech.buffer.getChannelData(0).set(frames)
        speech.connect(ctx.destination)
        speech.onended = finish
        speech.start(from)
      } else if (clip.url) {
        const audio = (media = new Audio(clip.url))
        audio.onloadedmetadata = () => {
          audio.currentTime = start
        }
        audio.onended = finish
        audio.onerror = fail
        await playRecording(audio)
      } else throw new Error('Web Audio is required to replay a private take')
      function move() {
        if (id !== turn) return
        const elapsed = (ctx?.currentTime ?? media!.currentTime) - from
        if (!ctx && elapsed >= until - start) {
          finish()
          return
        }
        if (!reduced.matches) {
          if (span) {
            const now = elapsed * 1000 + span.from
            const at = span.cuts.findIndex((t) => now < t) - 1
            if (at !== marked) {
              parts[marked]?.classList.remove('saying')
              parts[at]?.classList.add('saying')
              marked = at
            }
          }
          const sample = Math.max(0, Math.floor(elapsed * rate))
          meter(peak(frames.subarray(sample, sample + 800)))
          head.setAttribute('transform', 'translate(' + (440 * sample) / frames.length + ' 0)')
          head.style.opacity = '1'
        }
        if (!ctx || !reduced.matches) frame = requestAnimationFrame(move)
      }
      move()
    } catch (error) {
      fail(error)
    }
  }
  async function speak() {
    if (end) {
      const stop = end
      end = undefined
      stop()
      return
    }
    if (capture) {
      clear()
      return
    }
    clear()
    const session = (capture = new AbortController())
    const id = turn
    mic.innerHTML = icon('close') + '<span>' + t('Cancel', '取消') + '</span>'
    for (const b of [...lines, demo]) b.disabled = true
    set(t('Waiting for your mic…', '等候麥克風…'), t('You can cancel at any time.', '隨時可以取消。'))
    try {
      const ctx = (player = new AudioContext())
      await ctx.resume()
      if (id !== turn) return
      const levels: number[] = []
      const pending = record(
        ctx,
        session.signal,
        (finish) => {
          end = finish
          dialog.dataset.recording = ''
          mic.innerHTML = icon('stop') + '<span>' + t('Stop', '停止') + '</span><b aria-hidden="true">6</b>'
          set(t('Listening…', '聆聽中…'), t('Say one full line, then press Stop.', '把一句念完，再按停止。'))
          const deadline = performance.now() + limit * 1000
          let shown = limit
          const tick = () => {
            if (id !== turn || !end) return
            const left = Math.ceil((deadline - performance.now()) / 1000)
            if (left !== shown && left > 0) {
              shown = left
              el('[data-record] b').textContent = String(left)
            }
            frame = requestAnimationFrame(tick)
          }
          tick()
        },
        (buffer, time) => {
          const i = Math.min(109, Math.floor((time * 110) / limit))
          const max = peak(buffer)
          levels[i] = Math.max(levels[i] ?? 0, Math.min(max * 3, 1))
          if (!reduced.matches) {
            meter(max)
            wave.setAttribute('d', trace(levels))
          }
        },
      )
      const clip = await pending
      if (id !== turn) return
      if (!clip) {
        release()
        set(
          t('Too little sound', '聲音太短或太小'),
          t('Check your microphone, then try a full line.', '請確認麥克風，再念一次整句話。'),
        )
        pair.hidden = true
        return
      }
      const pcm = clip.getChannelData(0)
      paint(pcm)
      result(run(pcm), { pcm }, true)
    } catch (error) {
      if (turn !== id) return
      release()
      const denied = error instanceof DOMException && error.name === 'NotAllowedError'
      set(
        denied ? t('Mic permission declined', '未允許麥克風') : t('Mic unavailable', '麥克風無法使用'),
        t('You can still try a synthetic voice.', '還是可以用合成語音試試。'),
      )
      if (!denied) console.warn('Speech exercise unavailable', error)
    }
  }
  for (const [i, b] of lines.entries()) b.onclick = () => play(b, phrases[i])
  mic.hidden = !hasMic
  mic.disabled = false
  mic.onclick = speak
  demo.onclick = () => play(demo)
  own.onclick = () => play(own)
  pair.onclick = () => {
    if (index < 0) return
    choose(phrases[index])
    el<HTMLButtonElement>('.dismiss').click()
  }
  dialog.addEventListener('close', clear)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear()
  })
  window.addEventListener('pagehide', clear)
  clear()
}
