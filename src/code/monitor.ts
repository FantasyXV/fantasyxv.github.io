import { phrases } from '../../content/mandarin'
import { archive } from '../benchmark/archive'
import { all, results } from '../benchmark/results'
import { examples, raster } from '../digits/ink'
import { impact } from '../digits/impact'
import { updates } from '../digits/lessons'
import { comparisons } from '../line/comparison'
import { axle, cart, limits, review } from '../plan/geometry'
import { cartTrial } from '../plan/setup'
import { experiment, maps } from '../search/moves'
import { shortlist } from '../voice/search'

// Three projected corners of the monitor, checked by npm run terminal.
export const projection = '0.4657 0.05696 0 0.44215 226.13572 168.08063'

function digit() {
  const data = impact(updates, 4, 9)
  const pixels = raster(examples[1])
  const levels = Array<string>(9).fill('')
  pixels.forEach((value, i) => {
    const shade = Math.round(value * 8)
    if (shade) levels[shade] += 'M' + 10 * (i % 28) + ' ' + 10 * Math.floor(i / 28) + 'h8v8h-8Z'
  })
  return `<g transform="translate(32 53)">
    <rect width="280" height="280" fill="url(#pixel-grid)"/>
    ${levels.map((path, i) => (path ? `<path opacity="${i / 8}" d="${path}"/>` : '')).join('')}
    </g>
    <text x="399" y="115" font-size="51">4 →</text>
    <text x="399" y="273" font-size="177" class="lit">${data.guess}</text>`
}
function speech() {
  const phrase = phrases[0]
  const winner = shortlist(phrase, { letters: 2, syllables: 1 })[0].seq.split(' ').at(-1)
  return `<text x="260" y="227" font-size="216">${phrase.seal}</text>
    <text x="260" y="330" font-size="76" class="lit">${winner}</text>`
}
function factory() {
  return comparisons
    .map(
      (run, i) => `<g transform="translate(38 ${64 + i * 104})">
    <rect height="48" width="${(280 * run.duration) / comparisons[0].duration}" fill="currentColor"/>
    <text x="384" y="44" font-size="57" class="lit">${run.duration}s</text>
  </g>`,
    )
    .join('')
}
function workshop() {
  const { plan } = cartTrial(true)
  const { obstacle, stop } = review(plan)
  return `<g transform="translate(38 45) scale(.37)">
    <path d="M0 0H1200V800H0Z" fill="none" stroke="currentColor" stroke-width="15"/>
    <path d="M${axle - plan.aisle / 2} 0v800M${axle + plan.aisle / 2} 0v800" stroke="currentColor" stroke-width="12" stroke-dasharray="26 18"/>
    ${plan.machines
      .map((m) => {
        const { left, right, top, bottom } = limits(m)
        return `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="12" ${m === obstacle ? 'class="lit"' : ''}/>`
      })
      .join('')}
    <rect x="${axle - cart.width / 2}" y="${stop - cart.length / 2}" width="${cart.width}" height="${cart.length}" fill="none" stroke="currentColor" stroke-width="18"/>
    <path d="M${axle} 720v-175m-54 54 54-54 54 54" stroke="currentColor" stroke-width="28" fill="none"/>
  </g>`
}
function memory() {
  const totals = results(archive, { ...all, question: 'E' })
  return `<g transform="translate(42 62)">${Array.from(
    { length: totals.n },
    (_, i) =>
      `<rect x="${(i % 10) * 26}" y="${Math.floor(i / 10) * 26}" width="21" height="21" rx="3" class="${i >= totals.strict ? 'lit' : ''}" opacity="${i >= totals.content ? 0.2 : 1}"/>`,
  ).join('')}</g>
     <text x="395" y="181" font-size="96">${totals.strict}</text><text x="395" y="269" font-size="71" class="lit">${totals.gap}</text>`
}
function shift() {
  const frames = experiment('relative', maps[0]).slice(0, 6)
  return `<g transform="translate(260 193)">
    ${[54, 105, 157].map((r) => `<circle fill="none" stroke="currentColor" r="${r}" stroke-width="3" opacity=".4"/>`).join('')}
    ${frames[0].points.map((p, i) => `<circle cx="${p[0] * 64}" cy="${p[1] * 64}" r="8"/><polyline stroke="currentColor" fill="none" stroke-width="4" points="${frames.map((f) => f.points[i].map((v) => (v * 64).toFixed(1)).join(',')).join(' ')}"/>`).join('')}
    <circle r="16" class="lit"/>
   </g>`
}

// The explicit image size and SVG viewBox keep the projected display in sync.
// The schematics are decorative. The values and examples have text below.
export function monitor() {
  return `<div class="terminal" aria-hidden="true">
    <img width="1440" height="1200" src="/images/code-room.webp" fetchpriority="high" alt="">
    <svg viewBox="0 0 840 700" width="840" height="700" fill="currentColor" text-anchor="middle">
      <defs>
        <radialGradient id="screen-tint"><stop stop-color="#0b4b43"/><stop offset="1" stop-color="#041f28"/></radialGradient>
        <pattern id="pixel-grid" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="8" height="8" opacity=".1"/></pattern>
        <pattern id="raster-lines" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="#081b24" opacity=".28"/></pattern>
      </defs>
      <g transform="matrix(${projection})">
        <rect width="520" height="386" rx="19" fill="url(#screen-tint)"/>
        <g class="screen-digits">${digit()}</g>
        <g class="screen-pinyin">${speech()}</g>
        <g class="screen-line">${factory()}</g>
        <g class="screen-layout">${workshop()}</g>
        <g class="screen-benchmark">${memory()}</g>
        <g class="screen-dpasa">${shift()}</g>
        <rect width="520" height="386" rx="19" fill="url(#raster-lines)"/>
      </g>
    </svg>
   </div>`
}
