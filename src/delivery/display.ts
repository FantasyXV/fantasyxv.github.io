import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
import { clients, type Fleet } from './schedule'

type Dispatch = Fleet['trucks'][number]
const format = (n: number) => n.toFixed(2)
const dot = (index: number) => clients[index].x + ',' + clients[index].y
function district(truck: Dispatch, highlight: number) {
  const stops = truck.stops.slice(0, -1)
  const xs = stops.map((s) => s.customer.x),
    ys = stops.map((s) => s.customer.y)
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const zoom = Math.min(9, 87 / (Math.max(...xs) - Math.min(...xs)), 70 / (Math.max(...ys) - Math.min(...ys)))
  const centers = stops.map(({ customer: { x, y } }) => [47.5 + zoom * (x - cx), 45 + zoom * (y - cy)])
  const sizes = centers.map(([x, y], i) =>
    Math.min(4.1, ...centers.map(([a, b], j) => (i === j ? Infinity : 0.44 * Math.hypot(x - a, y - b)))),
  )
  const path = centers.map((p) => p.join(' ')).join(' ')
  return `<polyline points="${path}" class="local-street"/>${centers
    .map(([x, y], i) => {
      const r = Math.max(sizes[i], 0.95)
      return `<g transform="translate(${x} ${y})" data-inspect-stop="${i}" class="delivery-pin">
    <circle r="${r}" fill="${stops[i].slack < 0 ? 'var(--red)' : 'var(--stripe)'}"/>
    ${r >= 1.8 ? `<text text-anchor="middle" y="${0.44 * r}" font-size="${r * 1.16}" fill="var(--print)" font-weight="700">${i + 1}</text>` : ''}
    ${i === highlight ? `<circle class="local-stop" fill="none" r="${r + 1.3}" stroke-width=".6"/>` : ''}
   </g>`
    })
    .join('')}`
}
export function express(fleet: Fleet, selected: number, highlight = -1) {
  if (highlight >= 0) return district(fleet.trucks[selected], highlight)
  const route = ({ route, stops }: Dispatch, i: number) => {
    const line = [0, ...route, 0].map(dot).join(' ')
    return `<g data-pick-van="${i}" class="${i === selected ? 'highlighted' : ''}">
    <polyline points="${line}" class="track-touch"/>
    <polyline points="${line}" class="truck-track"/>
    ${route.map((id, j) => `<circle cx="${clients[id].x}" cy="${clients[id].y}" r="${stops[j].slack < 0 ? 1.18 : 0.85}" ${stops[j].slack < 0 ? 'class="overdue"' : ''}/>`).join('')}
   </g>`
  }
  const selectedTruck = fleet.trucks[selected]
  const tight = critical(selectedTruck)
  const { x, y } = tight.customer
  return `${fleet.trucks.map((t, i) => (i === selected ? '' : route(t, i))).join('')}${route(selectedTruck, selected)}
 <g class="tight-spot" transform="translate(${x} ${y})" fill="none" stroke="${tight.slack < 0 ? 'var(--red)' : 'var(--stripe)'}">
  <circle r="2.4" stroke-width=".48"/><circle r="3.8" stroke-width=".19"/>
 </g>
 <g class="route-origin" transform="translate(40 40)">
  <path d="M-2 -1L0-2.55L2-1V1.8H-2Z" stroke="var(--midnight)" stroke-width=".3" fill="var(--lit)"/>
  <path stroke="var(--well)" stroke-width=".4" d="M-1 .7H1M-1 0H1M-1-.7H1"/>
 </g>`
}
export function critical(truck: Dispatch) {
  return truck.stops.slice(0, -1).reduce((prev, x) => (x.slack < prev.slack ? x : prev))
}
export function totals(l: Lang, fleet: Fleet) {
  const t = switchLang(l)
  return [
    [t('Late stops', '逾時站點'), String(fleet.missed), fleet.missed > 0],
    [t('Late returns', '逾時回程'), String(fleet.returns), fleet.returns > 0],
    [t('Trucks', '車輛'), String(fleet.trucks.length), null],
    [t('Distance', '路程'), format(fleet.distance), null],
  ]
    .map(
      ([s, n, late]) => `<div><dt>${s}</dt><dd ${late === null ? '' : `data-late="${late}"`}>${n}</dd></div>`,
    )
    .join('')
}
export function inspection(l: Lang, truck: Dispatch, highlight = -1) {
  const t = switchLang(l)
  const s = highlight < 0 ? critical(truck) : truck.stops[highlight]
  const back = truck.stops[truck.route.length]
  const label = (value: number) =>
    value < 0
      ? t(`${format(-value)} late`, `晚 ${format(-value)}`)
      : t(`${format(value)} left`, `餘 ${format(value)}`)
  const row = (name: string, stop: typeof s) => `<div class="truck-line">
  <span>${name}${stop.id ? `<small>${t('Customer ', '客戶 ')}${stop.id}</small>` : ''}</span><span>${format(stop.start)} / ${stop.customer.due}</span><b data-late="${stop.slack < 0}">${label(stop.slack)}</b>
 </div>`
  return `<div class="truck-blurb">
    <span>${truck.route.length} ${t('stops', '站')}</span>
    <span>${t('Load', '載重')} ${truck.load} / 200</span>
    <span>${t('Distance', '路程')} ${format(truck.distance)}</span>
   </div>
   <div class="truck-line truck-header"><span>${highlight < 0 ? t('Tightest stop', '餘裕最少') : t('Selected stop', '選取站點')}</span><span>${t('Start / latest', '開始 / 期限')}</span><span>${t('Margin', '餘裕')}</span></div>
   ${row(t('Stop ', '第 ') + (s.index + 1) + t('', ' 站'), s)}
   ${row(t('Depot', '車庫'), back)}`
}
export function scheduleTable(l: Lang, truck: Dispatch) {
  const t = switchLang(l)
  return truck.stops
    .map(
      (s) => `<tr>
 <th scope="row">${s.id ? s.index + 1 : t('Depot', '車庫')}</th><td>${s.id || '—'}</td>
 <td>${s.customer.ready}–${s.customer.due}</td><td>${format(s.start)}</td>
 <td data-late="${s.slack < 0}">${format(s.slack)}</td>
 </tr>`,
    )
    .join('')
}
export function manifestCSV(l: Lang, delay: number, fleet: Fleet) {
  const t = switchLang(l)
  const header = t(
    'Truck,Delay,Stop,Customer,Load,Arrival,Earliest,Latest,Start,Departure,Margin',
    '車輛,延遲,站序,客戶編號,需求量,抵達,最早,最晚,開始,離開,餘裕',
  )
  return [
    header,
    ...fleet.trucks.flatMap((truck, i) =>
      truck.stops.map((s) =>
        [
          i + 1,
          delay,
          s.index + 1,
          s.id,
          s.customer.load,
          format(s.arrival),
          s.customer.ready,
          s.customer.due,
          format(s.start),
          format(s.end),
          format(s.slack),
        ].join(','),
      ),
    ),
    '',
  ].join('\r\n')
}
