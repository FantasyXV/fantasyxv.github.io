// Two small silhouettes behind the models, kept out of the first page load.
export function bank(harbor: boolean) {
  let state = harbor ? 128 : 341
  const random = (max: number) => {
    state = (state * 16807) % 2147483647
    return Math.floor((max * state) / 2147483647)
  }
  function scatter(n: number, draw: (i: number) => string) {
    return Array.from({ length: n }, (_, i) => draw(i)).join('')
  }
  const amber = '#ecbb6d',
    cool = harbor ? '#a2ecd9' : '#e0f4bb'
  const ridge = (y: number, height: number) => {
    let path = ''
    for (let i = 0; i <= 84; i++) {
      const at =
        y +
        Math.round(height * (Math.cos(i * 0.2) + 0.36 * Math.sin(i * 0.51) + 0.38 * Math.cos(i * 0.91))) +
        random(16)
      path += i * 20 + ' ' + at + ' '
    }
    return `<path d="M0 300V${y}L${path}V300Z"/>`
  }
  const horizon = harbor
    ? `
  <g fill="#183547">${ridge(153, 33)}</g>
  <g fill="#12293a">${ridge(182, 21)}</g>
  <g fill="#0b1f33">${scatter(90, (i) => {
    const height = random(77) + 17,
      x = i * 19 - 5,
      y = 225 - height
    return `<path d="M${x} 235V${y}h6v-5h7v5h8v${height + 10}Z"/>${scatter(4, () => `<path fill="${random(3) ? amber : cool}" opacity=".42" d="M${x + 3 + random(15)} ${y + 6 + random(height - 6)}h3v2h-3Z"/>`)}`
  })}</g>
  <g stroke="#102234" stroke-width="4" fill="#132337">
   ${[141, 427, 1440, 1588]
     .map(
       (x, i) => `<g transform="translate(${x},222) scale(${i === 0 || i === 3 ? 1 : 0.69})">
   <path d="M-39 0L-19-79H24L37 0H28L18-69H-12L-30 0ZM-70-81H-2L73-114L76-110L4-75H-70Z"/>
   <path d="M-14-88L-7-132L13-88M-63-88L-6-132L75-114M56-103V-54H62V-106" fill="none" stroke-width="2"/>
   <rect x="-31" y="-97" width="38" height="16"/><circle cx="-6" cy="-132" r="2" fill="${amber}" stroke="none"/>
   </g>`,
     )
     .join('')}
  </g>
  <path d="M0 220H1680V300H0Z" fill="url(#sea)"/>
  ${scatter(133, () => `<path d="M${random(1680)} ${224 + random(55)}h${random(28)}" stroke="${random(2) ? amber : cool}" stroke-width="1.3" opacity=".34"/>`)}
  <path d="M0 245H1680V300H0Z" fill="#122737"/>
  ${scatter(144, (i) => `<path d="M${i * 12} 267v-9" stroke="#17283a" stroke-width="2"/>`)}
  <path d="M0 260H1680M0 264H1680" stroke="#122737" fill="none"/>
 `
    : `<g fill="#243c4b">${ridge(108, 52)}</g>
    <g fill="#172f41">${ridge(152, 39)}</g>
    <g fill="#0c2434">${ridge(194, 41)}</g>
    ${scatter(88, () => `<path d="M${random(1680)} ${185 + random(78)}h${random(4) + 1}" stroke="${random(2) ? amber : cool}" stroke-width="2" opacity=".62"/>`)}
    <g fill="#0d1e2e">
    ${scatter(143, (i) => `<g transform="translate(${i * 12} 274) scale(${0.34 + random(110) / 100})"><path d="M-2 0V-18H-23L-11-37H-18L-5-61H-12L0-98L13-61H6L18-37H10L24-18H2V0Z"/></g>`)}
    </g>
    <path d="M0 240Q290 220 657 237T1362 224Q1520 222 1680 211V300H0Z" fill="#102436"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1680 300" width="1680" height="300" preserveAspectRatio="none">
 <defs>
 <linearGradient id="sky" x2="0" y2="1">
 <stop stop-color="#071220" stop-opacity="0"/>
 <stop offset=".31" stop-color="${harbor ? '#1b3951' : '#213753'}" stop-opacity=".63"/>
 <stop offset=".69" stop-color="${harbor ? '#bb7056' : '#2f4f62'}"/>
 <stop offset="1" stop-color="#132336"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#294759"/><stop offset=".66" stop-color="#0b1c31"/></linearGradient>
 <radialGradient id="lantern"><stop stop-color="${amber}"/><stop offset="1" stop-color="${amber}" stop-opacity="0"/></radialGradient>
 </defs>
 <path d="M0 0H1680V300H0Z" fill="url(#sky)"/>
 ${scatter(103, () => `<circle cx="${random(1680)}" cy="${random(125)}" r="${random(4) ? 0.83 : 1.47}" fill="${cool}" opacity=".6"/>`)}
 ${horizon}
 ${scatter(36, (i) => `<g transform="translate(${i * 48} 271)"><circle cy="-6" r="17" fill="url(#lantern)" opacity=".36"/><path d="M0 17V-6" stroke="#3a464d" stroke-width="3"/><circle cy="-6" r="2" fill="#fada95"/></g>`)}
 </svg>`.replaceAll(/\s+/g, ' ')
}
