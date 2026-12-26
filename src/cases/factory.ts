import { readFileSync } from 'node:fs'
import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { shiftChapters } from '../../content/projects/factory'
import { esc, icon, switchLang } from '../html'
import { timeline } from '../demos'

const time = (s: number) => '0:' + String(Math.round(s)).padStart(2, '0')

function record(l: Lang) {
  const t = switchLang(l)
  return `<figure class="recording">
   <video controls playsinline poster="/images/shift.jpg" loading="lazy" preload="none" width="1440" height="900" aria-label="${t('Digital Twin Factory shift recording', '數位分身工廠班次操作影片')}" src="/media/shift.mp4">
    <track kind="captions" src="/media/shift-en.vtt" srclang="en" label="English" ${t('default', '')}>
    <track kind="captions" src="/media/shift-zh.vtt" srclang="zh-Hant" label="繁體中文" ${t('', 'default')}>
   </video>
   <figcaption>
    ${t('Desktop recording · Simulated orders · Silent with captions', '數位分身工廠桌面版實機錄影 · 模擬工單 · 無聲，附雙語字幕')}
    <button class="half-time" aria-pressed="false" hidden>½× ${t('speed', '慢放')}</button>
    <span role="status" class="movie-error" hidden>${t('If playback is blocked, press play on the video or', '如無法播放，請按影片中的播放鍵，或')} <a href="/media/shift.mp4">${t('open the film directly', '直接開啟影片')} ${icon('external')}</a></span>
   </figcaption>
  </figure>
  <div class="chapters" role="group" aria-label="${t('Play a chapter', '跳至影片段落')}" hidden>
    ${shiftChapters.map((c) => `<button data-time="${c.start}"><span>${time(c.start)}</span>${c.label[l]}${icon('play')}</button>`).join('')}
  </div>`
}
// The silent recording has one plain-text caption per step. Use those same
// lines for readers without a video player, even when scripts cannot run.
function shiftNotes(l: Lang) {
  const t = switchLang(l)
  const file = '/media/shift-' + l + '.vtt'
  const captions = readFileSync('public' + file, 'utf8')
    .trim()
    .split(/\r?\n\r?\n/)
    .slice(1)
    .map((cue) => cue.split(/\r?\n/).slice(1).join(' '))
  return `<details class="shift-notes">
    <summary>${t('Read the shift in six steps', '班次紀錄 · 六個步驟')} ${icon('plus')}</summary>
    <ol>${shiftChapters.map(({ start }, i) => `<li><time datetime="PT${start}S">${time(start)}</time>${esc(captions[i])}</li>`).join('')}</ol>
    <div class="text-links">
      <a href="/media/shift.mp4" download>${icon('download')}${t('Video (MP4)', '影片（MP4）')}</a>
      <a href="${file}" download>${icon('download')}${t('English captions (VTT)', '繁中字幕（VTT）')}</a>
    </div>
  </details>`
}
function orders(l: Lang) {
  const t = switchLang(l)
  return `<div class="dispatch">
  ${[
    {
      before: 52,
      after: 66,
      cue: shiftChapters[1].start,
      title: t('Forecast to finish on time', '預估準時完工'),
      change: t('Early arrival', '提早到貨'),
    },
    {
      before: 68,
      after: 72,
      cue: shiftChapters[4].start,
      title: t('Orders shipped', '實際出貨'),
      change: t('Extra pickup', '加派貨車'),
    },
  ]
    .map(
      ({ before, after, title, change, cue }) => `<figure>
    <h3>${title}</h3>
    <div class="shipped">${after}<small> / 72</small></div>
    <svg viewBox="0 0 358 138" aria-hidden="true">
     ${Array.from({ length: 72 }, (_, i) => `<rect x="${(i % 12) * 30}" y="${Math.floor(i / 12) * 24}" width="25" height="18" rx="2" class="${i < before ? 'original' : i < after ? 'arrived' : 'late'}"/>`).join('')}
    </svg>
    <figcaption><span>${t('Before', '原先')} ${before}</span>
    <a href="#film" data-replay-at="${cue}" title="${t('Play this decision', '播放這段操作')}">
      <span class="sr">${t('Play this decision', '播放這段操作')} · </span>${icon('play')}${change} +${after - before}
    </a></figcaption>
  </figure>`,
    )
    .join('')}
 </div>`
}
export function factoryEssay(l: Lang, p: Project) {
  const t = switchLang(l)
  const [objective, queues, shift] = p.story
  return `<section class="cinema" aria-labelledby="shift-title">
   <header class="film-header"><h2 id="shift-title">${shift.heading[l]}</h2>
    <p>${objective.text[l]}</p>
   </header>
   <div class="player" id="film">${record(l)}</div>
   ${shiftNotes(l)}
 </section>
 <section class="spread handover">
  <div class="reading"><h2>${objective.heading[l]}</h2><p>${shift.text[l]}</p></div>
  ${orders(l)}
 </section>
 <section class="spread lab" id="timeline">
   <div class="reading"><h2>${queues.heading[l]}</h2><p>${queues.text[l]}</p>
    <div class="text-links"><a href="#demo">${t('Back to the line editor', '回到產線編輯器')} ${icon('up')}</a></div>
   </div>
   ${timeline(l)}
 </section>`
}
