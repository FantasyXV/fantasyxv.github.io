import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { lots, methods, sales, closeSale } from './lots'

export function balance(selected: number[], fee: number) {
  const n = selected.reduce((a, b) => a + b, 0)
  const r = closeSale(lots, 18, n, 'pick', selected, fee)
  const open = r.remaining * 18 - r.basis
  return { n, ...r, open, net: r.gain + open }
}
export function bookTerms(l: Lang) {
  const t = switchLang(l)
  return [t('Oldest first', '先進先出'), t('Lowest cost', '低成本優先'), t('4C + 1A', '4C＋1A')]
}
export const letter = (i: number) => 'ABC'[i]
export function keyFor(sold: number[]) {
  return sales.findIndex((s) => s.sold.every((v, i) => v === sold[i]))
}
export function readColumns(params: URLSearchParams, initial: number) {
  const counts = params.get('sold')
  if (counts && /^[0-4]{3}$/.test(counts) && counts !== '000') return Array.from(counts, Number)
  return [...sales[initial].sold]
}
export function accountLink(sold: number[], fee: number) {
  const index = keyFor(sold)
  return (
    '?method=' +
    (methods[index] ?? 'pick') +
    (index < 0 ? '&sold=' + sold.join('') : '') +
    (fee ? '&fee=2' : '')
  )
}
export function entry(l: Lang, sold: number[], fee: number) {
  const t = switchLang(l)
  const { n, cash, remaining, matched, basis, gain } = balance(sold, fee)
  const line = (key: string, value: string | number) => `<div><dt>${key}</dt><dd>${value}</dd></div>`
  return `<div class="receipt-mast">
   <b>${t('Sale', '賣出')}</b>
   <span>${n} × $18</span>
 </div>
 <dl>
 ${line(t('Proceeds', '賣出總額'), '$' + n * 18)}
 ${line(t('Fee', '手續費'), fee ? '−$' + fee : '$0')}
 ${line(t('Cash in', '現金入帳'), '$' + cash)}
 ${line(t('Matched cost', '轉出成本'), '−$' + matched)}
 </dl>
 <div class="ink-gain"><b>${t('Realized gain', '已實現損益')}</b><strong>+$${gain}</strong></div>
 <div class="receipt-foot">
  <span>${remaining + t(' left', ' 股留存')}</span>
  <span>${t('Remaining cost', '剩餘成本')} $${basis}</span>
 </div>`
}
export function hinge(l: Lang, sold: number[], fee: number) {
  const { n, matched, basis, gain, open, net } = balance(sold, fee)
  const t = switchLang(l)
  return `<div class="debit-row">
 <span>${t('Original cost', '買入總成本')}</span>
 <div><em>$${matched}</em><span> + </span>$${basis}<span> = </span><b>$120</b></div>
 </div>
 <div class="balance-strip" aria-hidden="true"><i style="width:${(100 * matched) / 120}%"></i></div>
 <p>${t('The sold shares carry $' + matched + ' of cost. The rest stay on the books.', '賣出的持股帶走 ' + matched + ' 元成本，其餘留在帳上。')}</p>
 <div class="debit-row">
  <span>${t('Combined gain', '合計損益')}</span>
  <div><em>$${gain}</em><span> + </span>$${open}<span> = </span><b>$${net}</b></div>
 </div>
 <div class="balance-strip" aria-hidden="true"><i style="width:${(100 * gain) / net}%"></i></div>
 <p>${t('The sale realizes $' + gain + '. The ' + (12 - n) + ' shares left are valued at $18 each.', '這筆交易實現 ' + gain + ' 元。剩下 ' + (12 - n) + ' 股仍以每股 18 元計價。')}</p>`
}
