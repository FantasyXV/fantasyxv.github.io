import { length, scenes } from '../content/film'
import type { Lang } from '../content/profile'
import { icon, root, switchLang } from './html'

export function playFilm(l: Lang) {
  const t = switchLang(l)
  return `<a href="/media/studio.mp4" class="run-reel">
     <span class="frames" aria-hidden="true"><i></i><i></i><i>${icon('play')}</i></span>
     ${t('Play film', '播放短片')}<span>0:${length}</span>
  </a>`
}

export function reel(l: Lang) {
  const t = switchLang(l)
  const title = t('Taipei in Four Tones', '臺北四聲')
  return `<dialog class="reel" id="tour" aria-label="${t('Kuan-Ting Lu’s short film', '呂冠廷的作品短片')}">
    <div class="reel-top">
      <span class="book">${title}</span>
      <span>${icon('music')} ${t('Original piano score', '原創鋼琴曲')}</span>
      <button type="button" class="dismiss" aria-label="${t('Close film', '關閉短片')}">${icon('close')}</button>
    </div>
    <div class="screen">
      <template>
        <video width="1280" height="720" playsinline controls preload="metadata" data-poster="/media/studio.jpg" src="/media/studio.mp4" aria-label="${title}">
          ${([l, l === 'zh' ? 'en' : 'zh'] as const).map((lang) => `<track kind="captions" srclang="${lang === 'en' ? 'en' : 'zh-Hant'}" label="${lang === 'en' ? 'English' : '繁體中文'}" src="/media/studio-${lang}.vtt">`).join('')}
        </video>
      </template>
      <p role="status" hidden>${t('The film couldn’t play. You can still try each project below.', '無法播放短片，仍可點選下方的作品試玩。')}</p>
    </div>
    <div class="filmstrip" role="group" aria-label="${t('Try a project from the film', '體驗片中作品')}">
     ${scenes
       .map(
         (
           s,
           i,
         ) => `<a data-at="${s.at}" href="${root(l) + s.link}" title="${s.heading[l]}" aria-label="${s.action[l]} · ${s.heading[l]}">
       <i aria-hidden="true" style="--exposure:${(100 * i) / (scenes.length - 1)}%"></i><span>${s.action[l]} ${icon('external')}</span>
     </a>`,
       )
       .join('')}
    </div>
  </dialog>`
}

export function captions(l: Lang) {
  const stamp = (seconds: number) => '00:00:' + seconds.toFixed(3).padStart(6, '0')
  const music = switchLang(l)('♪ Taipei in Four Tones · piano ♪', '♪ 鋼琴曲《臺北四聲》♪')
  return (
    'WEBVTT\n\n' +
    scenes
      .map(
        (s, i) => `${stamp(s.at)} --> ${stamp(scenes[i + 1]?.at ?? length)}
${i === 0 ? music + '\n' : ''}${s.caption[l]}\n`,
      )
      .join('\n')
  )
}
