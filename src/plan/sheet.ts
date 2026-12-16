import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { axle, cart, label, metres, room, review, type Drawing, type Review, type Station } from './geometry'

// A top view of a two-metre machine with vents, enclosure, service panels,
// a nameplate and a wider line on its operating side. All marks rotate
// except the identifier. The footprint is the same as the exported polyline.
const stencil = `<defs>
  <pattern id="small-grid" width="25" height="25" patternUnits="userSpaceOnUse">
    <path d="M0 25V0H25" class="fine-grid"/>
  </pattern>
  <pattern id="metre-grid" width="100" height="100" patternUnits="userSpaceOnUse">
    <rect width="100" height="100" fill="url(#small-grid)"/><path d="M0 100V0H100" class="heavy-grid"/>
  </pattern>
  <pattern id="aisle-hatch" width="24" height="24" patternUnits="userSpaceOnUse">
    <path d="M-1 1 1 -1M0 24 24 0M23 25 25 23"/>
  </pattern>
  <path id="dim-slash" d="M-8 8 8 -8"/>
  <g id="bench-shape">
    <rect class="tool-shadow" x="-92" y="-66" width="200" height="150" rx="5"/>
    <rect class="tool-housing" x="-100" y="-75" width="200" height="150" rx="4"/>
    <path d="M-86-62H48V56H-86ZM-86-42H48M-86 34H48M60-62H88V56H60ZM60 15H88M40 34V56M-78-62V-42M-46 34V56"/>
    <path class="tool-front" d="M-96 69H96"/>
    <g class="tool-vents"><path d="M66-53H82M66-44H82M66-35H82M66-26H82M66-17H82M66-8H82M66 1H82"/>
    <circle cx="74" cy="35" r="7"/></g>
  </g>
  <g id="handles"><path d="M-106-45V-81H-70M70-81H106V-45M106 45V81H70M-70 81H-106V45"/></g>
</defs>`

export function reserved(plan: Drawing) {
  const left = axle - plan.aisle / 2,
    right = axle + plan.aisle / 2
  return `<rect data-lane x="${left}" width="${plan.aisle}" height="800"/>
    <rect x="${left}" width="${plan.aisle}" height="800" fill="url(#aisle-hatch)"/>
    <path class="lane-wall" d="M${left} 0V800M${right} 0V800"/>
    <path class="lane-axis" d="M600 800V0"/>
    <path class="lane-chevron" d="M580 155l20-20 20 20M580 180l20-20 20 20M580 410l20-20 20 20M580 435l20-20 20 20"/>
    <g class="dimensions inside">
      <path d="M${left} 813V898M${right} 813V898M${left - 18} 851H${right + 18}"/>
      <use href="#dim-slash" x="${left}" y="851"/><use href="#dim-slash" x="${right}" y="851"/>
      <rect x="514" y="826" width="172" height="50"/>
      <text x="600" y="865">${metres(plan.aisle)}</text>
    </g>`
}
export function machines(plan: Drawing, id: number, check: Review) {
  return [...plan.machines]
    .sort((a, b) => Number(a.id === id) - Number(b.id === id))
    .map((m) => piece(m, m.id === id, check.conflicts.has(m.id)))
    .join('')
}
function piece(m: Station, selected: boolean, issue: boolean) {
  const offset = [
    [-19, -2],
    [2, -19],
    [19, 2],
    [-2, 19],
  ][m.angle / 90]
  return `<g data-machine="${m.id}" transform="translate(${m.x} ${m.y})" class="piece${selected ? ' picked' : ''}${issue ? ' clash' : ''}">
    <use href="#bench-shape" transform="rotate(${m.angle})"/>
    ${selected ? `<use href="#handles" transform="rotate(${m.angle})"/>` : ''}
    ${selected ? `<rect x="${offset[0] - 55}" y="${offset[1] - 25}" width="110" height="50" rx="4" class="nameplate"/>` : ''}
    <text x="${offset[0]}" y="${offset[1] + 13}">${label(m.id)}</text>
  </g>`
}
export function sheet(l: Lang, plan: Drawing, id: number) {
  const t = switchLang(l)
  return `<svg viewBox="-110 -108 1420 1022" class="floor-sheet" aria-label="${t('12 by 8 metre example floor, with a central aisle. Select a machine below or drag it directly.', '長 12 公尺、寬 8 公尺的示例工廠與中央通道。請從選單選取機台或直接拖曳。')}" role="img">
    ${stencil}
    <rect x="-150" y="-140" width="1500" height="1100" fill="url(#metre-grid)"/>
    <g class="dimensions">
      <path d="M0-10V-96M1200-10V-96M-20-62H492M708-62H1220M-96 0H-10M-96 800H-10M-62-20V299M-62 501V820"/>
      <use href="#dim-slash" y="-62"/><use href="#dim-slash" x="1200" y="-62"/>
      <use href="#dim-slash" x="-62"/><use href="#dim-slash" x="-62" y="800"/>
      <text x="600" y="-48">12.0 m</text><text transform="translate(-49 400) rotate(-90)">8.0 m</text>
    </g>
    <g data-reserve>${reserved(plan)}</g>
    <path class="walls" d="M0 0H1200V800H0Z"/>
    <g class="cart-symbol" transform="translate(${axle} ${room.h - cart.length / 2 - 14})">
      <rect x="${-cart.width / 2}" y="${-cart.length / 2}" width="${cart.width}" height="${cart.length}" rx="15"/>
      <rect class="cart-top" x="-67" y="-48" width="134" height="104" rx="8"/>
      <path class="cart-front" d="M-25 14 0-14 25 14M-49-59H49"/>
      <path class="wheels" d="M-85-44v30m0 28v30M85-44v30m0 28v30"/>
    </g>
    <g data-machines>${machines(plan, id, review(plan))}</g>
  </svg>`
}
