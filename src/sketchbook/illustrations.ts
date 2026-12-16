// Small etched symbols and the lamp assembly are original line drawings.
const marks: Record<string, string> = {
  traffic:
    '<circle cx="27" cy="26" r="21"/><ellipse cx="27" cy="26" rx="10" ry="21"/><ellipse cx="27" cy="26" rx="21" ry="11"/><path d="M6 26h42M27 5v42"/><path fill="currentColor" d="M31 13l8 4-4 8-7-4z"/>',
  camera:
    '<path d="M4 17 24 7l25 10v21L28 48 4 37zM4 17l24 10 21-10M28 27v21M13 13l25 9v7"/><ellipse cx="16" cy="31" rx="7.4" ry="8.2" transform="rotate(-27 16 31)"/><ellipse cx="16" cy="31" rx="3.5" ry="4.8"/><path d="m34 34 10-5m-10 9 10-5"/><path d="m31 10 7-3 10 5-7 3" fill="currentColor"/>',
  draft:
    '<path d="M25 41 12 24l13-15 5 2-13 13 12 16M30 10l7 5M18 45h19l-3-4H21zM26 29l17-12 5 14zM30 26l1-9 7-4 5 5"/><circle cx="14" cy="23" r="3" fill="currentColor"/><path d="m33 34-2 4m10-4 2 5m-6-5v6"/>',
  routes:
    '<path d="M8 45 3 17l14-9 18 5 11-6 5 29-11 8-17-6zM17 8l6 30m12-25 5 31" opacity=".6"/><path d="m12 32 12-15 11 12 9-5"/><path fill="currentColor" d="M9 29h6v6H9zm12-15h6v6h-6zm11 12h6v6h-6zm9-5h6v6h-6z"/>',
}
export const emblem = (id: string) =>
  `<svg class="etch" viewBox="0 0 54 52" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${marks[id]}</svg>`

export const lamp = `<svg class="assembly" viewBox="0 0 336 352" aria-hidden="true" fill="none" stroke-width="1.55" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
  <defs>
  <pattern id="hatching" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(37)"><path d="M0 0v6" stroke="currentColor"/></pattern>
  </defs>
  <g class="projections" stroke-width="1" stroke-dasharray="6 5">
   <path d="M37 26v290M22 310h275M153 188v148M18 159h158M18 39h286M190 23v109M90 273h123M253 21v176M43 289h216"/>
   <path d="M153 271A137 137 0 0 0 37 159M37 159A202 202 0 0 1 191 39"/>
  </g>
  <g data-part-shape="0">
   <path d="M81 299q1-13 64-16c47-1 80 6 80 16v10q-2 14-72 14t-72-14z" fill="currentColor" fill-opacity=".1"/>
   <ellipse cx="153" cy="298" rx="72" ry="14"/>
   <path d="M82 301q4 12 71 13 65-1 72-13v8q-11 14-72 14t-71-14Z" fill="url(#hatching)"/>
   <ellipse cx="153" cy="292" rx="34" ry="7"/>
   <path d="M140 291v-17q12-6 26 0v17q-16 5-26 0Z"/>
   <ellipse cx="153" cy="275" rx="13" ry="4"/>
   <path d="M91 317v5q6 4 13 2v-4M202 320v5q6 1 12-2v-6M205 302h42l24-27h34"/>
   <circle cx="205" cy="302" r="3" fill="currentColor"/>
   <path d="M279 253h6v12h-6zM291 253v12"/>
  </g>
  <g data-part-shape="1">
    <path d="M143 272 40 174l6-7 103 99zm13-13L54 155l6-6 103 105Z" fill="currentColor" fill-opacity=".15"/>
    <path d="M149 260 50 162M56 149 180 37l6 6L61 155m-8 12L191 47l5 7L59 173"/>
    <path d="M84 204 53 168m35 32L57 165M114 243l-17 19H47"/>
    <path d="m126 240-35-54 7-6 36 53Z" fill="url(#hatching)"/>
    <path d="M90 185 61 157m37 22L59 149m35 33 22-13M129 238l20 29M71 183l53-84m-8 3-37 51 8 6 38-54z"/>
    <circle cx="153" cy="266" r="13"/><circle cx="153" cy="266" r="5"/>
    <circle cx="48" cy="160" r="15"/><circle cx="48" cy="160" r="8"/>
    <circle cx="190" cy="40" r="13"/><circle cx="190" cy="40" r="5"/>
    <path d="m194 51 23 17 5-7-19-17M68 163l25-1m-53-6 15 9M95 146h61l21 26h28"/>
    <circle cx="95" cy="146" r="3" fill="currentColor"/>
    <path d="M181 151h6v12h-6zM192 151h6v6h-6v6h6"/>
  </g>
  <g data-part-shape="2">
    <g transform="translate(238 96) rotate(-36)">
     <path d="M-21-15v-22q21-13 42 0v22m-37-2v-16Q1-40 14-33v18M-6-43v-9H7v9"/>
     <path d="M-64 49C-61 22-38-5-24-14q24-9 48 0C42-3 60 25 64 49Z" fill="currentColor" fill-opacity=".1"/>
     <path d="M-48 48q4-31 31-61M37 47q-3-35-20-61M-60 35h121M-63 42H63"/>
     <ellipse cx="0" cy="50" rx="65" ry="9"/>
     <path d="M-63 51q47 10 126 0-47 17-126 0Z" fill="url(#hatching)"/>
     <path d="M-13 59q13 18 26 0M-9 73l-6 19M1 75v24m10-27 7 21"/>
    </g>
    <path d="M246 87h40l22-27"/><circle cx="246" cy="87" r="3" fill="currentColor"/>
    <path d="M276 63h6v12h-6zM287 63h6v12h-6m0-6h6"/>
  </g>
</svg>`
