import { room, axle, cart, label, limits, review, type Drawing } from './geometry'

// ASCII DXF R12, using only closed polylines, lines and text. A physical
// label states the unit because some R12 readers treat all models as unitless.
export function exportDxf(plan: Drawing) {
  const rows: (string | number)[] = []
  const append = (...pairs: (string | number)[]) => rows.push(...pairs)
  const point = (x: number, y: number, code = 10) =>
    append(code, x * 10, code + 10, (room.h - y) * 10, code + 20, 0)
  function line(layer: string, x1: number, y1: number, x2: number, y2: number) {
    append(0, 'LINE', 8, layer)
    point(x1, y1)
    point(x2, y2, 11)
  }
  function box(layer: string, x: number, y: number, X: number, Y: number) {
    append(0, 'POLYLINE', 8, layer, 66, 1, 10, 0, 20, 0, 30, 0, 70, 1)
    for (const [a, b] of [
      [x, y],
      [X, y],
      [X, Y],
      [x, Y],
    ]) {
      append(0, 'VERTEX', 8, layer)
      point(a, b)
    }
    append(0, 'SEQEND', 8, layer)
  }
  function text(x: number, y: number, value: string, size = 170) {
    append(0, 'TEXT', 8, 'LABEL')
    point(x, y)
    append(40, size, 1, value)
  }
  append(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 9, '$INSUNITS', 70, 4, 9, '$EXTMIN')
  point(0, room.h + 60)
  append(9, '$EXTMAX')
  point(room.w, 0)
  append(0, 'ENDSEC')
  const layers = { '0': 7, ROOM: 7, AISLE: 4, MACHINES: 5, FRONTS: 2, LABEL: 7, REVIEW: 1, CART: 3 }
  append(
    0,
    'SECTION',
    2,
    'TABLES',
    0,
    'TABLE',
    2,
    'LTYPE',
    70,
    1,
    0,
    'LTYPE',
    2,
    'CONTINUOUS',
    70,
    0,
    3,
    'Solid line',
    72,
    65,
    73,
    0,
    40,
    0,
    0,
    'ENDTAB',
  )
  append(0, 'TABLE', 2, 'LAYER', 70, Object.keys(layers).length)
  for (const [name, colour] of Object.entries(layers))
    append(0, 'LAYER', 2, name, 70, 0, 62, colour, 6, 'CONTINUOUS')
  append(0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES')
  const { conflicts, narrow } = review(plan)
  box('ROOM', 0, 0, room.w, room.h)
  for (const side of [-1, 1]) {
    const aisleEdge = axle + (side * plan.aisle) / 2
    line(narrow ? 'REVIEW' : 'AISLE', aisleEdge, 0, aisleEdge, room.h)
    const envelope = axle + (side * cart.width) / 2
    line('CART', envelope, 0, envelope, room.h)
  }
  for (const m of plan.machines) {
    const { left, right, top, bottom } = limits(m)
    box(conflicts.has(m.id) ? 'REVIEW' : 'MACHINES', left, top, right, bottom)
    const fronts = [
      [left, bottom - 8, right, bottom - 8],
      [left + 8, top, left + 8, bottom],
      [left, top + 8, right, top + 8],
      [right - 8, top, right - 8, bottom],
    ]
    const [x1, y1, x2, y2] = fronts[m.angle / 90]
    line('FRONTS', x1, y1, x2, y2)
    text(m.x - 20, m.y + 8, label(m.id))
  }
  text(
    0,
    room.h + 39,
    `DEMO / mm    ${room.w * 10} x ${room.h * 10}    AISLE ${plan.aisle * 10}    CART ${cart.width * 10}    ${plan.machines.length} MACHINES${narrow || conflicts.size ? '    REVIEW' : ''}`,
    155,
  )
  append(0, 'ENDSEC', 0, 'EOF')
  return rows.join('\r\n') + '\r\n'
}
