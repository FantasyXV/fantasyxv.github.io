import type { StationOptions } from '../studies/boot'
import { demoLink } from '../browser/demo-link'
import { switchLang } from '../html'
import { lots, sales } from './lots'
import { readColumns, keyFor, entry, hinge, accountLink, balance, letter } from './paper'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const params = new URLSearchParams(location.search)
  const choices = [...root.querySelectorAll<HTMLButtonElement>('[data-lot]')]
  const rows = [...root.querySelectorAll('.bead-row')].map((row) => [
    ...row.querySelectorAll<HTMLButtonElement>('[data-bead]'),
  ])
  const receipt = root.querySelector<HTMLElement>('[data-entry]')!
  const totals = document.querySelector<HTMLElement>('[data-equation]')!
  const note = root.querySelector<HTMLElement>('[data-balance-hint]')!
  const checkbox = root.querySelector<HTMLInputElement>('[data-fee]')!
  const baseline = note.textContent
  let sold = readColumns(params, initial)
  let fee = params.get('fee') === '2' ? 2 : 0
  demoLink(l, () => accountLink(sold, fee), params.has('sold') && params.get('sold') !== sold.join(''))
  function refresh() {
    const index = keyFor(sold)
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    rows.forEach((row, i) =>
      row.forEach((bead, j) => {
        bead.setAttribute('aria-pressed', String(j >= 4 - sold[i]))
      }),
    )
    note.textContent = baseline
    checkbox.checked = fee === 2
    receipt.innerHTML = entry(l, sold, fee)
    totals.innerHTML = hinge(l, sold, fee)
    select(index === -1 ? 2 : index)
  }
  function preset(i: number) {
    sold = [...sales[i].sold]
    refresh()
  }
  choices.forEach((button, i) => (button.onclick = () => preset(i)))
  for (const [i, row] of rows.entries())
    row.forEach((button, j) => {
      button.onclick = () => {
        // Like a real rod, a bead pushes the neighbours in its way.
        const n = 4 - j - Number(j >= 4 - sold[i])
        if (!n && sold.every((v, k) => k === i || v === 0)) {
          note.textContent = t(
            'A sale needs at least one share. Move another bead to Sold first.',
            '至少要賣出一股。先撥動另一顆算珠到賣出側。',
          )
          return
        }
        sold[i] = n
        refresh()
      }
    })
  checkbox.onchange = () => {
    fee = checkbox.checked ? 2 : 0
    refresh()
  }
  root.querySelector<HTMLButtonElement>('[data-rewind-book]')!.onclick = () => {
    fee = 0
    preset(0)
  }
  root.querySelector<HTMLButtonElement>('[data-csv]')!.onclick = () => {
    const r = balance(sold, fee)
    const table = [
      t(
        'Lot,Unit cost,Bought,Sold,Held,Matched cost,Remaining cost',
        '批次,單價,買進股數,賣出股數,持股,轉出成本,剩餘成本',
      ),
      ...lots.map(({ shares, price }, i) =>
        [
          letter(i),
          price,
          shares,
          sold[i],
          shares - sold[i],
          sold[i] * price,
          (shares - sold[i]) * price,
        ].join(','),
      ),
      '',
      t(
        'Unit price,Quantity,Fee,Net cash,Realized gain,Unrealized gain,Combined gain',
        '每股售價,股數,手續費,現金入帳,已實現損益,未實現損益,合計損益',
      ),
      [18, r.n, fee, r.cash, r.gain, r.open, r.net].join(','),
      '',
    ]
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob(['\ufeff', table.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    )
    link.download = 'Sample-lot-ledger.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  refresh()
}
