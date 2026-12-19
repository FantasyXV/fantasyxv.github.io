import type { Lang } from '../../content/profile.ts'
import { icon, switchLang } from '../html.ts'
import { read } from './view.ts'

// Short, tuned station bells. No ambient audio is started by boarding.
export function chimes(l: Lang) {
  const button = read<HTMLButtonElement>('[data-chimes]')
  const t = switchLang(l)
  let context: AudioContext | undefined
  let gain: GainNode | undefined
  let on = false
  if (!window.AudioContext) button.hidden = true
  const calls = [
    [67, 72, 76],
    [72, 74, 79],
    [64, 67, 71],
    [69, 72, 76],
    [67, 69, 74],
    [64, 67, 72],
  ]
  function ring(index: number) {
    if (!on || !context || document.hidden) return
    const ctx = context
    if (gain) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.027)
    const channel = ctx.createGain()
    gain = channel
    channel.connect(ctx.destination)
    let active = 0
    calls[index + 1].forEach((note, k) => {
      const begin = ctx.currentTime + [0.005, 0.142, 0.366][k]
      // An inharmonic upper partial gives a softer brass attack.
      for (const [ratio, volume, tail] of [
        [1, 0.088, 1.04],
        [2.006, 0.032, 0.541],
        [3.703, 0.009, 0.127],
      ]) {
        const voice = ctx.createOscillator()
        voice.frequency.value = ratio * 440 * 2 ** ((note - 69) / 12)
        const envelope = ctx.createGain()
        envelope.gain.setValueAtTime(0, begin)
        envelope.gain.linearRampToValueAtTime(volume, begin + 0.008)
        envelope.gain.exponentialRampToValueAtTime(0.00001, begin + tail)
        voice.connect(envelope).connect(channel)
        active++
        voice.onended = () => {
          voice.disconnect()
          envelope.disconnect()
          if (--active === 0) channel.disconnect()
        }
        voice.start(begin)
        voice.stop(begin + tail)
      }
    })
  }
  button.onclick = async () => {
    try {
      context ??= new AudioContext()
      await context.resume()
      on = !on
      if (!on) gain?.gain.setTargetAtTime(0, context.currentTime, 0.017)
      button.innerHTML = icon(on ? 'audio' : 'mute')
      button.setAttribute('aria-pressed', String(on))
      ring(-1)
    } catch (error) {
      console.warn('Station bell unavailable', error)
      read('[data-announce]').textContent = t('Sound is unavailable.', '無法播放音效。')
      button.hidden = true
    }
  }
  return { ring }
}
