// Two gantries and a projected chronograph on the painted conveyor.
// Arc lengths and labels are populated from the editor, never from the image.
export function inspection() {
  const ticks = Array.from(
    { length: 32 },
    (_, i) =>
      `<path transform="rotate(${i * 11.25})" d="M0 -100v${i % 4 === 0 ? 11 : 5}" stroke-width="${i % 4 === 0 ? 3.4 : 2}"/>`,
  ).join('')
  return `<defs>
    <linearGradient id="scan-beam" x2="0" y2="1">
       <stop stop-color="#66ffd3" stop-opacity=".18"/>
       <stop offset=".8" stop-color="#1cff9e" stop-opacity=".42"/>
       <stop offset="1" stop-color="#95ffe9" stop-opacity=".85"/>
    </linearGradient>
    <radialGradient id="scanner-glint"><stop stop-color="#f1ffd2"/><stop offset=".2" stop-color="#8fffba"/><stop offset="1" stop-color="#16ff86" stop-opacity="0"/></radialGradient>
    <radialGradient id="trace-depth"><stop stop-color="#173952"/><stop offset=".74" stop-color="#062034"/><stop offset="1" stop-color="#031323"/></radialGradient>
    <linearGradient id="trace-back"><stop stop-color="#061628" stop-opacity=".5"/><stop offset=".14" stop-color="#062235" stop-opacity=".94"/><stop offset=".83" stop-color="#031323" stop-opacity=".94"/><stop offset="1" stop-color="#071928" stop-opacity="0"/></linearGradient>
  </defs>
  <g class="inspection-lights">
    <g class="near-light">
      <ellipse cx="954" cy="429" rx="76" ry="20" fill="url(#scanner-glint)"/>
      <path d="M932 474L1056 480L1077 575L957 612L829 591Z" fill="url(#scan-beam)" opacity=".65"/>
      <path d="M934 471L1060 476" stroke="#e0fff4" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g class="far-light">
      <ellipse cx="1563" cy="333" rx="35" ry="10" fill="url(#scanner-glint)"/>
      <path d="M1550 353H1612L1622 393L1588 405L1530 402Z" fill="url(#scan-beam)" opacity=".75"/>
    </g>
  </g>
  <g class="inspection-watch" data-run>
    <path d="M1530 353L1610 353L1621 391 1591 404 1529 402Z" fill="url(#scan-beam)" opacity=".86"/>
    <g fill="none" stroke="currentColor" stroke-width="3">
      <path class="tray-edge" pathLength="1" d="M1529 402 1565 387 1622 391 1622 421 1591 435 1531 430ZM1529 402L1591 405 1622 391M1591 405V435"/>
      <path d="M1290 402L1411 457 1532 424"/>
      <circle cx="1530" cy="424" r="7" fill="#051624"/>
    </g>
    <path class="ray" d="M1530 402L1592 405L1622 391" stroke="#fff7bd" stroke-width="4.5" fill="none"/>
    <ellipse cx="1530" cy="424" rx="34" ry="33" opacity=".7" fill="url(#scanner-glint)"/>
    <g transform="translate(1228 359)">
      <rect x="27" y="-104" width="435" height="126" rx="14" fill="url(#trace-back)"/>
      <g transform="translate(126 -62)">
        <g class="clock-live">
          <path d="M0-4H26" stroke="currentColor" stroke-width="8"/>
          <text x="45" y="9" data-active-time></text>
        </g>
        <g transform="translate(0 53)" class="clock-idle">
          <path d="M0-4H26" stroke="currentColor" stroke-width="8"/>
          <text x="45" y="9" data-waiting-time></text>
        </g>
      </g>
      <circle r="107" stroke="currentColor" stroke-width="2.5" fill="url(#trace-depth)"/>
      <g stroke="#caedf8" opacity=".86">${ticks}</g>
      <circle r="77" stroke="#39516b" stroke-width="17" fill="none"/>
      <g class="elapsed-arc" fill="none" stroke-width="16" transform="rotate(-90)" data-elapsed-arc></g>
      <g class="sweep-hand">
        <path d="M0 -105V-57" stroke="#fffbee" stroke-width="4"/>
        <circle cx="0" cy="-78" r="6" fill="#fff7de"/>
      </g>
      <text data-watch-part text-anchor="middle" y="17"></text>
    </g>
  </g>`
}
