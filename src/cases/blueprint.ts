import { cart, metres } from '../plan/geometry'

// A perspective drawing of the editor's cart. This opening illustration
// only shows its width. Clearance tests run against the editable room.
export function blueprint() {
  const half = cart.width / 2,
    roof = cart.length / 2
  const body = `x="${-half}" y="${-roof}" width="${cart.width}" height="${cart.length}" rx="15"`
  return `<defs>
   <linearGradient id="casing" x2=".11" y2="1">
     <stop stop-color="#ffed91"/><stop offset=".11" stop-color="#ffc757"/>
     <stop offset=".7" stop-color="#ff971e"/><stop offset="1" stop-color="#ff7316"/>
   </linearGradient>
   <linearGradient id="bumper" x1="0" y1=".4" x2="1" y2=".45">
     <stop stop-color="#57250f"/><stop offset=".52" stop-color="#ac3d0b"/>
     <stop offset=".91" stop-color="#a32f0d"/><stop offset=".98" stop-color="#ff9938"/>
   </linearGradient>
   <linearGradient id="scanner-light" x1=".5" x2=".5" y2="1">
     <stop stop-color="#8cfff8" stop-opacity="0"/><stop offset="1" stop-color="#8cfff8" stop-opacity=".62"/>
   </linearGradient>
   <linearGradient id="chalk" x1=".1" y1="0" x2=".05" y2="1">
     <stop stop-color="#83ffff" stop-opacity=".13"/><stop offset=".67" stop-color="#48fcff" stop-opacity=".26"/><stop offset="1" stop-color="#47d6ff" stop-opacity="0"/>
   </linearGradient>
   <pattern id="stripes" width="27" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
     <rect width="27" height="15" fill="#1c2736"/><rect width="12" height="15" fill="#ffcd50"/>
   </pattern>
   <path id="track-rails" pathLength="1" d="M997 831L885 164M1120 817 987 152"/>
   <path id="track-centre" d="M1059 824 936 158"/>
 </defs>
 <g class="centre-line">
  <use href="#track-rails" stroke="#99fff4" stroke-width="3" fill="none"/>
  <use href="#track-centre" stroke="#ffbc6e" stroke-dasharray="12 15" stroke-width="4" fill="none"/>
 </g>
 <g class="cart-trip" data-run>
   <path d="M997 831 885 164 987 152 1120 817Z" fill="url(#chalk)"/>
   <use href="#track-rails" stroke="#6afffc" stroke-width="4" fill="none"/>
   <use href="#track-centre" stroke="#cefaff" stroke-dasharray="16 17" stroke-width="3.5" fill="none"/>
   <g class="cad-cart">
     <rect ${body} fill="#00182e" transform="translate(-8 12)" opacity=".52"/>
     <path d="M-80 48h28v26h-28zM50 48h28v26H50z" fill="#07182a"/>
     <rect ${body} fill="#091c2b"/>
     <rect ${body} fill="url(#bumper)" transform="translate(0 -8)"/>
     <rect x="-43" y="41" width="86" height="21" fill="url(#stripes)"/>
     <path d="M-73 53h21m102 0h21" stroke="#ff4523" stroke-width="8"/>
     <path d="M-71 51h18m105 0h18" stroke="#ffdd96" stroke-width="3"/>
     <g transform="translate(0 -26)">
       <path d="M-73 -57L-123 -173 117 -173 72 -57Z" fill="url(#scanner-light)"/>
       <rect ${body} fill="url(#casing)" stroke="#fff3bc" stroke-width="2.8"/>
       <rect x="-70" y="-52" width="140" height="106" rx="10" fill="#4e321b" stroke="#ffe797" stroke-width="2"/>
       <rect x="-67" y="-56" width="134" height="104" rx="8" fill="#183448" stroke="#ebfafc" stroke-width="1.8"/>
       <path d="M-58 -39H-40M40 -39H58M-56 35h112" stroke="#85bece" stroke-width="4"/>
       <g fill="#0b2438">
         ${[-1, 1].map((sign) => Array.from({ length: 9 }, (_, i) => `<rect x="${sign * 53 - 5}" y="${i * 6 - 27}" width="11" height="3"/>`).join('')).join('')}
       </g>
       <path d="M-29 13 0-18 29 13" fill="none" stroke="#fff4d0" stroke-width="10"/>
       <path d="M-36-40H36" fill="none" stroke="#70ffdd" stroke-width="6"/>
       <g fill="#f7ffff"><rect x="-80" y="-61" width="20" height="8" rx="2"/><rect x="60" y="-61" width="20" height="8" rx="2"/></g>
       <g fill="#773710" stroke="#ffe0a0" stroke-width="2"><circle cy="57" cx="-76" r="5"/><circle cy="57" cx="76" r="5"/></g>
     </g>
   </g>
   <g class="cad-callout" transform="translate(906 373) rotate(-6.25)">
     <path d="M0-34V44M108-34V44M-12 17H225" fill="none" stroke="currentColor" stroke-width="2.6"/>
     <path d="M0 17l16-7V24ZM108 17l-16-7V24Z" fill="currentColor"/>
     <rect x="158" y="-16" width="171" height="61" fill="#07192f" stroke="currentColor" stroke-width="2.5"/>
     <text x="243" y="29" text-anchor="middle" fill="currentColor">${metres(cart.width)}</text>
   </g>
 </g>`
}
