import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { journal, journals, opening, residents, type Borrower } from './memory'
import { face } from './sprites'

// The stamp and cancellation are drawn here so the letter can keep its real
// text and the connections can follow either branch of the web story.
const stamp = `<svg class="postage" aria-hidden="true" viewBox="0 0 174 82">
 <defs>
 <mask id="gummed-edge">
   <rect x="111" y="3" width="60" height="72" fill="white"/>
   <path d="M112 3H171V75H111V3" fill="none" stroke="black" stroke-width="4" stroke-linecap="round" stroke-dasharray=".4 5.6"/>
 </mask>
 </defs>
 <g mask="url(#gummed-edge)">
  <path d="M108 0H174V78H108Z" fill="var(--fold)"/>
  <path d="M116 8H166V70H116Z" fill="var(--postbox)"/>
  <path fill="var(--gum)" d="M139 16h4l1 4 4 1-3 3 1 4-5-2-4 2 1-4-3-3 4-1ZM122 30h4v4h-4ZM156 30h4v4h-4ZM120 62h42v2h-42Z"/>
  <path fill="var(--pastry)" stroke="var(--pastry-line)" stroke-width="1.7" d="M121 47Q119 33 139 32Q160 31 161 46Q161 57 143 58Q122 59 121 47Z"/>
  <path fill="none" d="M129 38q6 1 6 9M138 36q6 1 6 9M147 36q6 1 6 9" stroke="var(--gum)" stroke-width="3"/>
 </g>
 <g fill="none" stroke="var(--stamp-ink)" stroke-width="1.4" opacity=".84">
  <circle cx="85" cy="43" r="34"/><circle cx="85" cy="43" r="31"/>
  <g transform="rotate(-12 85 43)">
   <path d="M55 35H115M55 53H115M69 32l11-12 9 11 6-7 8 8M78 64h14M74 60h22"/>
   <path d="M3 33c20-8 30 6 45 0M2 40c20-8 30 6 45 0M2 47c20-8 30 6 45 0M4 54c20-8 30 6 45 0"/>
   <path d="M67 40h4l2 2v5l-2 2h-4ZM76 49l3-9 3 9M77 46h4M84 40l3 5 3-5m-3 5v4M95 42l3-2v9M108 40h-5l-1 2v7h6v-5h-6"/>
  </g>
 </g>
</svg>`

export function postcard(l: Lang, borrower: Borrower, shared = false) {
  const t = switchLang(l)
  const scene = { ...opening, borrower }
  const books = journals(l, scene)
  const other = residents[3 - borrower][l]
  const source = journal(l, scene, 0)
  const event = books[0][0]
  return `<div class="letter">
    <div class="sent"><span>${event.place}<small>${source.slot} · ${source.name}</small></span>${stamp}</div>
    <p>${source.words}</p>
  </div>
  <div class="receipt" aria-hidden="true">
   <svg viewBox="0 0 300 60" preserveAspectRatio="none">
     ${[50, 150, 250].map((x, i) => `<path class="${books[i].length ? 'addressee' : shared ? 'mistake' : 'unknown'}" d="M150 0V14C150 38 ${x} 18 ${x} 43V60"/>`).join('')}
   </svg>
  </div>
  <div class="readers">
    ${residents
      .map(
        (person, i) => `<div class="${books[i].length ? 'addressee' : shared ? 'mistake' : 'unknown'}">
     ${face(i)}
     <strong>${person[l]}</strong><span>${i === event.speaker ? t('Speaker', '說的人') : i === event.listener ? t('Listener', '聽的人') : shared ? t('Has a copy', '也有紀錄') : t('No entry', '沒有紀錄')}</span>
    </div>`,
      )
      .join('')}
  </div>
  <figcaption>${shared ? t(`${other} could read the request without hearing it.`, `${other}明明沒聽見，卻查得到這段對話。`) : t(`${other} walked past. Only ${source.name} and ${residents[borrower][l]} kept the words.`, `${other}只是路過，只有${source.name}和${residents[borrower][l]}有這筆紀錄。`)}</figcaption>`
}

export function connectMail(l: Lang) {
  const group = document.querySelector<HTMLElement>('.mail-switch')!
  const buttons = group.querySelectorAll('button')
  const figure = document.querySelector<HTMLElement>('.mail')!
  let friend = opening.borrower,
    shared = false
  const send = () => {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === Number(shared))))
    figure.innerHTML = postcard(l, friend, shared)
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (Number(shared) === i) return
        shared = !!i
        send()
      }),
  )
  group.hidden = false
  return (borrower: Borrower) => {
    if (friend === borrower) return
    friend = borrower
    send()
  }
}
