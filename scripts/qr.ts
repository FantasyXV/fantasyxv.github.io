import { execFileSync } from 'node:child_process'
// Generate a local SVG and verify the finished prints without a QR provider.
const python = process.env.PYTHON ?? 'python'
const encoder = 'scripts/card_code.py'
export function qr(address: string) {
  const grid = execFileSync(python, [encoder, address], { encoding: 'utf8' }).trim().split(/\r?\n/)
  const size = grid.length + 4
  const path = grid
    .map((line, y) => [...line].map((bit, x) => (bit === '1' ? `M${x} ${y}h1v1h-1z` : '')).join(''))
    .join('')
  return `<svg width="${size * 11.5}" viewBox="-2 -2 ${size} ${size}" shape-rendering="crispEdges">
    <path fill="var(--print)" d="${path}"/></svg>`
}

export function checkQR(address: string, input: Buffer) {
  return execFileSync(python, [encoder, address, 'check'], { input, encoding: 'utf8' }).trim()
}
