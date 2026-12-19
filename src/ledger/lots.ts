export type Lot = { shares: number; price: number }
export type Method = 'fifo' | 'low' | 'pick'
export const lots: Lot[] = [
  { shares: 4, price: 10 },
  { shares: 4, price: 6 },
  { shares: 4, price: 14 },
]
export const methods: Method[] = ['fifo', 'low', 'pick']
export const specific = [1, 0, 4]

// Discrete example ledger. Prices, fees and quantities are whole numbers,
// so both cash columns and both cost columns can be reconciled exactly.
export function closeSale(
  buys: Lot[],
  price: number,
  count: number,
  method: Method,
  selected: number[] = [],
  fee = 0,
) {
  const total = buys.reduce((n, b) => n + b.shares, 0)
  const cost = buys.reduce((n, b) => n + b.shares * b.price, 0)
  const order = buys.map((_, i) => i)
  if (method === 'low') order.sort((i, j) => buys[i].price - buys[j].price)
  if (count > total || count <= 0 || !Number.isInteger(count)) throw Error('Choose a valid number of shares.')
  const sold = buys.map(() => 0)
  const moves: number[] = []
  let need = count,
    matched = 0
  for (const i of order) {
    const amount = method === 'pick' ? selected[i] : Math.min(buys[i].shares, need)
    if (!Number.isInteger(amount) || amount < 0 || amount > buys[i].shares || amount > need)
      throw Error('Invalid lot selection.')
    matched += amount * buys[i].price
    sold[i] = amount
    need -= amount
    for (let j = 0; j < amount; j++) moves.push(i)
  }
  if (need) throw Error('Select enough shares for the sale.')
  const cash = count * price - fee
  return {
    cash,
    cost,
    matched,
    gain: cash - matched,
    remaining: total - count,
    basis: cost - matched,
    sold,
    moves,
  }
}
export const sales = methods.map((m) => closeSale(lots, 18, 5, m, specific))
