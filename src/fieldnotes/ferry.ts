// A two-ink newspaper engraving. Wave lengths and the ferry windows repeat like handset type.
export function frontispiece() {
  const row = (n: number, fn: (i: number) => string) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  return `<svg viewBox="0 0 566 190" class="ferry-cut" fill="currentColor" aria-hidden="true">
   <defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M0 0V4" stroke="currentColor" stroke-width="2"/></pattern>
   <clipPath id="sun-limits"><circle cx="431" cy="75" r="64"/></clipPath></defs>
   <g fill="var(--copper)" clip-path="url(#sun-limits)">${row(27, (i) => `<rect x="365" y="${9 + i * 5}" width="135" height="${4.9 - i * 0.115}"/>`)}</g>
   <path fill="url(#hatch)" d="M0 125 0 111 38 82 52 83 95 43 146 87 172 64 199 71 235 99 255 96 300 111 355 96 389 119 465 105 498 78 533 87 566 57V125Z"/>
   <path d="M0 117 41 104 95 43 81 75 85 75 63 108 114 84 144 99 172 64 160 91 179 85 175 112 298 122 330 103 345 106 373 122 414 119 478 99 533 104 566 58V128H0Z"/>
   <path d="M28 35Q42 29 47 35Q52 24 66 26Q55 27 47 41Q41 33 28 35M61 21Q71 18 74 21Q79 14 87 15Q80 17 75 25Q68 20 61 21M118 12Q134 11 138 16Q149 9 159 14Q146 11 138 21Q133 14 118 12"/>
   <g fill="var(--sheet)">${row(9, (i) => `<rect x="${471 + i * 10}" y="115" width="5" height="6"/>`)}</g>
   <g stroke="var(--sheet)" stroke-width="6" paint-order="stroke">
    <path d="M92 105 317 104 399 92 375 138H130Z"/>
    <path d="M132 100V71H291L315 100ZM164 69 171 47H263L276 69Z"/>
   </g>
   <path d="M164 69 171 47H263L276 69Z M130 71H298L315 100H130Z M153 66H281V70H153Z M135 100H126V77H106V107H103V74H129V96Z M152 43H272V47H152Z M189 43V20H191V44Z M194 20 225 29 194 36Z"/>
   <path d="M176 54H263L268 63H173Z M89 110H352L391 101 387 109 334 115H97Z M129 125H383L381 128H126Z" fill="var(--sheet)"/>
   ${row(6, (i) => `<rect x="${185 + i * 13}" y="53" width="3" height="13"/>`)}
   <g fill="var(--sheet)">${row(10, (i) => `<rect x="${137 + i * 16}" y="78" width="12" height="13" rx="2"/>`)}${row(5, (i) => `<circle cx="${178 + i * 32}" cy="106" r="8"/>`)}</g>
   ${row(5, (i) => `<circle cx="${178 + i * 32}" cy="106" r="5"/>`)}
   <path stroke="currentColor" fill="none" stroke-width="2" d="M298 100V81H375V96M313 99V81M329 99V81M344 99V81M359 99V81"/>
   <g fill="var(--sheet)"><path d="M111 136H411V143H111Z"/></g>
   ${row(9, (y) =>
     row(11, (x) => {
       const w = ((x * 11 + y * 17) % 8) * 4 + 18
       return `<path d="M${x * 51 + ((y * 7 + x) % 14)} ${131 + 6 * y}q${w * 0.42} ${3 + ((x + y) % 3)} ${w} 0q-${w * 0.45} -1 -${w} 0" />`
     }),
   )}
   <path d="M392 92H416V94H392Z M0 130H255L129 144Z M405 129H566L506 132Z"/>
  </svg>`
}
