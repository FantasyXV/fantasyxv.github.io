// A distant ink-wash landscape behind the model. One seamless drawing for both times of day.
export function landscape() {
  let seed = 91
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let stars = '',
    lights = '',
    ridge = '',
    roof = ''
  for (let i = 0; i < 254; i++) {
    const x = ~~(1600 * rand()),
      y = ~~(601 * rand())
    stars +=
      i % 24
        ? `<circle cx="${x}" cy="${y}" r="${rand() > 0.85 ? 1.27 : 0.72}"/>`
        : `<path d="M${x} ${y - 4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>`
  }
  const colors = ['#473d54', '#333449', '#222a40', '#131f33']
  for (let j = 0; j < 4; j++) {
    const h = 459 + 54 * j
    let d = 'M0 900',
      n = 0
    for (let x = 0; x <= 1600; x += 5) {
      n = 0.842 * n + (rand() - 0.5) * 11
      const y = Math.round(h + 21 * Math.sin(x * 0.024 + j) + 47 * Math.cos(x * 0.011 + j * 1.136) + n)
      d += 'L' + x + ' ' + y
      if (j > 0 && rand() < 0.3) {
        const y2 = y + ~~(rand() * 18)
        for (let k = 0; k < 4; k++)
          lights += `<rect x="${x + ~~(rand() * 17)}" y="${y2 + ~~(rand() * 4)}" width="${rand() < 0.3 ? 3 : 1.6}" height="1.35"/>`
      }
    }
    ridge += `<path fill="${colors[j]}" d="${d}V900Z"/>`
  }
  for (let x = 0; x < 1600;) {
    const w = ~~(rand() * 57 + 12),
      y = Math.floor(639 + rand() * 141)
    const index = rand() < 0.661
    roof += `<path fill="${index ? '#0b182b' : '#0e1b31'}" d="M${x} 900V${y}h${w * 0.42}v-7h${w * 0.44}v7h${w * 0.14}V900Z"/>`
    for (let i = x + 4; i < x + w - 3; i += 7)
      for (let j = y + 8; j < 751; j += 8)
        if (rand() > 0.814)
          roof += `<rect x="${i}" y="${j}" width="3" height="2" fill="${rand() < 0.4 ? '#eaa471' : '#86c4d1'}" opacity=".64"/>`
    x += w
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="none">
  <g fill="#ffe5ad" opacity=".59">${stars}</g>
  <g opacity=".77">${ridge}</g>
  <g fill="#ffc18b">${lights}</g>${roof}</svg>`
}
