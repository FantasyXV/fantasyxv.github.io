// Coloured ink under the cover illustrations. Draw each object near x=300
// so the narrow windows, square index and wide project covers can share it.
const prints: Record<string, string> = {
  'voice-room': `
    <path fill="#282239" d="M0 0h600v300H0z"/>
    <path fill="#734252" d="M0 0h237v193H0z"/>
    <circle fill="#ffb962" cx="120" cy="114" r="37"/>
    <path fill="#463148" d="M0 151l38-14 49 8 30-3 64 21 56-16v52H0z"/>
    <path fill="#1d1d33" d="M0 164h34v-11h26v27h13v-17h35v10h34v-21h15v-14h20v31h37v-10h24v43H0zM56 0h8v202h-8zm125 0h10v194h-10zM0 78h235v5H0z"/>
    <path fill="#462d35" d="M0 204l600-34v130H0z"/>
    <path d="M0 271l600-75M0 214l160-10M300 300l300-57" stroke="#ae6050" stroke-width="1.5"/>
    <g fill="#0b1826" stroke="#96584e" stroke-width="2">
      <path d="M277 44l307-33-20 184-302 5zM384 200l-7 21-49 7v6l173-9v-6l-58-4 3-16z"/>
      <path stroke="#62d2d4" stroke-width="2" d="M292 118l32-2 4-10 3 20 3-38 4 55 4-41 3 24 4-19 2 6 37-2 4-10 4 16 3-40 3 68 4-47 3 21 2-14 36-2 3-5 4 11 3-36 3 64 4-78 3 66 4-38 2 20 4-6 19-1 4-15 3 26 3-36 4 36 5-13 22-1" fill="none"/>
      <ellipse cx="178" cy="254" rx="73" ry="12"/>
      <path d="M165 252l6-70-52-19 8-28 111 34-6 25-47-8 7 63z"/>
      <g transform="rotate(-16 175 133)">
        <rect x="143" y="33" rx="24" width="67" height="139" fill="#e39757" stroke="#ffcd82"/>
        <path d="M151 53h50m-54 8h59m-59 8h59m-59 8h59m-59 8h59m-59 8h59m-59 8h59" fill="none" stroke="#552d2a" stroke-width="5"/>
        <path d="M142 110h69v48h-69zM119 133l9 41 98-2 5-39-103-1z"/>
        <path d="M169 34v69M129 165h94" stroke="#ffcf8a" stroke-width="4"/>
      </g>
    </g>`,
  'factory-floor': `
    <path fill="#193748" d="M0 0h600v300H0z"/>
    <path fill="#973f28" d="m0 133 300-28 300 28v32L300 137 0 165z"/>
    <path d="M0 16l300 62 300-62M0 100l300-9 300 9M0 55l300 32 300-32M76 0v242M164 0v180M224 0v137m150 0V0m62 0v180m88 62V0" fill="none" stroke="#091725" stroke-width="9"/>
    <path fill="none" stroke="#ffd995" stroke-width="4" d="M0 42l600 26M0 68l600-26M0 108l600 3M0 111l600-3"/>
    <path fill="#243643" d="M0 219l300-63 300 63v81H0z"/>
    <path stroke="#659399" stroke-width="1.5" d="M0 300l300-144L172 300m257 0L300 156l300 144M0 251h600M0 214h600" fill="none"/>
    <defs><g id="press" stroke="#e6a76d" fill="#122331" stroke-width="2">
      <path d="M-50-38h92l15 11v63H-50z"/>
      <path d="M-50-38h81v61h-81zm81 6 26 11M31 23l26 13M-29-26H4v36h-33z"/>
      <path d="M-25-22H0V6h-25z" fill="#407785" stroke="none"/>
      <path d="M7-25h20v32H7zM36-21l13 7V3l-13-7z" fill="#fb833c"/>
    </g></defs>
    <use href="#press" transform="translate(195 145) scale(.55)"/>
    <use href="#press" transform="translate(115 164) scale(.83)"/>
    <use href="#press" transform="translate(22 193) scale(1.05)"/>
    <g transform="translate(600) scale(-1 1)">
      <use href="#press" transform="translate(195 145) scale(.55)"/>
      <use href="#press" transform="translate(115 164) scale(.83)"/>
      <use href="#press" transform="translate(22 193) scale(1.05)"/>
    </g>`,
  placement: `
    <path fill="#172f59" d="M0 0h600v300H0z"/>
    <path d="M80 0v192M219 0v157M350 0v150M510 0v130M0 53l600-20" stroke="#101f38" stroke-width="11"/>
    <path fill="#10233e" d="M0 164h48v-37h60v44h29v-14h17v-25h24v21h38v-13h45v20h41v-9h36v-19h32v12h26v-47h48v55h29v-26h54V99h50v46h23v78H0z"/>
    <path stroke="#edb36a" stroke-width="4" d="M0 178h15m15-12h8m20-25h12m-4 18h4m14 5h12m68-14h8m-6 13h6m62-15h12m114 16h18m41-56h15m75 40h9m17-5h16m-12-21h12m25 50h6"/>
    <path d="M0 195l600-49v154H0z" fill="#312839"/>
    <path d="M0 204l600-40M0 231l600-46M0 262l600-54M0 299l600-62M205 300l395-34M-20 288l200-105M81 300l147-120M232 300l34-123m81 123-47-129m192 129L360 168m240 100L400 162" stroke="#98603f" fill="none"/>
    <path d="M262 241l29-21 48-4 8 19z" stroke="#ffad61" stroke-width="2" fill="none"/>
    <g stroke="#eca565" stroke-linejoin="round" fill="#192032" stroke-width="2">
      <path d="M565 200l-51-120-63-70-117 37-57 59 27 12 46-31 85-23 36 55 15 75-29 29 115-3z" fill="#dcd2ba"/>
      <circle cx="444" cy="40" r="26"/><path d="M526 220l-7-91-36 2 11 52h-34l-14 42zM465 54l37 40-43 24-22-35z"/>
      <path d="M282 104l28-44 30 19-30 43zM285 110l25 10 9 9v14h-36v-19zM284 140h33l17 17v31h-13v-26l-8-7h-25l-8 8v25h-13v-32z"/>
      <path fill="#ec792d" d="M280 166h40v35l-40-2z"/>
      <path fill="#ffc065" d="M280 166l16-5h21l3 5z"/>
      <circle cx="300" cy="131" r="8"/>
    </g>`,
  'drawing-table': `
    <path fill="#864a32" d="M0 0h600v300H0z"/>
    <g transform="rotate(-7 300 150)">
      <path fill="#133455" stroke="#f2dcc0" stroke-width="7" d="M18-50h563v390H18z"/>
      <g fill="none" stroke="#7ba4ba">
        <path d="M46-22h487v349H46zM74-22h425v326H74zM92 15h389v267H92zM79 8h417M82 294h416M126 15v269M417 15v269M366 15v269M224 15v269"/>
        <path stroke-dasharray="6 5" d="M244 28v240m18 0V28M92 96h391M92 221h391"/>
      </g>
      <g stroke="#abcada" stroke-width="1.5">
        <defs><g id="fixture">
          <path fill="#173247" d="M0 0h87v45H0zM8 4h34v34H8zM42 11h22v19H42z"/>
          <path fill="#346d86" d="M12 9h25v25H12zM70 3h12v37H70zM52 3h8v39h-8z"/>
        </g></defs>
        <use href="#fixture" x="275" y="37"/>
        <use href="#fixture" x="275" y="105"/>
        <use href="#fixture" x="275" y="159"/>
        <use href="#fixture" x="275" y="230"/>
        <use href="#fixture" x="129" y="37"/>
        <use href="#fixture" x="129" y="105"/>
        <use href="#fixture" x="129" y="159"/>
        <use href="#fixture" x="129" y="230"/>
        <path fill="#ea8944" stroke="#ffc98c" d="M289 170h43v23h-43zM338 163h17v35h-17z"/>
      </g>
      <path d="M294 216v17m38-17v16m-38-10h38m-100-93h41m-41 36h41m-17-36v36" stroke="#f5be80"/>
      <path d="M453 50l18-8-11 164-9 30-5-30z" fill="#efa453"/>
    </g>`,
  'lantern-town': `
    <defs>
      <linearGradient id="lantern" x2="0" y2="1">
        <stop stop-color="#142753"/><stop offset=".42" stop-color="#755584"/><stop offset=".55" stop-color="#e08973"/><stop offset=".7" stop-color="#252343"/>
      </linearGradient>
      <g id="teahouse">
        <path fill="#44283a" d="M-56 18h112v97H-56z"/>
        <path fill="#171931" d="M-39 0h77l25 23H-63zM-56 55h112l14 16H-68z"/>
        <path stroke="#cd784c" d="M-64 23H66M-68 71H68M-52 26v91M52 26v91M-32 72v38M-7 75v37M30 72v38"/>
        <path fill="#fa9e51" d="M-34 31h16v22h-16zm37 0h13v22H3zm19 0h14v22H22zm-49 46h15v23h-15zm27 0h24v15H0zm35-1h10v16H35z"/>
      </g>
    </defs>
    <path fill="url(#lantern)" d="M0 0h600v300H0z"/>
    <circle fill="#ffdfa0" cx="278" cy="58" r="16"/>
    <path fill="#583960" d="M0 87l85-4 85-19 67 29 44 3 57 13 89-47 25 11 47-15 69 27 32-15v90H0z"/>
    <path fill="#243254" d="M0 98l94 6 80-13 42 15 64 10 23 11 56-28 32-2 18-18 41 21 88-49 62 27v69H0z"/>
    <path fill="#141f3e" d="M0 101l86-13 71 28 81 7 42 18 53-6 60-26 107-8 100-13v88H0z"/>
    <path stroke="#ffbd6d" stroke-width="2" d="M231 137h6m34 13h7m-31-8h6m40 5h11m12-7h7m14-7h5m10-6h11m-41 27h6m-86-4h6m69 17h9m18-9h13m-99 14h7m37-9h8"/>
    <path fill="#24203b" d="M0 166l295 12 305-12v134H0z"/>
    <path d="M12 300l283-118L186 300m254 0L299 182l282 118m-475-44h379m-370-36h380M78 197h436" stroke="#91605e" fill="none"/>
    <path d="M107 1q170 153 390 26m-317 0q153 118 336 6" stroke="#1b1933" stroke-width="2" fill="none"/>
    <use href="#teahouse" transform="translate(243 141) scale(.6)"/>
    <use href="#teahouse" transform="translate(367 113) scale(.8)"/>
    <use href="#teahouse" transform="translate(166 104) scale(1.13)"/>
    <use href="#teahouse" transform="translate(486 84) scale(1.42)"/>
    <use href="#teahouse" transform="translate(38 55) scale(1.83)"/>
    <path d="M347 238V71l-33 13v10" stroke="#140e27" stroke-width="5" fill="none"/>
    <ellipse cx="314" cy="103" rx="8" ry="12" fill="#ffb65d"/>
    <path d="M274 301q9-61 45-73l44-22m-72 95q4-53 37-67l48-29" stroke-width="3" stroke="#c17c58" fill="none"/>`,
}
export function coverDrawing({ art, slug }: { art: string; slug: string }) {
  const drawing = prints[art]
  if (!drawing) return ''
  // A project can reuse an earlier cover. Isolate its SVG fragment references.
  const scoped = drawing.replace(/id="|href="#|url\(#/g, (prefix) => prefix + slug + '-')
  return `<svg class="underprint" aria-hidden="true" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">${scoped}</svg>`
}

// The tall gallery panels on desktop crop a full-height painting. Other
// windows are wide enough that their visible width describes the picture.
export function coverPhoto(p: { slug: string; art: string }, sizes: string) {
  const base = '/images/' + p.slug
  const source = '/images/' + p.art + '.webp'
  return `<img src="${source}" alt="" width="1774" height="887" loading="lazy" fetchpriority="low"
    srcset="${base}-486.webp 486w, ${base}-900.webp 900w, ${source} 1774w" sizes="${sizes}">`
}
