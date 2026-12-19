import { runs } from '../content/recognition-runs'

// This is the 2:1 coordinate system of the two paintings. The paper, keys,
// rails and window frames coincide, so they share a single layer of line art.
const monitor = `<g transform="matrix(.98 -.059 .109 .99 548 328)">
  <g clip-path="url(#display-clip)" fill="none">
    <path class="audio-head" stroke="var(--line)" stroke-width="1" d="M1 5V71"/>
    <g class="discover tune">
      <path d="M0 0H109V79H0Z" fill="var(--well)"/>
      <path d="M2 12h106M2 25h106M2 38h106M2 52h106" stroke="var(--frost)" stroke-width=".5"/>
      ${runs.ticket.waves[0]
        .map((wave, i) => {
          const line = Array.from(wave, (key, j) => {
            const y = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.indexOf(key) / 4
            return 'M' + (j * 0.485).toFixed(2) + ' ' + (25 - y) + 'v' + y * 2
          }).join('')
          const color = i === 3 ? 'var(--accent)' : 'var(--line)'
          return `<g transform="translate(${5 + i * 26} 0)"><path d="${line}" stroke="${color}" pathLength="1" stroke-width=".7"/><text x="9" y="66" lang="zh-Hant" fill="${color}" text-anchor="middle">${runs.ticket.han[i]}</text></g>`
        })
        .join('')}
    </g>
  </g>
</g>`

// A second carriage follows the curved track from behind the amplifier.
// Its wheels, bodywork and amber-lit windows are drawn separately from the city.
const carriage = `<g clip-path="url(#arrival-clip)">
  <g transform="translate(862 452)">
    <g class="carriage">
      <path d="M-37 -4 L36 -5 38 0 Q10 2 -32 0Z" fill="#251417" opacity=".8"/>
      <g fill="#221518" stroke="#82604d" stroke-width=".7">
        ${[-26, -17, 18, 27].map((x) => `<circle cx="${x}" cy="-3.7" r="3.25"/>`).join('')}
      </g>
      <path d="M-36 -21 Q-36 -25 -32 -25 H33 L37 -22 V-7 L32 -5 H-32 L-36 -9Z" fill="url(#coach-paint)" stroke="#35252b" stroke-width="1.2"/>
      <path fill="#543733" d="M-36 -22L-31 -20V-5L-36 -9Z"/>
      <path fill="#e7bb84" d="M-36 -21Q-36 -27 -30 -27H28 Q35 -27 37 -22L-29 -21Z"/>
      <path fill="#75554f" d="M-34 -24L-29 -27H25L29 -24Z"/>
      <path fill="none" stroke="#2b2334" stroke-linejoin="round" d="M-19 -26l-7 -6 7 -5 6 5 -6 6M-24 -37h12M9 -27h17" />
      <path fill="#312227" d="M-19 -22H-11V-5H-19ZM13 -22H21V-5H13Z"/>
      <path d="M-30 -11H-19M-11 -11H13M21 -11H36" stroke="#ffe7bd" stroke-width=".65"/>
      <g fill="url(#coach-light)" stroke="#773219" stroke-width=".4">
        ${[-28, -23, -17.75, -14.5, -9, -4, 1, 6, 14, 17.25, 23, 28].map((x, i) => `<rect x="${x}" y="-19.5" rx=".7" width="${[2, 3, 8, 9].includes(i) ? 2.75 : 4.35}" height="6.2"/>`).join('')}
      </g>
      <path d="M-26 -13.5q1 -4 2 0M-7 -13.5q1 -5 2 0M7 -13.5q1 -4 2 0M24 -13.5q1 -4 2 0" fill="#813e23"/>
      <circle cx="-33.5" cy="-14" r="1.1" fill="#ff8569"/>
      <circle cx="35" cy="-12.5" r="1.25" fill="#fff9de"/>
      <path fill="#e6a04b" opacity=".25" d="M-37 2L33 2 28 4 -20 4Z" />
    </g>
  </g>
</g>`

const miniature = `<g class="discover windowsill">
  <path fill="url(#coach-light)" opacity=".8" d="M763 402h10v7h-10zM782 402h11v7h-11zM760 425h12v9h-12zM794 380h8v5h-8zM868 404h6v5h-6zM882 404h7v6h-7zM986 396h10v6h-10zM1005 397h10v7h-10zM1025 399h6v5h-6z"/>
  <g class="town-voice" transform="translate(772 350)">
    <path fill="var(--ink)" d="M-20 -20q0 -7 7 -7H15Q22 -27 22 -20V-12Q22 -5 15 -5H6L-1 2V-5H-13Q-20 -5 -20 -12Z"/>
    ${[-7, 1, 9].map((x) => `<circle cx="${x}" cy="-16" r="2.3" fill="var(--paper)"/>`).join('')}
  </g>
</g>`

const plans = `<g class="discover design-trace" stroke-linecap="round" stroke-linejoin="round">
  <path fill="none" stroke="var(--beacon)" stroke-width="1.55" pathLength="1" d="M495 544L541 537L532 534L515 534L509 526L516 520L541 506L560 508L570 512M566 516L562 509L572 511M553 500L538 498L503 514L497 520L504 534L497 536Z"/>
  <path d="M617 538L712 521L680 500L592 511Z" fill="var(--tint)"/>
  <g transform="matrix(1 -.16 .43 1 589 482)" stroke="var(--ink)" stroke-width="1" fill="var(--raised)">
    <path d="M5 48H91V56H5ZM5 48L-1 43H85L91 48" />
    ${Array.from({ length: 13 }, (_, j) => `<path d="M${5 + j * 6} 49l-6 -6" stroke-width=".6"/>`).join('')}
    <path d="M37 46V20H62V45M29 43V16H54L62 20" fill="none" stroke-width="1.5"/>
    <path d="M36 26H63V17H36ZM36 17L28 13H54L63 17M36 26L28 22V13L36 17Z"/>
    <g class="paper-carton">
      <path d="M3 45H16V33H3ZM3 33L-2 30H11L16 33M3 45L-2 42V30L3 33Z" fill="var(--accent)"/>
      <path d="M10 44V34L5 30" stroke-width="2"/>
    </g>
  </g>
</g>`

const mechanics = `<g class="discover trace-arm" fill="none" stroke="var(--beacon)" stroke-width="1.3">
  <path d="M1180 363A19 19 0 0 1 1219 363 A19 19 0 0 1 1180 363 M1199 340v46M1176 363h46M1030 308l-17 25" stroke-dasharray="2 2"/>
  <path d="M1008 368C1031 310 1104 327 1104 386" stroke-dasharray="4 4" />
  <g class="target-echo">
    <path d="M1090 368h27v24h-27zm0 0 -6 -6h26l7 6m-33 -6v23l6 7" fill="var(--glass)"/>
    <path d="M1080 385l-10 8 31 7 28 -9 -8 -6" stroke-width="2"/>
  </g>
  <circle class="trace-tool" cx="0" cy="0" r="2.6" fill="var(--ink)" />
</g>`

const game = `<g class="discover next-stone">
  <ellipse cx="968" cy="492" rx="6.25" ry="2.7" fill="var(--grid-ink)" opacity=".55"/>
  <ellipse cx="966" cy="489" rx="6" ry="3.4" fill="var(--paper)" stroke="var(--midnight)" stroke-width=".7"/>
  <ellipse cx="965" cy="487.8" rx="3.5" ry="1.3" fill="var(--veil)"/>
  <ellipse class="landing" cx="966" cy="488" rx="13" ry="7" fill="none" stroke="var(--beacon)" stroke-width="1.8"/>
</g>`

const keys = `<g class="discover nocturne" fill="var(--beacon)">
  <path d="M799 571l10 -1 26 27 6 -1 17 17 -17 3Z"/>
  <path d="M864 562l6 -1 28 27 6 -1 15 13 -17 3Z"/>
  <path d="M885 558l8 -1 32 24 4 -.5 16 13 -16 3Z"/>
  <path d="M933 549l9 -1 34 24 4 -1 18 13 -18 3Z"/>
  <path d="M970 543l8 -1 35 22 6 -1 18 13 -18 3Z"/>
</g>`

export const tableau = `<svg class="tableau" viewBox="0 0 1254 627" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="display-clip"><path d="M1 1L107 1L108 74L5 78L6 55L1 58Z"/></clipPath>
    <clipPath id="arrival-clip"><path d="M700 405H908V462H700V439H692V405Z"/></clipPath>
    <linearGradient id="coach-light" x2="0" y2="1">
      <stop stop-color="#ffbd62"/><stop offset=".58" stop-color="#ffef9f"/><stop offset="1" stop-color="#f09036"/>
    </linearGradient>
    <linearGradient id="coach-paint" x2="0" y2="1">
      <stop stop-color="#6c352a"/><stop offset=".6" stop-color="#aa5536"/>
      <stop offset=".65" stop-color="#315555"/><stop offset="1" stop-color="#1e2929"/>
    </linearGradient>
    <linearGradient id="streak"><stop stop-color="#f5f8ff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <g stroke="var(--beacon)">
    <circle cx="1016" cy="80" r="1.45" fill="var(--beacon)" class="tower"/>
    <path class="shooting" d="M0 0L62 -20" stroke="url(#streak)" stroke-width="1.2" />
  </g>
  ${monitor}${carriage}${miniature}${plans}${mechanics}${game}${keys}
</svg>`
