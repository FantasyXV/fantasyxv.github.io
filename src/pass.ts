import type { Lang } from '../content/profile'
import { root, icon, switchLang } from './html'

// A two-ink drawing of car 05 on a punched ticket. Keep the lettering as
// live, selectable text so both versions scale with their typefaces.
const carriage = `<g stroke="var(--ticket-ink)" fill="var(--ticket-paper)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.12">
 <path d="M16 80H66L95 65H66ZM24 78L71 63M49 77L84 62M20 75H76M28 72H80M39 69H86" fill="none"/>
 <path d="M27 71L23 52 46 51 84 55 84 63 56 75 28 75Z" fill="var(--ticket-ink)"/>
 <path d="M27 68L27 72H50L51 68M26 74H50M54 72L84 60" stroke="var(--ticket-paper)"/>
 <path d="M39 25L53 18 66 25 55 31 39 25ZM40 25H65M36 18L60 17M47 17L52 28M48 18L61 25" fill="none"/>
 <path d="M26 37Q27 30 39 30L69 26 82 27 86 31 52 38Z" fill="var(--ticket-print)"/>
 <path d="M24 38L53 37 85 31V59L53 70H24Z"/>
 <path d="M53 37L85 31V59L53 70Z" fill="var(--ticket-print)"/>
 <path d="M23 40Q23 36 30 35L49 34Q54 34 54 39L23 40Z" fill="var(--ticket-ink)"/>
 <path d="M25 42L51 41V55H25Z" fill="var(--ticket-ink)"/>
 <path d="M27 44L37 43V53H27ZM39 43H49V53H39Z"/>
 <path d="M28 51L33 45M31 52L36 46M41 49L45 45M44 51L48 47" stroke="var(--ticket-print)" stroke-width=".7"/>
 <path d="M24 58H52V68H24Z" fill="var(--ticket-print)"/>
 <path d="M54 56L84 47M54 60L84 51M54 66L84 56" fill="none" stroke="var(--ticket-paper)" stroke-width=".68"/>
 ${[0, 1, 2, 3, 4, 5]
   .map((j) => {
     const x = 55 + j * 5,
       y = 40 - j * 0.94,
       w = 4
     return `<path d="M${x} ${y}l${w} -.81v${11 - 0.285 * j}l-${w} 1Z" stroke-width=".83"/>`
   })
   .join('')}
 <path d="M56 53V66L61 64V51ZM78 47V59L82 58V46Z" fill="var(--ticket-ink)"/>
 <path d="M32 37H44M26 63H34M42 63H49" stroke="var(--ticket-paper)" stroke-width="1.4"/>
 <circle class="headlamp" fill="var(--ticket-paper)" cx="38" cy="63" r="3.6"/>
 <path d="M19 64L9 67M19 61L10 59M21 68L15 73M32 28L27 21M28 31L20 27" stroke="var(--ticket-print)" fill="none"/>
</g>`

const fare = `<svg viewBox="0 0 328 96" aria-hidden="true" focusable="false">
 <defs>
  <pattern id="banknote" width="18" height="9" patternUnits="userSpaceOnUse"><path fill="none" stroke="var(--ticket-hatch)" stroke-width=".48" opacity=".5" d="M-9 6Q-5 -2 0 6T9 6 18 6 27 6M-9 3Q-5 11 0 3T9 3 18 3 27 3"/></pattern>
  <path id="cut-stock" d="M4 0H255a7 7 0 0 0 14 0H324Q328 0 328 4V9${'a3 3 0 0 0 0 6v4'.repeat(8)}V92Q328 96 324 96H269a7 7 0 0 0 -14 0H4Q0 96 0 92V85${'a3 3 0 0 0 0 -6v-4'.repeat(8)}V4Q0 0 4 0Z"/>
 </defs>
 <use href="#cut-stock" fill="var(--ticket-paper)"/>
 <use href="#cut-stock" fill="url(#banknote)"/>
 <path d="M8 14L14 8H248L255 15V81L248 88H14L8 82ZM269 15L276 8H315L320 13V83L315 88H276L269 81Z" stroke="var(--ticket-print)" stroke-width="1.4" fill="none"/>
 <path d="M12 16L16 12H246L251 17V79L246 84H16L12 80Z" stroke="var(--ticket-print)" stroke-width=".65" fill="var(--ticket-paper)" opacity=".91"/>
 <path d="M262 10V86" stroke="var(--ticket-print)" stroke-width="1.48" stroke-dasharray="3.5 3"/>
 <path d="M95 19V77" stroke="var(--ticket-print)" stroke-width=".74"/>
 <g fill="var(--ticket-print)"><path d="M276 14H312V20H276ZM276 76H312V82H276Z"/>
 <circle cx="294" cy="48" r="19.5"/></g>
 <path d="M284 48H304M296 40L304 48 296 56" stroke="var(--ticket-paper)" stroke-width="2.55" fill="none"/>
 ${carriage}
</svg>`

export function tramPass(l: Lang) {
  const t = switchLang(l)
  return `<a href="${root(l)}tram/" class="tram-pass">
   ${fare}
   <span><small lang="${t('en', 'zh-Hant')}">${t('15 projects', '三線十五站')}</small><strong>${t('Ride the tram', '搭上電車')}</strong></span>
 </a>`
}

export function crossing(l: Lang) {
  const t = switchLang(l)
  const link = root(l) + 'tram/'
  return `<section class="crossing" id="crossing" aria-labelledby="loop-name">
   <div class="river-frame" aria-hidden="true"><div class="river">
     <img loading="lazy" fetchpriority="low" src="/images/rail/river.webp" width="2400" height="840" alt="">
     <img class="night-train" loading="lazy" fetchpriority="low" src="/images/rail/express.webp" width="1464" height="296" alt="">
     <img class="banks" loading="lazy" fetchpriority="low" src="/images/rail/banks.webp" width="1860" height="651" alt="">
   </div></div>
   <div class="wrap">
    <div class="rail-brow"><i></i><span>${t('3 lines · 15 stops', '三條路線 · 十五站')}</span><i></i></div>
    <h2 id="loop-name">${t('Taipei <em>by tram</em>', '搭電車看<em>臺北</em>')}</h2>
    <p>${t('I built a miniature railway for my projects. Hop off in the city, by the harbor or up in the hills.', '我把作品做成沿線的車站。從臺北市區一路坐到港邊和山城，每一站都能下車試玩。')}</p>
    <div class="departures">
     <a class="boarding" href="${link}"><span>${icon('tram')}${t('Taipei Loop', '臺北小環線')}</span><span>${icon('arrow')}</span></a>
     <a class="express" hidden href="${link}#tour">${icon('play')}${t('Ride all 15', '看完十五站')}<span>2:06</span></a>
    </div>
   </div>
 </section>`
}
