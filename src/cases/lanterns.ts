const lanterns = [
  [0, 0, 1, 0],
  [-199, -80, 0.32, 0.04],
  [175, -108, 0.43, -0.12],
  [228, -32, 0.22, 0.03],
  [116, 24, 0.18, 0.28],
  [-96, -148, 0.16, -0.07],
  [48, -166, 0.18, 0.15],
  [-262, 3, 0.2, 0.32],
  [-145, 21, 0.13, 0.29],
  [-74, 100, 0.1, 0.22],
  [254, -181, 0.26, 0.14],
  [116, -205, 0.105, 0.05],
  [-365, -149, 0.225, 0.39],
  [327, -66, 0.155, 0.1],
  [65, 53, 0.095, 0.03],
]
const lights = [
  [126, 375, 87],
  [285, 460, 95],
  [599, 514, 148],
  [706, 164, 112],
  [916, 514, 68],
  [976, 442, 70],
  [1030, 478, 48],
  [1100, 510, 46],
  [1117, 371, 72],
  [1188, 554, 45],
  [1281, 609, 28],
  [1467, 580, 80],
  [1640, 678, 103],
  [1628, 259, 94],
  [1724, 332, 75],
  [1740, 530, 86],
  [1836, 524, 81],
  [1957, 437, 126],
]
// Lanterns share one folded shade. The two larger faces catch different
// amounts of the light inside, with a pool of amber around the opening.
export function lanternScene() {
  const shade = `M-73 -81Q-42 -101 54 -94L77 -78L62 36Q54 56 29 93L-28 93Q-53 66 -65 39Z`
  return `<defs>
   <radialGradient id="street-light">
    <stop stop-color="#fff9b8"/><stop offset=".16" stop-color="#ffcb65" stop-opacity=".84"/>
    <stop offset=".54" stop-color="#ff7c1e" stop-opacity=".26"/><stop offset="1" stop-color="#f44430" stop-opacity="0"/>
   </radialGradient>
   <radialGradient id="paper-light" cx=".5" cy=".91" r="1.08">
    <stop stop-color="#fffed7"/><stop offset=".09" stop-color="#ffec8e"/>
    <stop offset=".36" stop-color="#ffb83b"/><stop offset=".64" stop-color="#ff6725"/>
    <stop offset=".94" stop-color="#da3125"/><stop offset="1" stop-color="#972736"/>
   </radialGradient>
   <linearGradient id="paper-seam" x1=".48" x2=".4" y1=".2" y2="1">
    <stop stop-color="#ffab40"/><stop offset=".55" stop-color="#ffcf52"/><stop offset="1" stop-color="#fffaaa"/>
   </linearGradient>
   <g id="shade">
     <ellipse cy="11" rx="149" ry="175" fill="url(#street-light)" opacity=".72"/>
     <path d="${shade}" fill="url(#paper-light)" stroke="#ffc04d" stroke-width="1.6"/>
     <path d="M-73 -81L-52 -73L-50 38 -28 93 -64 40ZM53 -94L77 -78 62 36 29 93 48 32Z" fill="#9e1f10" opacity=".46"/>
     <path d="M-73 -81Q16 -83 77 -78L54 -94Q-34 -102 -73 -81" fill="#b02e20"/>
     <path d="M-52 -77L-48 37 -28 93M50 -78 48 32 29 93M-73 -81Q-18 -65 77 -78"
       fill="none" stroke="url(#paper-seam)" stroke-width="1.65"/>
     <path d="M-65 38Q-12 53 62 36M-55 58Q-11 74 53 55M-71 -25Q-3 -11 71 -27M-71 -30Q-3 -16 71 -32" fill="none" stroke="#a0370b" stroke-width="1" opacity=".38"/>
     <path d="M-46 -74Q-48 -15 -42 0L-45 37M45 -69L43 6 46 29M-36 -76L-34 -13M-47 38L-16 92M48 32L19 92" fill="none" stroke="#ffea85" stroke-width=".9" opacity=".73"/>
     <ellipse cx="0" cy="92" rx="30" ry="7.2" fill="#ff9321" stroke="#fff795" stroke-width="1.8"/>
     <ellipse cx="0" cy="92" rx="21" ry="6.2" fill="#ffe654"/>
     <path d="M-5 91Q-12 87 1 71C-2 80 15 91 5 95L0 97Z" fill="#ffffef"/>
   </g>
   <g id="plum">
     <path d="M0 0Q-15-9 4-20L8-14 14-18Q22-4 0 0" fill="#ffb8b8"/>
     <path d="M0 0Q10-7 8-14L14-18Q20-4 0 0" fill="#ee708b"/>
   </g>
  </defs>
  <g class="windows">
   ${lights.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#street-light)" style="--lamp-order:${i}"/>`).join('')}
  </g>
  <g class="garden">
    ${[
      [185, 155, 1],
      [284, 115, 0.85],
      [424, 143, 1.2],
      [632, 36, 0.68],
      [507, 99, 0.72],
      [816, 94, 0.8],
      [931, 84, 1],
      [390, 100, 0.62],
      [110, 279, 0.8],
    ]
      .map(
        ([x, y, s], i) =>
          `<g transform="translate(${x} ${y}) scale(${s})"><g class="petal" style="--drop:${i}"><use href="#plum"/></g></g>`,
      )
      .join('')}
  </g>
  <g class="lantern-flight" data-run transform="translate(1250 355)">
    ${[...lanterns]
      .reverse()
      .map(
        ([x, y, size, delay], i) => `<g transform="translate(${x} ${y})">
      <g class="loft ${size === 1 ? 'near-lantern' : 'far-lantern'}" style="--release:${delay}s;--breeze:${i % 2 ? 1 : -1}">
       <g transform="scale(${size})">
         <use href="#shade"/>
         ${size === 1 ? `<text class="vow" lang="zh-Hant" text-anchor="middle"><tspan x="0" y="-13">約</tspan><tspan x="0" y="48">定</tspan></text>` : ''}
       </g>
      </g>
    </g>`,
      )
      .join('')}
  </g>`
}
