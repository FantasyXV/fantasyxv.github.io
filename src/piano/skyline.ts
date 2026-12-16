// One address on the skyline for each chromatic step from C3 to C6.
// Coordinates are in the painting’s 2172 by 724 coordinate system.
const windows = [
  [851, 428],
  [891, 415],
  [921, 458],
  [953, 467],
  [979, 493],
  [1012, 500],
  [1043, 509],
  [1074, 519],
  [1092, 530],
  [1144, 414],
  [1176, 433],
  [1200, 453],
  [1245, 471],
  [1270, 479],
  [1302, 517],
  [1324, 381],
  [1364, 390],
  [1401, 438],
  [1441, 437],
  [1479, 490],
  [1506, 304],
  [1541, 291],
  [1561, 480],
  [1605, 348],
  [1638, 451],
  [1694, 197],
  [1694, 164],
  [1694, 129],
  [1694, 72],
  [1784, 451],
  [1808, 369],
  [1842, 338],
  [1872, 384],
  [1924, 312],
  [1986, 430],
  [2024, 283],
  [2060, 302],
]
export function skyline(svg: SVGSVGElement) {
  svg.innerHTML = `<defs>
    <radialGradient id="halo"><stop stop-color="#fff9c9" stop-opacity=".92"/><stop offset=".24" stop-color="#ffa137" stop-opacity=".65"/><stop offset="1" stop-color="#f5620d" stop-opacity="0"/></radialGradient>
   </defs>${windows
     .map(
       ([x, y], i) => `<g data-address="${i + 48}" transform="translate(${x} ${y})">
     <circle r="88" fill="url(#halo)"/>
     <path d="M-11 0h22m-22 12h20m-19 12h21m-22 12h20m-20 12h19" stroke="#fff6a8" stroke-dasharray="5 3" stroke-width="5"/>
    </g>`,
     )
     .join('')}`
  return [...svg.querySelectorAll('g')]
}
