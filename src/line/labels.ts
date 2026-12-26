import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import type { Run, Station } from './model'

export function stationName(l: Lang) {
  const t = switchLang(l)
  const names = {
    conveyor: t('Conveyor', '輸送帶'),
    buffer: t('Staging', '暫存區'),
    machine: t('CNC mill', '銑床'),
    inspect: t('Inspection', '檢驗'),
    press: t('Press', '沖壓'),
    wash: t('Washer', '清洗'),
    label: t('Labeler', '貼標'),
    pack: t('Packing', '包裝'),
  }
  return (s: Station, i?: number) =>
    (i === undefined ? '' : String(i + 1).padStart(2, '0') + '  ') + names[s.kind]
}

export function seconds(l: Lang) {
  const t = switchLang(l)
  return (v: number) => +v.toFixed(2) + t('\u00a0s', '\u00a0秒')
}

// Print the same first-stop explanation in the static page and the editor.
// This also reserves the right space when a reader links to a later chapter.
export function runNote(l: Lang, run: Run) {
  const t = switchLang(l),
    sec = seconds(l),
    name = stationName(l)
  const { block, line } = run
  const label = block ? t('First block · ', '首次堵塞 · ') + sec(block.at) : t('No blockage', '沒有堵塞')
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
  return { label, insight }
}
