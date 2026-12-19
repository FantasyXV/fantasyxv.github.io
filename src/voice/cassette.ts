// A small printed tape for the link. The player uses a separate, detailed
// transport, so the link never depends on the contents of a closed dialog.
export const tapeMark = `<svg class="pocket-tape" viewBox="0 0 104 65" fill="none" aria-hidden="true">
  <rect x="1" y="1" width="102" height="63" rx="6" fill="#253341" stroke="#8593a1" stroke-width="1.5"/>
  <rect x="7" y="6" width="90" height="39" rx="4" fill="#f4eacc"/>
  <path d="M7 23H97V34H7Z" fill="#da5725"/><path d="M7 35H97V39H7Z" fill="#e59741"/>
  <path d="M12 12H32M64 15H92" stroke="#12202d" stroke-width="2.3"/>
  <rect x="19" y="18" width="66" height="21" rx="10" fill="#111d29"/>
  <path d="M43 28H61" stroke="#6c7c8c" stroke-width="8"/>
  <g fill="#141621" stroke="#efead4" stroke-width="3"><circle cx="31" cy="28.5" r="6"/><circle cx="73" cy="28.5" r="6"/></g>
  <path d="M17 63L21 50H83L87 63Z" stroke="#718393" fill="#162231"/>
  <g stroke="#060908" stroke-width="5" stroke-linecap="round"><path d="M31 57h0m12 0h0m20 0h0m12 0h0"/></g>
</svg>`
const count = (n: number, fragment: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fragment(i)).join('')
const fastener = `<g id="phillips"><circle r="9" fill="#0a0f16" stroke="#91999a"/><circle r="6" fill="url(#nickel)" stroke="#010508"/><path d="M-4 0H4M0 -4V4" stroke="#141c24" stroke-width="2.4"/></g>`
const hub = `<g id="capstan">
  <circle r="39" fill="#151817" stroke="#515451" stroke-width="2"/>
  <circle r="34" fill="url(#ceramic)" stroke="#0c1014" stroke-width="3"/>
  <circle r="26" fill="#151c21" stroke="#9f9682" stroke-width="2"/>
  ${count(
    6,
    (i) => `<g transform="rotate(${i * 60})">
    <path d="M-5 -28L-4 -18Q0 -16 4 -18L5 -28Z" fill="#fff2d6"/>
    <path d="M-4 -18Q0 -16 4 -18" fill="none" stroke="#8d958b" stroke-width="2"/>
    <path d="M-1 -33H1" stroke="#79776b" stroke-width="2"/>
  </g>`,
  )}
</g>`

export const cassette = `<svg class="cassette" viewBox="0 0 600 380" aria-hidden="true">
<defs>
  <linearGradient id="bakelite" x1=".05" x2=".73" y2="1">
   <stop stop-color="#5f6467"/><stop offset=".11" stop-color="#293133"/><stop offset=".26" stop-color="#3c484c"/>
   <stop offset=".39" stop-color="#192226"/><stop offset=".71" stop-color="#0d151b"/><stop offset=".96" stop-color="#303539"/><stop offset="1" stop-color="#51585c"/>
  </linearGradient>
  <linearGradient id="nickel" x1=".8" x2=".25" y2="1">
    <stop stop-color="#7b827e"/><stop offset=".43" stop-color="#eee7d6"/><stop offset=".58" stop-color="#a2aaab"/><stop offset="1" stop-color="#535b5c"/>
  </linearGradient>
  <linearGradient id="ceramic" x2=".25" y2="1">
    <stop stop-color="#fffcf3"/><stop offset=".7" stop-color="#ece1ca"/><stop offset="1" stop-color="#baaa8f"/>
  </linearGradient>
  <linearGradient id="wind" x1=".25" y1="0" x2=".75" y2=".86">
    <stop stop-color="#abbdc2" stop-opacity=".4"/><stop offset=".59" stop-color="#404d55" stop-opacity="0"/><stop offset="1" stop-color="#ffefdb" stop-opacity=".26"/>
  </linearGradient>
  <linearGradient id="chrome-rim" x1=".1" y1=".2" x2=".75" y2="1">
    <stop stop-color="#fff9e7"/><stop offset=".15" stop-color="#7d888a"/><stop offset=".52" stop-color="#2a383a"/><stop offset="1" stop-color="#839095"/>
  </linearGradient>
  <radialGradient id="oxide">
   <stop stop-color="#261c1a"/><stop offset=".65" stop-color="#3e2a22"/><stop offset=".88" stop-color="#261919"/><stop offset=".98" stop-color="#412619"/><stop offset="1" stop-color="#211a1b"/>
  </radialGradient>
  <pattern id="grip" width="7" height="9" patternUnits="userSpaceOnUse">
     <path d="M1 0V9" stroke="#10151c" stroke-width="2"/><path d="M3 0V9" stroke="#c8d3cc" stroke-opacity=".18" stroke-width="1.5"/>
  </pattern>
  <clipPath id="window-tape"><rect x="239" y="134" width="122" height="64" rx="7"/></clipPath>
  <clipPath id="printed-label"><rect x="38" y="35" width="524" height="220" rx="15"/></clipPath>
  ${fastener}${hub}
</defs>
<rect x="6" y="12" width="588" height="363" rx="24" fill="#0a0f13" stroke="#50575a" stroke-width="2"/>
<rect x="5" y="6" width="590" height="360" rx="21" fill="url(#bakelite)" stroke="url(#chrome-rim)" stroke-width="3.5"/>
<rect x="12" y="14" width="576" height="336" rx="16" fill="none" stroke="#14191d" stroke-width="2.2"/>
<g fill="url(#grip)">
  <rect x="39" y="13" width="522" height="15" rx="6"/><rect x="12" y="58" width="16" height="193"/>
  <rect x="572" y="58" width="16" height="193"/>
  <rect x="38" y="264" width="524" height="40" rx="6"/>
  <path d="M26 304H126L115 349H29ZM574 304H474L485 349H571Z"/>
</g>
<path d="M14 91H5v27h9m0 87H5v26h9M586 91h9v27h-9m0 87h9v26h-9" fill="#0b0f14" stroke="#788380"/>
<rect x="34" y="30" width="532" height="230" rx="18" fill="#060e13" stroke="#727570"/>
<g clip-path="url(#printed-label)">
  <rect x="38" y="35" width="524" height="220" fill="url(#ceramic)"/>
  <rect x="38" y="124" width="524" height="37" fill="#942d17"/>
  <rect x="38" y="161" width="524" height="31" fill="#d85224"/>
  <rect x="38" y="192" width="524" height="22" fill="#fa9637"/>
  <path d="M110 81H535M110 105H535" stroke="#867968" stroke-width="1.35"/>
  <rect x="52" y="49" width="46" height="55" rx="4" fill="#1e2a35"/>
  <path d="M61 94 72 60H79L90 94H83L80 85H70L67 94ZM72 79H78L75 68Z" fill-rule="evenodd" fill="#fff9d9"/>
  <text class="tape-print" x="121" y="74" fill="#192738">Four tones of ma</text>
  <text lang="zh-Hant" class="tape-han" text-anchor="end" x="533" y="74" fill="#283133">國語四聲</text>
  <path d="M120 93H222m238 0h75" stroke="#953219" stroke-width="3"/>
  <path d="M54 239H117M171 239H548" stroke="#1b2734" stroke-width="2.5"/>
  <path d="M128 230L160 239 128 247Z" fill="#1b2734"/>
  ${count(12, (i) => `<path d="M${434 + i * 9} 230v8" stroke="#202c35" stroke-width="4"/>`)}
</g>
<rect x="119" y="113" width="362" height="107" rx="51" fill="#172026" stroke="url(#chrome-rim)" stroke-width="4"/>
<rect x="126" y="120" width="348" height="93" rx="45" fill="#061018" stroke="#313941" stroke-width="4"/>
<g clip-path="url(#window-tape)">
  <rect x="239" y="134" width="122" height="64" fill="#9a9681"/>
  <circle data-reel-in cx="172" cy="166" r="112" fill="url(#oxide)" stroke="#0b1012" stroke-width="2"/>
  <circle data-reel-out cx="428" cy="166" r="75" fill="url(#oxide)" stroke="#0b1012" stroke-width="2"/>
  <path fill="url(#wind)" d="M235 134H368V204H235Z"/>
  ${count(13, (i) => `<path d="M${246 + i * 9} 141v${i % 3 === 0 ? 14 : 6}M${246 + i * 9} 191v-4" stroke="#ebe5cc" stroke-width="1.7"/>`)}
</g>
<rect x="236" y="131" width="128" height="70" rx="10" fill="none" stroke="#333f41" stroke-width="4"/>
<g transform="translate(172 166)"><g data-hub><use href="#capstan"/></g></g>
<g transform="translate(428 166)"><g data-hub><use href="#capstan"/></g></g>
<g fill="#172023" stroke="#657174" stroke-width="2">
 <path d="M93 363L109 289Q111 280 119 279H481Q489 280 491 289L507 363Z"/>
 <path d="M98 364L114 291Q115 286 121 286H479Q485 286 486 291L502 364" fill="url(#bakelite)"/>
</g>
<path d="M112 337H488M123 315H477" stroke="#030809" stroke-width="1.8" opacity=".6"/>
<use href="#phillips" x="26" y="29"/><use href="#phillips" x="574" y="29"/>
<use href="#phillips" x="26" y="341"/><use href="#phillips" x="574" y="341"/>
<use href="#phillips" x="300" y="276"/>
<g fill="#010913" stroke="url(#chrome-rim)" stroke-width="3">
  <circle cx="156" cy="339" r="15"/><circle cx="444" cy="339" r="15"/>
  <rect x="204" y="316" width="25" height="27" rx="9"/><rect x="371" y="316" width="25" height="27" rx="9"/>
</g>
<path d="M250 331H350M250 337H350M250 343H350" stroke="#606962" stroke-width="2"/>
</svg>`
