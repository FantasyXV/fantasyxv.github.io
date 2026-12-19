import type { Lang } from '../../content/profile'
import { switchLang, icon } from '../html'
import type { Run } from './run'

export function mailroom(l: Lang, r: Run) {
  const t = switchLang(l)
  const loc = (s: string) => (l === 'en' ? s : s === 'A' ? '甲' : '乙')
  const held = r.receipt === null
  const retry = r.event === 'already'
  const label = {
    destination: t('Recipient changed', '收件人有變'),
    text: t('Message changed', '內容有變'),
    missing: t('No confirmation', '還沒收到回覆'),
    sent: t('Delivered once', '已寄出一次'),
    already: t('Duplicate stopped', '已攔下重複寄送'),
    found: t('Receipt found', '找到寄送紀錄'),
  }[r.event]
  const reason = {
    destination: t(
      'The approval names A. Sending the same words to B needs another decision.',
      '原先只同意寄給甲。內容相同，換成乙也要重新核准。',
    ),
    text: t(
      'The meeting moved an hour earlier. The old approval covers 19:00 only.',
      '集合時間提早了一小時，原先核准的信只寫了晚上七點。',
    ),
    missing: t(
      'The connection broke after posting. Check what reached the other end before deciding to retry.',
      '送出後連線中斷。先查郵局收到什麼，再決定是否重試。',
    ),
    sent: t(
      'The letter matches the approval. I saved a receipt so a retry can find the original.',
      '收件人與內容都符合核准範圍。保存了回執，重試時就能查到這封信。',
    ),
    already: t(
      'I checked the saved receipt. The same letter reached the post office once, so I left it there.',
      '回執證實郵局已收到同一封信，不需要重寄。',
    ),
    found: t(
      'The post office kept the letter even though its reply got lost. The receipt is now back in the log.',
      '雖然回覆遺失，郵局確實已收信。現在回執已經補進紀錄了。',
    ),
  }[r.event]
  const stamp = r.confirmed ? t('1 letter', '一封') : held ? t('0 letters', '零封') : t('Unknown', '待查')
  const action = held
    ? t(`Approve note to ${r.note.to}`, `核准給${loc(r.note.to)}的信`)
    : !r.confirmed
      ? t('Check the receipt', '查寄送紀錄')
      : retry
        ? t('Try a lost reply', '試試回覆遺失')
        : t('Retry the send', '重試寄送')
  return {
    label,
    reason,
    stamp,
    action,
    summary: `<div class="post-row">
  <span>${t('Approval', '已核准')}</span>
  <b>${loc(r.approved.to)}</b> <span>${t('Meet at', '集合時間')} ${r.approved.time}:00</span>
 </div><div class="post-row">
  <span>${t('Request', '本次要求')}</span>
  <b ${r.event === 'destination' ? 'data-diff' : ''}>${loc(r.note.to)}</b>
  <span ${r.event === 'text' ? 'data-diff' : ''}>${t('Meet at', '集合時間')} ${r.note.time}:00</span>
 </div><div class="post-row">
  <span>${t('Receipt', '回執')}</span>
  ${icon(r.confirmed ? 'check' : held ? 'pause' : 'reset')}
  <span>${r.confirmed ? t(`P01 · To ${r.note.to}`, `P01 · 給${loc(r.note.to)}`) : held ? t('Not sent', '尚未寄送') : t('Pending', '待查證')}</span></div>`,
    letter: loc(r.note.to),
  }
}
