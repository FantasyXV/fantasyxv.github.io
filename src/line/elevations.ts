import type { Kind, Occupant } from './model'

// Front elevations of the same eight station types as the factory model.
// They also work on devices that only support the flat view.
const mechanism: Record<Kind, string> = {
  conveyor: `<path d="M13 61h118v11H13zM20 72v8h10v-8m84 0v8h10v-8"/>
     <rect x="4" y="48" width="136" height="15" rx="7.5" class="steel"/>
     <g class="belt">${Array.from({ length: 11 }, (_, i) => '<circle cx="' + (12 + i * 12) + '" cy="55.5" r="4.3"/>').join('')}</g>
     <path d="M34 68h76" class="seam"/><path class="lamp" d="M107 44v-16h6v16zm0-9h6"/>`,
  buffer: `<path d="M22 74h100V29H22zm6-39h88v32H28z" class="steel" fill-rule="evenodd"/>
     <path d="M27 50h90M27 55h90M29 74v6h10v-6m66 0v6h10v-6"/>
     <path class="seam" d="M23 24h98"/>`,
  machine: `<path d="M15 71V15h115v56h-22V32H25v39z" class="steel"/>
     <path d="M19 20h104M42 26h26" class="seam"/><path d="M83 24h17m-17 3h17M108 33v35"/>
     <path d="M42 15v-5h31v5M48 10v5m5-5v5m5-5v5m5-5v5m5-5v5"/>
     <path d="M116 41h9v11h-9zM116 57h2m4 0h2m-8 4h2m4 0h2"/>
     <path d="M43 33v31h44V33" class="back"/>
     <g class="head"><path d="M52 32h26v8H52zM58 40h14v7H58zM63 47h4v5h-4z" class="part"/><path d="M65 52v5"/></g>
     <path class="carrier" d="M48 61h34v6H48zM57 58h16v3H57z"/>
     <path class="lamp" d="M117 15V5h5v10m-5-5h5"/>`,
  inspect: `<path class="steel" d="M40 67h-9V19h72v10H40z"/><path class="seam" d="M30 15h73"/>
     <path class="part" d="M69 29h19v10H69zM73 39h11v5H73z"/>
     <path class="laser" d="M78 45 57 61h42Z"/>
     <path d="M111 66V42h4v24M102 37h23v16h-23z" class="steel"/>
     <path d="m108 44 4 4 7-7" class="ok"/>
     <path class="carrier" d="M57 62h41v5H57zm8-4h25v4H65z"/>`,
  press: `<path d="M27 67V10h90v57h-10V25H37v42z" class="steel"/>
     <path class="seam" d="M26 15h91"/><path d="M53 10V5h38v5M63 25v18h18V25" class="part"/>
     <g class="head"><path d="M48 37h48v10H48z" class="steel"/><path d="m50 45 6-6m4 6 6-6m4 6 6-6m4 6 6-6m4 6 4-4"/></g>
     <path class="carrier" d="M50 60h44v7H50z"/>`,
  wash: `<path d="M18 68V19h108v49H18z" class="steel"/>
     <path d="M27 29h90v31H27z" class="back"/>
     <path d="M54 19v-8h36v8M45 29v6h9v-6m14 0v6h9v-6m14 0v6h9v-6"/>
     <path class="seam" d="M19 23h105"/>
     <path class="ok" d="m48 40-5 10m7-9v9m2-10 5 10m13-10-5 10m7-9v9m3-10 5 10m13-10-5 10m7-9v9m2-10 5 10"/>
     <path class="carrier" d="M50 54h44v6H50z"/>`,
  label: `<path d="M21 66V19h92v14H32v33z" class="steel"/>
     <path d="M38 46h39l10-16m-2 19h18l6-17" fill="none"/>
     <circle cx="45" cy="27" r="19" class="steel"/><circle cx="45" cy="27" r="8"/>
     <circle cx="98" cy="21" r="13" class="part"/><circle cx="98" cy="21" r="5"/>
     <path class="seam" d="M53 42h23l8-13"/>
     <path class="carrier" d="M66 53h42v14H66zM79 53v8h12v-8"/>`,
  pack: `<path d="M25 66V15h94v51h-9V26H34v40z" class="steel"/>
     <path d="M29 21h87" class="seam"/>
     <path class="carrier" d="M50 44h44v23H50zM65 44h14v12H65zM50 44l-10-9h19l8 9m27 0 10-9H85l-8 9"/>
     <path d="M62 26v10h20V26" class="part"/>`,
}

export function frontView(kind: Kind, slots: number) {
  const base =
    kind === 'buffer' || kind === 'conveyor'
      ? ''
      : '<path d="M13 67h118v9H13zM19 76v4h10v-4m86 0v4h10v-4"/><path d="M18 71h9m90 0h9"/>'
  const cases =
    kind === 'conveyor' || kind === 'buffer'
      ? Array.from({ length: slots }, (_, slot) =>
          kind === 'conveyor'
            ? '<path class="carrier" d="M-10 34h20v10h-20zM-12 44h24v3h-24zM-4 34v5m4-5v5"/>'
            : `<path class="carrier" transform="translate(${33 + (slot % 2) * 44} ${40 + Math.floor(slot / 2) * 18})" d="M0 0h32v9H0zM6 0v4m5-4v4"/>`,
        ).join('')
      : ''
  return `<svg viewBox="0 0 144 86" class="elevation" aria-hidden="true"><path d="M4 81h136" class="guide"/>${mechanism[kind]}${base}${cases}</svg>`
}

export function frontMotion(svg: SVGElement, kind: Kind) {
  const carriers = svg.querySelectorAll<SVGElement>('.carrier')
  const head = svg.querySelector('.head')
  const beam = svg.querySelector('.laser')
  return (row: Occupant[], selected: number) => {
    const progress = row[0]?.progress ?? 0
    head?.setAttribute(
      'transform',
      'translate(0 ' + (kind === 'press' ? 12 : 1.5) * Math.sin(Math.PI * progress) + ')',
    )
    if (beam) beam.setAttribute('visibility', row.length ? 'visible' : 'hidden')
    for (const [i, box] of carriers.entries()) {
      const part = row.find((a) => a.slot === i)
      box.setAttribute('visibility', part ? 'visible' : 'hidden')
      if (!part) continue
      box.classList.toggle('tracked', part.id === selected)
      if (kind === 'conveyor') {
        const x = 13 + (118 * (i + part.progress)) / carriers.length
        box.setAttribute('transform', 'translate(' + x + ' 0)')
      }
    }
  }
}
