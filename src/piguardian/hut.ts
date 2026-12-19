// An illustrated view from inside the mountain hut. Preserve the proportions
// of the camera frame so joint positions also match at mobile sizes.
function ridge(n: number, x: number, y: number, rise: number, h: number, d: number) {
  return Array.from({ length: n }, (_, i) => {
    const v = Math.sin(i * 7.29)
    const s = (0.54 + (0.48 * (v + 1)) / 2) * h
    return `<use href="#fir" transform="translate(${x + i * d}, ${y + i * rise + Math.cos(i) * 14}) scale(${s})"/>`
  }).join('')
}
export function valley() {
  return `<defs>
   <linearGradient id="sunset" x1="0" y1="0" x2="0.16" y2="1">
    <stop stop-color="#3a6285"/><stop offset=".34" stop-color="#ffa973"/><stop offset=".58" stop-color="#ffd690"/><stop offset="1" stop-color="#dc7749"/>
   </linearGradient>
   <radialGradient id="haze">
    <stop stop-color="#fff896" stop-opacity=".9"/><stop offset="1" stop-color="#ffac60" stop-opacity="0"/>
   </radialGradient>
   <linearGradient id="trail" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#885044"/><stop offset=".46" stop-color="#df9660"/><stop offset="1" stop-color="#674034"/></linearGradient>
   <path id="fir" d="M0 0H-3V-29L-23-23L-9-45L-20-41L-7-64L-14-59L0-100L13-61L7-64L18-42L8-47L22-24L3-29V0Z"/>
   <g id="rail-post"><path fill="#311e20" d="M-7-12H8V64H-7Z"/><path fill="#925039" d="M-7-12H-3V63H-7Z"/><path fill="#f3994e" d="M-9-14H8V-10H-9Z"/></g>
  </defs>
  <path fill="url(#sunset)" d="M0 0H800V410H0Z"/>
  <circle cx="539" cy="145" r="163" fill="url(#haze)"/><circle cx="539" cy="145" r="38" fill="#fff9c9"/>
  <g fill="#ffe3be"><path d="M363 75H492L396 71L448 67L322 72Z M568 118H694L601 112L543 116L624 116Z M70 50H365L218 44L258 40L167 39Z M269 98H386L296 93L248 97Z" opacity=".56"/></g>
  <path fill="#c76e55" d="M0 152L163 86L224 125L264 113L414 194L495 165L520 172L656 105L760 145L800 124V292H0Z"/>
  <path fill="#84475a" d="M0 30L191 124L219 118L266 157L289 149L401 199L446 192L637 235L800 177V296H0Z"/>
  <path fill="#515170" d="M0 198L165 160L241 163L379 232L486 199L612 150L718 123L800 137V293H0Z"/>
  <path fill="#d78670" opacity=".8" d="M182 218L440 210L325 225L636 229L266 244Z"/>
  <path fill="#243c51" d="M0 209L102 197L267 220L431 264L689 186L800 147V300H0Z"/>
  <g fill="#243c51">${ridge(39, 335, 300, -3, 0.7, 14)}</g>
  <g fill="#183143">${ridge(24, -36, 176, 6, 1.32, 17)}${ridge(16, 550, 302, -5.6, 1.5, 18)}</g>
  <g fill="#101f30">${ridge(7, 4, 206, 12, 2.1, 34)}${ridge(7, 604, 299, -16, 2.5, 31)}</g>
  <path fill="#101f30" d="M0 163L297 282H536L800 152V365H0Z"/>
  <path fill="url(#trail)" d="M0 279H800V410H0Z"/>
  <path fill="#602f29" opacity=".58" d="M0 295H800V299H0Z M0 325H800V328H0Z M0 363H800V367H0Z M119 325L153 298H162L129 325Z M510 365L501 327H508L519 365Z M574 297L560 279H571L585 297Z"/>
  <path fill="#341f22" d="M0 223H800V240H0Z M0 251H800V260H0Z"/>
  <path fill="#d47844" d="M0 223H800V228H0Z M0 251H800V253H0Z"/>
  <g>${Array.from({ length: 8 }, (_, i) => `<use href="#rail-post" x="${22 + 108 * i}" y="222"/>`).join('')}</g>
  <path fill="#0e1523" d="M0 0H800V410H0ZM42 23V339L122 376H678L758 339V23Z" fill-rule="evenodd"/>
  <path stroke="#815047" stroke-width="4" fill="none" d="M40 38V341L120 378H679L760 341V38M19 35H782"/>
  <g fill="#1a2737">${ridge(6, 550, 514, 0, 1.5, 55)}${ridge(6, -11, 541, -4, 1.95, 33)}</g>`
}
export function walker() {
  return `<g data-hiker transform="translate(400 317)">
    <ellipse cx="0" cy="3" rx="68" ry="8" fill="#2d1724" opacity=".56"/>
    <g stroke-linejoin="round" stroke-linecap="round" stroke-width="19" fill="none">
     <path data-leg stroke="#131c36" d="M4-70L7-42L-13-10H-4"/><path data-leg stroke="#2d3751" d="M-4-70L18-42L13-10H22"/>
    </g>
    <g data-coat>
     <path d="M-25-117L-31-130Q-57-131-51-80L-20-82Z" fill="#753d2b" stroke="#42242a" stroke-width="4"/>
     <path d="M-42-126Q-34-145-20-137L-11-112L-45-113Z" fill="#b76b3f"/>
     <path d="M-20-118L-23-70Q0-63 26-70L18-122Q4-153-20-118Z" fill="var(--coat)"/>
     <path d="M-5-132L4-66M9-92L21-99" stroke="#171b39" fill="none" stroke-width="3"/>
     <g fill="#e79568"><rect x="-11" y="-146" width="23" height="24"/><circle cx="2" cy="-162" r="26"/>
     <path d="M19-165L30-156L18-151Z"/></g>
     <path fill="#1e1727" d="M-29-170Q-29-193-8-193Q27-201 28-170L8-168L-5-157L-14-162L-13-144Q-29-146-29-170Z"/>
     <path d="M-17-159Q-25-155-14-149" stroke="#e79568" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M8-148Q15-143 20-148" stroke="#8a3c2a" stroke-width="2.5" fill="none"/>
     <circle cx="15" cy="-161" r="2.8" fill="#161829"/>
     <g data-mine><path d="M-14-163H4M3-166H24V-156Q9-148 4-156Z" stroke="#271f33" stroke-width="3.5" fill="none"/>
     <path d="M-27-167L-33-184L-24-181L-16-195L1-194L9-201L25-183Z" fill="#1e1727"/></g>
     <g data-guest><path d="M-28-184Q-29-205-3-202Q17-202 25-183Z" fill="#f4a343"/><path d="M-32-170H30V-186H-32Z" fill="#ffd472"/><circle cy="-205" r="8" fill="#ffcb67"/></g>
     <g data-walker-arm>
      <path d="M-14-115L-19-89L-11-71" fill="none" stroke="#181d35" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-14-117L-19-89L-11-71" fill="none" stroke="var(--coat)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="-8" cy="-63" r="9" fill="#e99974"/>
     </g>
    </g>
  </g>`
}
