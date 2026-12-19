const bolt = `<g id="stud">
 <circle r="19" fill="#be682f"/><circle r="16" fill="#f6ad54"/><circle r="10" fill="#207781"/>
 <path d="M-7 1 -3-6 5-5 7-1 3 6-5 5Z" fill="#fae4ac"/><path d="M-4-2 4 2"/>
</g>`
const foot = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path fill="#132f43" d="M-14 0v13c0 7 28 7 28 0V0Z"/><ellipse rx="14" ry="5" fill="#d1c5a3"/><path stroke="#629095" d="M-11 9q11 5 22 0"/></g>`

// The selected parts lift off the drawing. The assembly picture
// deliberately leaves washer placement unresolved until the new note.
export const plate = `<svg class="assembly-plate" viewBox="0 0 520 550" fill="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 <defs>
  ${bolt}
  <pattern id="engrave" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(31)"><path stroke-width="1" stroke="#0f2636" d="M1 0v5"/></pattern>
 </defs>
 <g stroke="#76c4bf" opacity=".52" stroke-width="1">
  <path stroke-dasharray="6 6" d="M239 28V527M290 65H92V441M460 302H76M486 479H42M313 31V390M110 452H437M197 431H44M487 272H280"/>
  <circle cx="135" cy="286" r="49"/><circle cx="240" cy="428" r="36"/>
  <path d="M60 134V438M50 134H85M50 438H85m-32-7 7 7 7-7M53 141l7-7 7 7M93 110a312 312 0 0 1 245-8M177 401a65 65 0 0 1 63-49M336 48a132 132 0 0 1 113 76"/>
  <path d="M104 502h266m-253-13v25m243-25v25M373 331l71-74"/>
 </g>
 <g stroke="#0d2032" stroke-width="2.8">
  <g class="lamp-base">
   <ellipse cx="242" cy="490" rx="138" ry="29" fill="#082432" opacity=".55" stroke="none"/>
   <g class="lamp-feet">
    ${foot(179, 460)}${foot(302, 460)}${foot(171, 488)}${foot(309, 488)}
   </g>
   <g class="plinth">
    <path fill="#14394b" d="M112 461v16a128 26 0 0 0 256 0v-16Z"/>
    <path fill="#a53f2c" d="M112 462q7-21 33-29h190q26 8 33 29a128 27 0 0 1-256 0Z"/>
    <path fill="#ed6c3d" d="M115 456a128 27 0 0 0 249-1l4 7a128 26 0 0 1-256 0Z"/>
    <ellipse cx="240" cy="439" rx="102" ry="24" fill="#fb965a"/>
    <ellipse cx="240" cy="440" rx="62" ry="15" fill="#d36632"/>
    <ellipse cx="240" cy="438" rx="55" ry="11" fill="#ffcf80"/>
    <path fill="#267981" d="M213 403q27-22 54 0v34q-28 11-54 0Z"/>
    <path fill="url(#engrave)" stroke="none" d="M241 413h23v25l-23 5Z"/>
    <path stroke="#ffe5af" d="M134 458q16 13 71 18M216 476l9 1"/>
   </g>
  </g>
  <g class="lamp-arm">
    <path fill="#23505f" d="m249 419-112-146 19-14 111 151Z"/>
    <path fill="#a6d6c6" d="M229 421 118 290l12-11 112 133Z"/>
    <path fill="#528b8b" d="m225 409 18 1-102-127-18-4Z"/>
    <path fill="#ecb36c" d="M120 274 302 95l11 12-181 178Z"/>
    <path fill="#db673b" d="M135 297 322 122l-9-10-191 169Z"/>
    <path fill="#369e9a" d="M143 304 329 136l-9-15-191 172Z"/>
    <path stroke="#f3cb76" d="M143 297 318 136"/>
    <path fill="#35646b" d="m148 269 54 7 8 15-69 1Z"/>
    <path fill="#f19353" d="M128 290l-4-13 34-15 8 8-18 22ZM282 115l34-22 23 20-29 34Z"/>
    <g transform="translate(213 384) rotate(-10)">
      <path stroke-width="5" d="M0 6V-99"/><path stroke="#d9e3ca" d="M0 6V-99"/>
      ${Array.from({ length: 12 }, (_, k) => `<path fill="#9ed4ce" d="M-8 ${-20 - 5 * k}l16-4v5l-16 4z" stroke-width="1.6"/>`).join('')}
    </g>
    <use href="#stud" x="135" y="286"/><use href="#stud" x="239" y="410"/><use href="#stud" x="202" y="282" transform="translate(80.8 112.8) scale(.6)"/>
    <path stroke="#ffe09e" d="M167 228 259 140"/>
   </g>
   <g class="lamp-shade">
    <g transform="translate(314 117) rotate(-37)">
     <path d="M-44 6h51" stroke-width="15"/><path d="M-42 6h42" stroke="#ffd391" stroke-width="8"/>
     <path fill="#207780" d="M-18-39h36v13h-36zm8-13h20v13h-20z"/>
     <path fill="#d55636" d="M-39 35v-53q6-11 39-11t39 11v53Z"/>
     <ellipse cy="-18" rx="39" ry="11" fill="#ff9d54"/>
     <path fill="#113342" d="M-19-18q1-15 19-15t19 15q-19 9-38 0Z"/>
     <path fill="#f09c52" d="M-15-25q9-10 30 0l-3 6-24 0Z"/>
     <path stroke="#642f2e" stroke-width="4" d="M-22 1q19 5 44 0m-44 8q19 5 44 0"/>
     <path fill="#f6bd68" d="M-42 21q39 9 84 0v12q-40 12-84 0Z"/>
     <g class="bell">
      <path fill="#e85831" d="M-39 33q39 8 78 0L97 135H-97Z"/>
      <path fill="#9c392c" stroke="none" d="M10 38q16-1 28-3l58 100H41Z"/>
      <path fill="url(#engrave)" stroke="none" d="M30 38l8-3 58 100H74Z"/>
      <path fill="#ffbf76" stroke="none" d="m-31 37 15 1-20 78-31 7Z"/>
      <ellipse cy="134" rx="99" ry="26" fill="#ffbb59"/>
      <ellipse cy="134" rx="89" ry="19" fill="#ffebaf"/>
      <path fill="#fff8ce" d="M-28 121q4 42 28 42t28-42q-28-5-56 0Z"/>
      <path d="M-16 132q3 16 12 17" stroke="#f6bb5a"/>
      <path d="M-60 185v35m60-38v74m60-71v35" stroke="#ffce7d" stroke-width="3"/>
     </g>
     <g class="clips" fill="#ffdb85">
       <path d="M-39 15h11v28h-13l-8-7 10-5z"/>
       <path d="M39 15H28v28h13l8-7-10-5z"/>
     </g>
    </g>
    <use href="#stud" x="302" y="131"/>
   </g>
 </g>
 <g stroke="currentColor" stroke-width="2.2" class="leaders">
   <path d="M153 474 93 495H44"/><path d="M239 410H134l-62-62H45"/><path d="M363 110 410 63h69"/>
   <g fill="currentColor"><circle cx="153" cy="474" r="3"/><circle cx="239" cy="410" r="3"/><circle cx="363" cy="110" r="3"/></g>
 </g>
</svg>`
