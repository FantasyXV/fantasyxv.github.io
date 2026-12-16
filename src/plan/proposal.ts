import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { axle, cart, generate, label, limits, metres, room, type Drawing, type Station } from './geometry'

// One axonometric projection for the floor, machines and dimension lines.
const project = (x: number, y: number) =>
  `${(0.92 * x - 0.78 * y).toFixed(1)} ${(0.38 * x + 0.53 * y).toFixed(1)}`
const basis = 'matrix(.92 .38 -.78 .53 0 0)'
export const starter = { rows: 4, aisle: 240 }

export function axon(drawing: Drawing) {
  const { aisle, machines } = drawing
  const lane = axle - aisle / 2
  const blocked = aisle < cart.width
  return `<svg class="axon${blocked ? ' pinched' : ''}" viewBox="-702 -181 1924 1203" aria-hidden="true">
 <defs>
  <pattern id="paving" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100"/></pattern>
  <pattern id="brushing" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 22L22 0M20 24L24 20"/></pattern>
  <g id="proposal-unit">
    <g transform="matrix(.92 .38 0 1 -150.5 1.75)">
     <rect width="200" height="116" y="-116" class="block-cream"/>
     <path d="M0-17H200M34-112V-17M12-100H22M12-90H22M12-80H22M12-70H22M12-60H22M160-113V-17"/>
     <rect x="48" y="-103" width="98" height="70" class="block-face"/>
     <path d="M54-36V-95H145M54-64H146M97-95V-33" class="block-light"/>
     <rect x="168" width="23" height="30" y="-92" class="shop-window"/><path d="M168-54H190M168-46H190"/>
    </g>
    <g transform="matrix(.78 -.53 0 1 33.5 77.75)">
      <rect width="150" height="116" y="-116" class="block-side"/>
      <path d="M0-17H150M116-116V-17M14-55H92V-30H14ZM14-42H92" />
    </g>
    <g transform="translate(0 -116) ${basis}">
      <path class="block-roof" d="M-100-75H100V75H-100Z"/>
      <path d="M-86-60H49V60H-86ZM62-50H88M62-36H88M62-22H88M62-8H88M62 6H88M62 20H88"/>
      <path d="M-86 30H48M-72-58V30" />
    </g>
  </g>
 </defs>
 <path d="M-624 424v19l1104 456 624-424v-19L480 880Z" class="block-side"/>
 <g transform="${basis}">
   <path class="block-cream" d="M0 0h1200v800H0Z"/>
   <rect width="1200" height="800" fill="url(#paving)" class="slab"/>
   <path d="M-40 800h1300M1200 840v-900M-40 0h1300M0 840v-900" class="extenders"/>
   <g class="aisle-paint">
    <rect x="${lane}" width="${aisle}" height="800" fill="url(#brushing)"/>
    <path d="M600 75V725" stroke-dasharray="22 22"/>
    <path class="direction" d="M565 146l35-55 35 55M565 413l35-55 35 55M565 680l35-55 35 55"/>
    <path d="M${lane} 825v110m-20-30h${aisle + 40}m-20-80v110"/>
   </g>
 </g>
 <g class="units">
 ${[...machines]
   .sort((a, b) => a.y - b.y || a.x - b.x)
   .map(
     (m) =>
       `<use href="#proposal-unit" class="${m.angle ? 'rear' : 'front'}" transform="translate(${project(m.x, m.y)})"/>`,
   )
   .join('')}
 </g>
 <text x="-200" y="816" transform="rotate(22 -200 816)" text-anchor="middle">${metres(aisle)}</text>
 <text x="906" y="748" transform="rotate(-34 906 748)" text-anchor="middle">8 m</text>
 <text x="-465" y="599" transform="rotate(22 -465 599)" text-anchor="end">12 m</text>
 </svg>`
}

export function proposalStatus(l: Lang, plan: Drawing) {
  const t = switchLang(l)
  const n = plan.machines.length
  const short = cart.width - plan.aisle
  return `<strong>${n}${t(' machines', ' 台機台')}</strong> ${short > 0 ? t(`The cart needs ${short} cm more.`, `通道還差 ${short} 公分。`) : t(`${metres(plan.aisle)} clear for the cart.`, `中央淨寬 ${metres(plan.aisle)}，搬運車可通過。`)}`
}

// The dimension lines follow the rotated footprint. CAD coordinates below it use the lower-left origin.
export function footprintDetail(m: Station) {
  const { left, right, top, bottom } = limits(m)
  const w = right - left,
    h = bottom - top
  return `<svg class="footprint" viewBox="0 -18 520 320" aria-hidden="true">
 <g transform="translate(245 147)">
  <path class="datum" d="M-196 0H196M0-145V145"/>
  <g transform="rotate(${m.angle})">
   <rect x="-100" y="-75" width="200" height="150"/>
   <path class="front" d="M-100 67H100"/>
  </g>
  <g class="dim" transform="translate(-${w / 2} -${h / 2})">
   <path d="M0-4V-34M${w}-4V-34M-6-24H${w + 6}M-4-20l8-8M${w - 4}-20l8-8"/>
   <path d="M${w + 4} 0h38m-14-5v${h + 10}m-24-5h38M${w + 23} 5l10-10M${w + 23} ${h + 5}l10-10"/>
   <text x="${w / 2}" y="-34" text-anchor="middle">${w * 10}</text>
   <text x="${w + 38}" y="${h / 2 + 9}">${h * 10}</text>
  </g>
  <text text-anchor="middle" y="-14">${label(m.id)}</text>
  <circle r="5"/>
  <text class="angle" text-anchor="middle" y="39">${m.angle}°</text>
 </g>
 </svg>`
}

export function coordinates(m: Station) {
  return `X ${m.x * 10}  ·  Y ${(room.h - m.y) * 10}  mm`
}

export function connectProposal(l: Lang, apply: (plan: Drawing) => void) {
  const form = document.querySelector<HTMLElement>('.request-builder')!
  const figure = document.querySelector<HTMLElement>('.proposal-drawing')!
  const count = form.querySelector<HTMLSelectElement>('#rows')!
  const width = form.querySelector<HTMLSelectElement>('#clear')!
  const go = form.querySelector<HTMLButtonElement>('button')!
  const caption = document.querySelector<HTMLElement>('.proposal-result')!
  const t = switchLang(l)
  let plan = generate(starter.aisle, starter.rows)
  function preview() {
    plan = generate(Number(width.value), Number(count.value))
    figure.innerHTML = axon(plan)
    caption.innerHTML = proposalStatus(l, plan)
    go.querySelector('span')!.textContent =
      plan.aisle < cart.width ? t('Widen to 1.8 m', '加寬至 1.8 m') : t('Open in editor', '套用到編輯器')
  }
  width.onchange = count.onchange = preview
  go.onclick = () => {
    if (plan.aisle < cart.width) {
      width.value = String(cart.width)
      preview()
      return
    }
    apply(plan)
  }
  for (const select of [count, width]) select.disabled = false
  go.hidden = false
  preview()
}
