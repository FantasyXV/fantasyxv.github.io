import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { half, stopAt, zone } from './geometry'

// Same integer-millimetre approach as the interactive placement above.
// This is geometry only, including the downloadable table.
export function sweep(angle: number) {
  const center = stopAt(angle, 0),
    corners = stopAt(angle, 1)
  return { angle, center, corners, extra: center - corners }
}
export const rotations = () => Array.from({ length: 91 }, (_, i) => sweep(i - 45))
export function sweepCSV() {
  return (
    [
      'rotation_deg,center_stop_x_mm,corner_stop_x_mm,extra_travel_mm',
      ...rotations().map(({ angle, center, corners, extra }) => [angle, center, corners, extra].join(',')),
    ].join('\r\n') + '\r\n'
  )
}

export function ruleSketch({ angle, center, corners }: ReturnType<typeof sweep>) {
  return [center, corners]
    .map(
      (x, i) => `<g transform="translate(${41 + 101 * i} 58)">
    <use href="#pad"/>
    <g transform="translate(${x} 0)">
      <rect x="-${half}" y="-${half}" width="${2 * half}" height="${2 * half}" transform="rotate(${angle})" class="block-stop"/>
      ${i === 0 ? `<g clip-path="url(#outer-half)"><rect x="-${half}" y="-${half}" width="${2 * half}" height="${2 * half}" transform="rotate(${angle})" fill="url(#pencil-mark)" stroke="none"/></g>` : ''}
      <path d="M0-${half}V-37" class="extension"/>
      <circle r="1.5"/>
    </g>
    <path d="M0-34H${x}M-1.5-32.5l3-3M${x - 1.5}-32.5l3-3" class="extension"/>
    <text text-anchor="middle" x="${x / 2}" y="-39">${x} mm</text>
  </g>`,
    )
    .join('')
}
export function result(l: Lang, { angle, extra }: ReturnType<typeof sweep>) {
  return switchLang(l)(
    `At ${angle}°, checking all four corners adds ${extra} mm of travel.`,
    `旋轉 ${angle}° 時，檢查四個角會比只看中心多移動 ${extra} mm。`,
  )
}

export function trackSketch(l: Lang, rotate: (angle: number) => void) {
  const figure = document.querySelector<HTMLElement>('.stop-sketch')!
  const range = figure.querySelector<HTMLInputElement>('#turn-both')!
  const output = figure.querySelector('output')!
  const pair = figure.querySelector('[data-pair]')!
  const note = figure.querySelector('[data-travel]')!
  const sweepControl = figure.querySelector<HTMLElement>('.sweep-control')!
  let last = NaN
  sweepControl.hidden = false
  range.oninput = () => rotate(range.valueAsNumber)
  return (angle: number) => {
    if (angle === last) return
    last = angle
    const found = sweep(angle)
    pair.innerHTML = ruleSketch(found)
    note.textContent = result(l, found)
    output.value = angle + '°'
    range.valueAsNumber = angle
    range.setAttribute('aria-valuetext', note.textContent)
    figure.style.setProperty('--rotation', (100 * (angle + 45)) / 90 + '%')
    figure.style.setProperty('--stop-level', (100 * found.extra) / (zone - 8) + '%')
  }
}
