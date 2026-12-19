import type { Lang } from '../../content/profile'
import { switchLang } from '../html'

// Fixed event times for an illustrated eight-second sample. No camera or model access.
export function observe(scene: number, tick: number, swapped: boolean) {
  const second = tick / 10
  const owner = (scene === 0) !== swapped
  const seen = scene !== 2 && tick >= 10
  return {
    detected: seen && tick < 56,
    tag: owner ? 'person-me' : 'person',
    mail: seen && !owner,
    greeting: seen && owner,
    led: seen && !owner && tick < 60,
    x: second < 3 ? 400 + (second - 3) * 156 : second < 3.8 ? 400 : 400 + (second - 3.8) * 156,
  }
}
export function captions(l: Lang, status: ReturnType<typeof observe>, tick: number) {
  const t = switchLang(l)
  const { mail, greeting, led, tag, detected } = status
  return [
    detected ? tag : t('No box', '無標記'),
    led ? ((60 - tick) / 10).toFixed(1) + t(' s left', ' 秒後熄滅') : t('Off', '熄滅'),
    mail ? t('1 alert', '一封通知') : t('None', '無'),
    greeting ? t('Welcome home', '歡迎回家') : t('None', '無'),
  ]
}

export function pose(x: number) {
  // Stagger each foot by half a stride. A planted shoe stays put as
  // the hip goes forward. Two equal links meet at the forward knee.
  const stride = 108
  const active = Math.min(1, Math.abs(x - 400) / 42)
  const cycle = (x - 400) / stride
  const phase = cycle - Math.floor(cycle)
  const rise = active * (1 - Math.cos(phase * 4 * Math.PI)) * 2
  return {
    arm: (1 - active) * -6 + active * 27 * Math.cos(2 * Math.PI * phase),
    body: -rise,
    legs: [0, 1].map((j) => {
      const f = (phase + 0.5 * j) % 1
      const u = (f - 0.5) * 2
      const toe = f < 0.5 ? 0.25 - f : u * u * (3 - 2 * u) - 0.25 - u * 0.5
      const foot = (j ? 13 : -13) * (1 - active) + toe * stride * active
      const heel = f < 0.5 ? 0 : -Math.sin(u * Math.PI) * 13 * active
      const hip = j ? -4 : 4
      const a = foot - hip,
        b = 60 + rise + heel
      const k = Math.sqrt((35 * 35) / (a * a + b * b) - 0.25)
      const round = (n: number) => Number(n.toFixed(2))
      return `M${hip} ${round(-70 - rise)}L${round(hip + a * 0.5 + b * k)} ${round(-70 - rise + b * 0.5 - a * k)}L${round(foot)} ${round(heel - 10)}h9`
    }),
  }
}
