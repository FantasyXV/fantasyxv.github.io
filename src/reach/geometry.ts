// Distances in millimetres. +x points right, +y down the image. The rules
// use the nominal square footprint even in views showing rounded edges.
export const half = 14,
  zone = 28,
  width = 200,
  height = 132
export type Placement = { x: number; y: number; angle: number }
export const sample: Placement = { x: 18, y: -3, angle: 0 }
export function placementFrom(code: string): Placement | undefined {
  if (code === 'center' || code === 'corners')
    return { x: stopAt(0, code === 'center' ? 0 : 1), y: 0, angle: 0 }
  if (!/^-?\d{1,2},-?\d{1,2},-?\d{1,2}$/.test(code)) return
  const [x, y, angle] = code.split(',').map(Number)
  if (Math.abs(x) > 76 || Math.abs(y) > 38 || Math.abs(angle) > 45) return
  return { x, y, angle }
}
export function radius(angle: number) {
  const a = (angle * Math.PI) / 180
  return half * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)))
}
export function inspect({ x, y, angle }: Placement) {
  const centerMargin = zone - Math.max(Math.abs(x), Math.abs(y))
  const margin = centerMargin - radius(angle)
  return { centerMargin, margin, inside: [centerMargin >= 0, margin >= -1e-9] }
}
// Both trials start from the right. The carriage advances in 1 mm steps.
export function stopAt(angle: number, index: number) {
  for (let x = 74; x >= 0; x--) if (inspect({ x, y: 0, angle }).inside[index]) return x
  throw new Error('No valid stopping position')
}
export function move(x: number, y: number, angle: number): Placement {
  return {
    x: Math.min(76, Math.max(-76, Math.round(x))),
    y: Math.min(38, Math.max(-38, Math.round(y))),
    angle,
  }
}
