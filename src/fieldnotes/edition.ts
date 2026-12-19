import type { Lang } from '../../content/profile'
import { switchLang } from '../html'

// Fictional documents written for the demo. Preserve their original wording when marking an excerpt.
export function dispatch(l: Lang) {
  const t = switchLang(l)
  const claims = [t('19:00', '晚間七點'), t('Pier 2', '二號碼頭'), t('Bikes ride free', '單車免費')]
  const evidence = [
    [
      t('The last boat leaves at 19:00.', '末班船於晚間七點開航。'),
      t('Passengers board at Pier 2.', '旅客請至二號碼頭登船。'),
      t('Bicycles are welcome on board.', '旅客可攜帶自行車上船。'),
    ],
    [
      t('The 19:00 departure is unchanged.', '末班船開航時間維持晚間七點。'),
      t('Board at Pier 4 today. Pier 2 is closed for repairs.', '二號碼頭今日整修，請改至四號碼頭登船。'),
      t('Bicycles go on the lower deck.', '自行車請停放在下層甲板。'),
    ],
  ]
  const status = [t('Supported', '有依據'), t('Contradicted', '與原文矛盾'), t('Uncertain', '無法確認')]
  const reasons = [
    t('The operator gives a departure time for the final crossing.', '船公司清楚寫出末班船的開航時間。'),
    t(
      'Pier 2 matches the timetable. Check the later notice before filing.',
      '時刻表確實寫二號碼頭，定稿前還要查閱最新公告。',
    ),
    t(
      'A bicycle can come aboard. The price is missing. Ask for the fare table.',
      '公告允許攜帶自行車，沒寫費用。還需要查票價表。',
    ),
    t('The correction confirms the evening departure.', '更正公告再次確認晚間七點開航。'),
    t(
      'Today’s notice supersedes the timetable. Direct passengers to Pier 4.',
      '今日公告更正了原時刻表的登船地點。請引導旅客到四號碼頭。',
    ),
  ]
  return { claims, evidence, status, reasons }
}
export function finding(l: Lang, i: number, late: boolean) {
  const { status, reasons } = dispatch(l)
  const v = i === 2 ? 2 : i === 1 && late ? 1 : 0
  return { v, label: status[v], reason: reasons[(late && i < 2 ? 3 : 0) + i] }
}
export function quoted(l: Lang, i: number, late: boolean) {
  const { evidence } = dispatch(l)
  return evidence[Number(late)].map((s, j) => (j === i ? `<mark>${s}</mark>` : s)).join(l === 'en' ? ' ' : '')
}
export function rewrite(l: Lang, late: boolean) {
  const t = switchLang(l)
  const name = late ? '4' : '2'
  return t(
    `The last ferry leaves Pier ${name} at 19:00. Bikes are allowed. Check the fare before boarding.`,
    `末班船晚間七點從${late ? '四' : '二'}號碼頭開航。可攜帶自行車，費用請於登船前確認。`,
  )
}
