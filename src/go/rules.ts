// Positions read left to right from the top. Five-by-five has no skipped
// letters. An empty point touching the chain horizontally or vertically
// is a liberty.
export function coord(i: number) {
  return 'ABCDE'[i % 5] + (5 - Math.floor(i / 5))
}
function neighbors(i: number) {
  return [i - 5, i + 5, i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1].filter((j) => j >= 0 && j < 25)
}

// A single open point can belong to several strings. Keep the connections
// so the board can show why the move in the centre takes all four stones.
export function whiteLiberties(board: string) {
  const points = new Map<number, number[]>()
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== '.') continue
    const connected = neighbors(i).filter((j) => board[j] === 'W')
    if (connected.length) points.set(i, connected)
  }
  return points
}

export function group(board: string, origin: number) {
  const chain = new Set([origin])
  const liberties = new Set<number>()
  for (const i of chain) {
    for (const next of neighbors(i)) {
      if (board[next] === '.') liberties.add(next)
      else if (board[next] === board[i]) chain.add(next)
    }
  }
  return { chain, liberties }
}

// A play is legal if any adjacent enemy chains die first or the played
// chain has a liberty. Simple ko forbids repeating the preceding position.
export function play(board: string, index: number, color: 'B' | 'W', previous = '') {
  if (board[index] !== '.') return null
  const points = [...board]
  points[index] = color
  const taken: number[] = []
  for (const n of neighbors(index)) {
    if (points[n] === color || points[n] === '.') continue
    const { chain, liberties } = group(points.join(''), n)
    if (!liberties.size)
      for (const i of chain) {
        points[i] = '.'
        taken.push(i)
      }
  }
  const result = points.join('')
  if (result === previous || !group(result, index).liberties.size) return null
  return { board: result, taken }
}
