// Three original 26 × 36 pixel sprites. Reuse the same heads in the journal
// tabs so that a visitor can follow a person across the quay.
const ink = '#271e36'
const fill = (colour: string, path: string) => `<path fill="${colour}" d="${path}"/>`
const common = 'M6 7h14v2h2v8h-2v2h-3v1H9v-1H6v-2H4V9h2Z'
const forelock = 'M5 8h16v6H19v-2h-3v-2h-2v2h-4v-1H9v2H7v3H5Z'
const breads =
  fill(ink, 'M14 29h2v-3h2v-2h5v2h2v3h1v4h-1v2H15v-1h-1Z') +
  fill('#ffd27a', 'M15 30h10v1H15Zm2 2h1v1h-1Zm3 0h1v1h-1Zm2 0h1v1h-1ZM17 29v-3h1v3h5v-3h1v3Zm1-4h5v1h-5Z') +
  fill('#bf6733', 'M15 31h10v1H15Zm1 2h8v1h-8Z')
const heads = [
  // Flour-dusted cap.
  fill(ink, 'M4 12H2V6h1V4h3V2h5V1h6v1h3v2h3v2h1v5h-2v2h-3v-2H7v2H4Z') +
    fill('#f2cec1', 'M4 6h3V4h4V3h6v1h3v2h2v5H5v-1H4Z') +
    fill('#fffae4', 'M4 6h2V5h2V4h4V2h4v2h3v2h2v2h-4v1h-4V8H9v1H5Zm2 4h14v1H6Z') +
    fill('#fff6ba', 'M12 2h4v1h-4ZM5 6h2v1H5Z'),
  // A ribbon tied above one ear.
  fill(ink, 'M5 11H3V8H2V5h4v2h3v3H7v2Zm2-4V3h4v2h2v3H9Z') +
    fill('#ec715c', 'M3 6h3v1h2v3H5V9H4Zm5-2h2v2h2v1H8Z') +
    fill('#ffd585', 'M6 7h2v2H6ZM4 6h1v1H4Z'),
  // A work cap with an upturned brim.
  fill(ink, 'M3 11V7h2V5h3V3h9v1h3v2h2v3h2v2H13v-1H5v1Z') +
    fill('#397065', 'M4 9V7h2V6h3V4h8v1h2v2h2v2H11Z') +
    fill('#70b696', 'M5 7h2V6h3V5h1v3H5Zm8 2h10v1H13Z') +
    fill('#ffc85c', 'M16 6h2v2h-2Z'),
]
const people = [
  ['#8b432b', '#c46739', '#ffcf9a', '#ec9454', '#ffe7bf', '#b84032', '#db6947'],
  ['#36304c', '#625b80', '#ffd4a7', '#f89573', '#ee6968', '#973858', '#fe9b75'],
  ['#ad512c', '#ea8650', '#f4b074', '#d56e49', '#4ead92', '#236476', '#ffd760'],
]
function portrait(id: number) {
  const [hair, shine, skin, rose] = people[id]
  return (
    fill(ink, 'M4 18V9h1V7h2V5h4V4h5v1h3v2h2v2h1v8h-1v3H5v-2Z') +
    fill(hair, 'M5 18v-7h16v8H5Z') +
    fill(ink, common) +
    fill(skin, 'M6 13h2v-3h11v1h1v6h-2v1h-2v1h-6v-1H8v-1H6Z') +
    fill(rose, 'M6 14h2v2H6Zm2 2h3v1H8Zm10 0h2v1h-2ZM12 18h3v1h-3Z') +
    fill(ink, 'M10 13h2v3h-2Zm7 0h2v3h-2ZM13 17h2v1h-2Z') +
    fill('#ffecd0', 'M11 13h1v1h-1Zm7 0h1v1h-1Z') +
    fill(hair, forelock) +
    fill(hair, 'M5 11V9h1V8h2V6h3V5h5v1h2v1h2v2h1v2Z') +
    fill(shine, 'M8 8h3V7h2V6h2v1h-1v1h-3v1H8Zm-3 3h2v2H5Zm12-3h1v1h-1Z') +
    heads[id]
  )
}
function body(id: number) {
  const [, , skin, , coat, fold, trim] = people[id]
  const shoe =
    fill(ink, 'M0 0h5v4h1v2H0Z') + fill('#a26145', 'M1 3h3v1h1v1H1Z') + fill('#fae4c7', 'M1 1h3v1H1Z')
  return (
    `<g transform="translate(8 30)"><g class="left-step">${shoe}</g></g><g transform="translate(14 30)"><g class="right-step">${shoe}</g></g>` +
    fill(ink, 'M8 19h10v2h2v2h1v5h-1v1h-1v3H7v-3H5v-1H4v-4h1v-2h2v-1h1Z') +
    fill(fold, 'M8 21h10v2h1v1h1v2h-3v3h1v2H8v-3h1v-3H6v-2h1v-1h1Z') +
    fill(coat, 'M10 20h6v1h1v3h-1v2h1v4h-7v-4h1v-3h-1Zm-3 3h2v2H6v-1h1Z') +
    fill(skin, 'M5 26h3v2H5Zm13 0h2v2h-2Z') +
    fill(
      trim,
      [
        'M10 20h2v2h4v-2h1v4h-7Zm1 5h5v3h-5Z',
        'M9 20h9v2h-4v3h-2v-3H9Zm2 7h1v1h-1Zm4-1h1v1h-1Z',
        'M9 20h2v2h2v2h2v2h3v4h-5v-4h-1v-2h-2v-2H9Z',
      ][id],
    )
  )
}
function style(frame: string, shapes: string) {
  return `<svg viewBox="${frame}" shape-rendering="crispEdges" aria-hidden="true">${shapes}</svg>`
}
export function spriteSheet() {
  return `<svg class="sr" aria-hidden="true" width="0" height="0"><defs>${heads.map((_, i) => `<g id="face-${i}">${portrait(i)}</g>`).join('')}</defs></svg>`
}
export function face(id: number) {
  return style('2 0 22 21', `<use href="#face-${id}"/>`)
}
export function walker(id: number) {
  return style(
    '0 0 26 37',
    body(id) + `<use class="pix-head" href="#face-${id}"/><g class="basket">${breads}</g>`,
  )
}
