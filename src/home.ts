import { branches } from './branch'
import { phrases } from '../content/mandarin'
import { studioWindow } from './window'
import { tramPass, crossing } from './pass'
import { piano } from './piano/markup'
import { openingLine } from './piano/engraving'
import { gallery } from './work'
import { photo, medal } from './extras'
import { puzzle } from './go/markup'
import { education, profile, type Lang } from '../content/profile'
import { work } from '../content/projects'
import { catalog } from '../content/catalog'
import { sketchbook } from './sketchbook/markup'
import { awards } from '../content/recognition'
import { esc, icon, outside, pdf, switchLang, url } from './html'
function collectionStage(l: Lang) {
  const t = switchLang(l)
  const pieces = [
    ['overview', t('All', '全部'), t('Run models', '啟動模型'), '', 'grid'],
    ['voice', t('Speech', '語音'), t('Compare audio', '聽兩種讀法'), work[0].slug, 'mic'],
    [
      'factory',
      t('Factory', '工廠'),
      t('Run the line', '啟動產線'),
      work[1].slug,
      'belt',
      ['compare-line', t('Compare lines', '比較產線')],
    ],
    [
      'robot',
      t('Robotics', '機器人'),
      t('Pick & place', '抓取並放置'),
      work[2].slug,
      'joint',
      ['demo', t('Test a pose', '試放積木')],
    ],
    [
      'town',
      t('AI Town', '小鎮'),
      t('Meet neighbors', '鄰居見面'),
      work[4].slug,
      'houses',
      ['demo', t('Read journals', '查看日記')],
    ],
  ] as const
  return `<dialog id="studio" class="workshop" aria-label="${t('Interactive collection of my projects', '互動作品集')}">
   <button class="dismiss" aria-label="${t('Close', '關閉')}">${icon('close')}</button>
   <figure class="desk workbench" aria-label="${t('3D models', '3D 模型')}">
    <div class="bench-stories">
     <div data-story="overview"><span>${t('Interactive models', '互動模型')}</span>
       <h2>${t('On my desk', '我的工作桌')}</h2><p>${t('Pick a model to try it on its own, or pull all four apart with the slider.', '點選其中一個模型試玩，或滑動拉桿，把四個模型同時拆開。')}</p></div>
     ${pieces
       .slice(1)
       .map(([id, , , slug]) => {
         const p = work.find((w) => w.slug === slug)!
         const words =
           id !== 'voice'
             ? ''
             : `<div class="model-syllables">
       ${[...phrases[0].han].map((han, i) => `<button data-word="${i}" aria-label="${han} · ${phrases[0].pinyin.split(' ')[i]}"><strong lang="zh-Hant">${han}</strong><span lang="zh-Latn">${phrases[0].pinyin.split(' ')[i]}</span></button>`).join('')}
       <a href="${url(l, slug)}#demo" aria-label="${t('Speech replay with synthetic audio by Kokoro', '拼音辨識回放，Kokoro 合成語音')}" title="Kokoro">${icon('info')}</a></div>
       <p class="listen-for">${t('Listen for biao → piao in the last syllable.', '聽聽最後一個音從 biao 變成 piao。')}</p>`
         return `<div data-story="${id}" aria-hidden="true"><span>${p.area[l]}</span>
        <h2>${p.title[l]}</h2>${words || `<p data-prompt="${esc(catalog[p.slug].prompt[l])}">${p.short[l]}</p>`}</div>`
       })
       .join('')}
    </div>
    <div class="model-frame">
      <div class="viewport" data-gallery>
       <img src="/images/overview.webp" width="1440" height="1160" fetchpriority="low" loading="lazy" alt="${t('A studio microphone, a robot, an assembly line and a tiny town on a shared workbench.', '工作臺上放著麥克風、機械手臂、產線和迷你小鎮。')}">
       <canvas hidden aria-hidden="true"></canvas>
      </div>
    </div>
    <div class="focus-tools" hidden>
     <button class="exhibit-play desk-action">${icon('play')}<span></span></button>
     ${pieces.map(([id, , , slug, , demo]) => (demo ? `<a class="desk-action" data-still="${id}" href="${url(l, slug)}#${demo[0]}" hidden>${demo[1]}</a>` : '')).join('')}
     <a class="exhibit-link">${t('Open project', '看作品')} ${icon('arrow')}</a>
    </div>
    <div class="model-parts" hidden>
     <button data-apart>${icon('layers')}<span>${t('Take apart', '拆開模型')}</span></button>
     <input type="range" min="0" max="100" value="0" aria-label="${t('Part separation', '零件間距')}">
     <button class="exhibit-rotate" aria-label="${t('Rotate model', '旋轉模型')}" title="${t('Rotate model', '旋轉模型')}">${icon('orbit')}</button>
    </div>
    <div class="sr" role="status" data-gallery-status></div>
    <figcaption class="selector" hidden>
     ${pieces.map(([key, title, action, slug, sign]) => `<button data-piece="${key}" data-action="${action}" data-href="${slug ? url(l, slug) : ''}" aria-pressed="${key === 'overview'}">${icon(sign)}${title}</button>`).join('')}
    </figcaption>
   </figure>
 </dialog>`
}
export function home(l: Lang) {
  const t = switchLang(l)
  const cues = [
    [t('Mandarin tutor', '中文發音家教'), 'voice'],
    [t('factory', '模擬工廠'), 'factory'],
    [t('robots', '機器人'), 'robot'],
  ]
  const introduction = cues.reduce(
    (copy, [phrase, key], i) =>
      copy.replace(phrase, `<a data-cue="${key}" href="${url(l, work[i].slug)}">${phrase}</a>`),
    esc(profile.intro[l]),
  )
  return `<div class="hero"><div class="wrap">
   <div class="intro">
     <div class="identity"><span lang="${t('zh-Hant', 'en')}">${profile.name[l === 'en' ? 'zh' : 'en']}</span><span class="mono">${profile.city[l]}</span></div>
     <h1>${profile.name[l]}</h1>
     <p class="lead">${introduction.replaceAll('. ', '. <br>')}</p>
     <a class="honor" data-photo="medal" href="/images/geneva-gold.jpg" aria-haspopup="dialog">
       <span class="medal-crop"><img alt="" width="174" height="174" src="/images/medal-preview.jpg"></span>
       <span><strong>${t('Geneva Gold Medal · 2026', '日內瓦發明展金牌 · 2026')} ${icon('expand')}</strong>
       <span>${t('Chinese Pronunciation Master · Team lead', '中文語音大師 · 專題組長')}</span></span>
     </a>
     <div class="affiliation">
       <div>${icon('cap')}<span><span>${profile.degree[l]}</span><span>${profile.university[l]} (${profile.universityShort[l]})</span></span></div>
       <a href="mailto:${profile.academic}">${icon('mail')}${profile.academic}</a>
     </div>
     <div class="hero-links">
       <a class="btn primary" href="#projects">${t('View projects', '瀏覽作品')} ${icon('down')}</a>
       <a class="btn" href="${pdf(l)}" download aria-label="${t('Download CV', '下載履歷')}">${icon('download')} <span>${t('<span class="verb">Download </span>CV', '<span class="verb">下載</span>履歷')}</span></a>
       ${outside(profile.github, 'GitHub')}
     </div>
   </div></div>
   ${studioWindow(l)}
   ${tramPass(l)}
 </div>${collectionStage(l)}${piano(l)}
 ${gallery(l)}
 ${crossing(l)}
 ${branches(l)}
 ${sketchbook(l)}
 <section class="recognition" id="recognition">
   <div class="lake" aria-hidden="true"><img width="2172" height="724" loading="lazy" src="/images/lake-geneva.webp" alt=""></div>
   <div class="honors-head wrap"><span class="mono">${t('Geneva, Switzerland · March 2026', '瑞士日內瓦 · 2026 年 3 月')}</span>
    <h2>${t('Recognition', '獲獎與肯定')}</h2>
    <p>${t('I led our three-person team and presented ', '我帶領三人團隊開發')}<a href="${url(l, work[0].slug)}">${work[0].title[l]}</a>${t(' to the judges in Geneva.', '，並在日內瓦向評審介紹我們的研究。')}</p></div>
   <div class="honors-grid wrap"><div class="photos">
    ${medal(l)}
    <figure class="geneva">${photo('exhibit', 'expo', l)}
      <figcaption>${t('Innovation award', '傑出創新獎')}</figcaption></figure></div>
   <ol class="awards">${awards
     .map(
       (
         a,
         i,
       ) => `<li${a.photo ? ` data-keepsake="${a.photo}"` : ''}><span class="mono ${i > 0 && awards[i - 1].date === a.date ? 'same-year' : ''}">${a.date}</span>
    <div><h3>${a.href ? outside(a.href, a.title[l]) : a.title[l]}</h3><p>${a.note[l]}</p></div></li>`,
     )
     .join('')}</ol></div>
 </section>
 <section class="about paper" id="about"><div class="wrap">
   <div class="biography"><h2>${t('About me', '關於我')}</h2><p>${profile.bio[l]}
    <a class="listen-air" href="${url(l, work[0].slug)}?air=64#aspiration">${t('Hear biao and piao', '聽聽 biao 和 piao')}${icon('audio')}</a></p>
   <p>${profile.offHours[l]}</p>
   <a class="incipit" hidden href="#score" aria-haspopup="dialog">
    <span><em>${t('Taipei at Dusk', '暮色臺北')}</em><span>${t('Open score', '看樂譜')} ${icon('arrow')}</span></span>
    ${openingLine()}
   </a>
   <div class="text-links"><button class="play-piano" hidden aria-haspopup="dialog">${icon('music')}${t('Play piano', '彈鋼琴')}</button>
    <a href="${url(l, 'research')}">${t('Research', '我的研究')} ${icon('arrow')}</a>${outside(profile.github, 'GitHub')}</div>
   </div>
   ${puzzle(l)}
   <div class="training">
    ${education
      .map(
        (course, i) => `<div>
      <h3>${i === 0 ? profile.universityShort[l] : course.school[l]}</h3><span>${course.years[l]}</span>
      <p>${course.degree[l]}</p><p>${course.detail[l]}</p>
    </div>`,
      )
      .join('')}
    <div class="language-score"><span>${t('English', '英文能力')}</span><strong>${profile.english[l]}</strong></div>
   </div>
 </div></section>`
}
