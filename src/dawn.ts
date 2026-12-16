// The lighter ink drawing shares the sunset, Taipei 101, mullions and
// workbench positions with the painting. It arrives with the HTML.
const tower = Array.from({ length: 8 }, (_, i) => 'M1001 ' + (136 + 14 * i) + 'h29l-2 14h-25z').join('')

export const drawing = `<svg class="dawn-print" aria-hidden="true" viewBox="0 0 1254 627">
  <defs>
    <linearGradient id="first-light" x2="0" y2="1">
      <stop stop-color="#162a4e"/><stop offset=".38" stop-color="#675477"/>
      <stop offset=".68" stop-color="#e07668"/><stop offset=".82" stop-color="#ffa366"/>
      <stop offset="1" stop-color="#f4bd7b"/>
    </linearGradient>
    <radialGradient id="west-light">
      <stop stop-color="#ffda73" stop-opacity=".84"/><stop offset=".4" stop-color="#ff8054" stop-opacity=".57"/><stop offset="1" stop-color="#fc503c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tablet" x2=".94" y2="0">
      <stop stop-color="#0b1323"/><stop offset=".34" stop-color="#512d3d"/>
      <stop offset=".55" stop-color="#ac5445"/><stop offset=".78" stop-color="#583041"/><stop offset="1" stop-color="#241c2f"/>
    </linearGradient>
    <pattern id="city-roofs" patternUnits="userSpaceOnUse" width="94" height="53">
      <path fill="#393149" d="M3 27h16V12h12v6H35V4h15v29h9V22h20v-8h10v40H3Z"/>
      <path fill="#221e36" d="M0 18h15v35H0zM24 7h9v46h-9zM40 21h16v32H40zm14 13h20v19H54zm22-8h18v27H76z"/>
      <path d="M4 26h7M4 31h3M27 15h2m-2 12h3m-3 8h2M35 45h3m9-18h5M47 31h3m8 7h7m4-12h4m7 15h6m-4-25h2" stroke="#ffc287" stroke-width="1.4"/>
    </pattern>
    <pattern id="keys-print" width="105" height="36" patternUnits="userSpaceOnUse">
      <path d="M0 0v36h105V0Z" fill="#d38b70"/>
      <path stroke="#683845" d="M0 0v36M15 0v36M30 0v36M45 0v36M60 0v36M75 0v36M90 0v36"/>
      <path d="M11 0v20h8V0ZM26 0v20h8V0ZM56 0v20h8V0ZM71 0v20h8V0ZM86 0v20h8V0Z" fill="#12172a"/>
    </pattern>
  </defs>
  <path fill="#09111e" d="M0 0h1254v627H0z"/>
  <path fill="url(#first-light)" d="M468 75L1254 12v272H468z"/>
  <ellipse fill="url(#west-light)" cx="817" cy="211" rx="245" ry="136"/>
  <circle cx="817" cy="215" r="15.4" fill="#ffe888"/>
  <path fill="#ffbe86" opacity=".65" d="M703 180l68-2-98 8-62 2zm46-23 60-11-21 2-107 12zM853 194l107-12-51 10-92 7zm191-53 91-20 49-4-88 16z"/>
  <path fill="#ee805f" d="M809 101l81-17-28 11-88 19zM606 127l56-11-18 7-66 10zM1003 164l69-10-20 8-85 7zM710 221l134 1-21 3-79-1z"/>
  <path fill="#955065" d="M466 235l88-25 45 11 65-3 56 13 37-2 47 9 39-6 22 3 92-18 36 8 93-29 46 13 71-13 51 4v138H466Z"/>
  <path fill="#56445f" d="M467 223l48 5 32 10 45-3 61-9 43 1 78 26 35 1 21 10 82-36 47-2 36 4 57-15 51-4 70 12 25-5 56 6v120H467Z"/>
  <path fill="#ffac79" opacity=".74" d="M602 244l66-4 32 6 45 18-65-15-19-3zm219 14 76-21 31 1-83 20z"/>
  <path fill="#36344f" d="M465 240l68 6 53 12 66 4 39 11 46-9 45-16 42 16 54-17 43 3 71-21 65 25 25-7 51 7 33-11 40-4 48-2v145H465Z"/>
  <path fill="#1e2543" stroke="#d97f64" stroke-width=".9" d="M998 286l6-44h22l6 44m-26-151 5-8 4-45 4 45 5 8z${tower}"/>
  <path d="M1015 136v157m-9-47 2-108m16-2v108" fill="none" stroke="#435070" stroke-width="1.5"/>
  <path d="M1003 178h8m-8 57h7m10-42h9m-8-43h4" stroke="#f7966a"/>
  <path fill="#26233b" d="M465 259l128 11 62 11 76 10 88-11 85-20 52 9 63 5 96-31 70 2 69-15v184H465z"/>
  <path fill="url(#city-roofs)" d="M465 258l159 22 90 20 80-11 94-21 148 8 68-29 82 8 68-27v186H465z"/>
  <g stroke="#0d1527" stroke-width="9" fill="none">
    <path d="M464 62L1254 8M480 71v380M598 61v348M695 50v384M916 40v372M1203 12v418"/>
    <path d="M482 163l212-11M483 275l212-1M1204 150l50-3M483 391l772 9" stroke-width="6"/>
  </g>
  <path d="M335 471L737 412L1254 400V515L495 615Z" fill="url(#tablet)"/>
  <path d="M352 481L1254 410M398 513l855-80M496 606l750-118" stroke="#ffaf77" opacity=".4"/>
  <g fill="#121729" stroke="#dd8564" stroke-width="1.6" stroke-linejoin="round">
    <path d="M690 570l564-94v120L922 627H724z"/>
    <g transform="matrix(1 -.179 .86 .89 733 588)"><rect width="534" height="36" fill="url(#keys-print)"/></g>
    <path d="M443 507l157-17 87 43-161 23zM574 494l95-10 62 46-106 12z" fill="#ba735e"/>
    <path d="M494 521l34-4 8-9 13-2 9 3 56-6m-92 32 42-6 28-1 6-8 26-3m-2-11 48-8" stroke="#673745" fill="none"/>
    <path d="M532 326l126-6 6 89-127 15ZM593 417v26l-29 12h80l-30-15v-24Z"/>
    <path d="M549 369l17-2 4-6 4 10 3-10 2 17 4-28 5 26 3-19 2 14 2-26 3 32 4-26 2 28 2-19 7 10 3-6 4 3 22-3" stroke="#6ec1c3" fill="none"/>
    <path d="M534 420v45l-29 6 1 7 59-2 1-9-26-3v-46zM504 347q3-14 28-9l21 67-32 10z"/>
    <path d="M508 400l55-12-10 42-37 4z" fill="none"/>
    <path fill="#15192a" d="M710 416v-24l23-15 21 13v20l9-5v-42l22-16 21 14v42l20-13 37 24v20l21-13v-35l19-9 21 9v19l29-10 26 20v25l-167 24-111-21z"/>
    <path d="M737 401h14m22-33h26m-17 5v8m14 33h24m17 4h15m39-13h20m28 10h13" stroke-width="6" stroke="#ffb370"/>
    <path d="M846 479l127-17 89 38-160 26z" fill="#834145"/>
    <g transform="matrix(1 -.134 1.7 1 864 481)" fill="#17172a" stroke="none">
      <path d="M0 0h112v36H0zM0 9h112M0 18h112M0 27h112M14 0v36M28 0v36M42 0v36M56 0v36M70 0v36M84 0v36M98 0v36" fill="none" stroke="#311e2f" stroke-width=".8"/>
      <ellipse cx="14" cy="9" rx="5" ry="2.9"/><ellipse cx="28" cy="18" rx="5" ry="2.9"/>
      <ellipse cx="56" cy="9" rx="5" ry="2.9"/><ellipse cx="70" cy="27" rx="5" ry="2.9"/>
      <g fill="#ffdba5"><ellipse cx="28" cy="9" rx="5" ry="2.9"/><ellipse cx="42" cy="9" rx="5" ry="2.9"/><ellipse cx="42" cy="18" rx="5" ry="2.9"/><ellipse cx="70" cy="18" rx="5" ry="2.9"/></g>
    </g>
    <path d="M836 506q-29-13-62 4 1 32 33 28t29-32zm291-48q-29-12-62 2 1 32 33 28t29-30z"/>
    <path d="M1130 445v-46l32-12 8-35-38-47-69 23-20-18 61-33 48-8 60 72 3 44 20 12v46z"/>
    <path d="M1207 397l-54 1m-109-85-21 14-10 38m-9-15-8 12v14m23-26 7 14-5 8" fill="none" stroke-width="4"/>
    <circle cx="1140" cy="291" r="16"/><circle cx="1193" cy="361" r="19"/>
  </g>
</svg>`
