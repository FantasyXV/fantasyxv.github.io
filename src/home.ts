import { piano, studioWindow } from './window'
import { routeMap, photo, medal } from './extras'
import { profile, education, type Lang } from '../content/profile'
import { work } from '../content/projects'
import { experiments } from '../content/experiments'
import { awards } from '../content/recognition'
import { icon, outside, pdf, switchLang, url } from './html'
export function credentials(l: Lang) {
  return education
    .map(
      (e) => `<div class="school"><span class="mono">${e.years[l]}</span><h3>${e.school[l]}</h3>
    <p>${e.degree[l]}</p><p>${e.detail[l]}</p></div>`,
    )
    .join('')
}
export function arm(l: Lang) {
  const t = switchLang(l)
  return `<figure class="machine" aria-label="${t('Interactive robot arm', '機械手臂互動模型')}">
    <div class="viewport" data-arm>
      <img src="/images/arm.webp" alt="${t('A white robotic arm reaching for an orange cube on a calibrated workbench.', '白色機械手臂在格線工作臺上，準備抓取橘色積木。')}" width="1440" height="1160" loading="lazy">
      <canvas hidden aria-hidden="true"></canvas>
    </div>
    <figcaption class="machine-controls" hidden>
      <button class="run" data-play>${icon('play')}<span>${t('Pick & place', '抓取並放置')}</span></button>
      <button class="orbit" data-rotate title="${t('Rotate view', '旋轉視角')}">${icon('orbit')}<span>${t('Rotate', '旋轉')}</span></button>
      <button class="reset" data-reset aria-label="${t('Reset robot and view', '重設手臂與視角')}" title="${t('Reset', '重設')}">${icon('reset')}</button>
    </figcaption>
    <div class="sr" role="status" data-phase></div>
  </figure>`
}
function puzzle(l: Lang) {
  const t = switchLang(l)
  // One liberty at D3 joins the two white stones to open space.
  const white = [11, 12],
    black = [6, 7, 10, 16, 17]
  const cells = Array.from({ length: 25 }, (_, i) => {
    const pos = 'ABCDE'[i % 5] + (5 - Math.floor(i / 5))
    const color = white.includes(i) ? 'white' : black.includes(i) ? 'black' : ''
    return color
      ? `<span class="stone ${color}" role="img" aria-label="${pos} ${color === 'white' ? t('White', '白棋') : t('Black', '黑棋')}"></span>`
      : `<button class="empty" data-move="${pos}" aria-label="${t('Play at', '落子')} ${pos}"></button>`
  }).join('')
  return `<div class="puzzle"><div class="goban" role="group" aria-label="${t('Go puzzle', '圍棋小題')}">${cells}</div>
  <div class="go-text"><h3>${t('Black to play', '黑先')}</h3><p data-go-status role="status">${t('Can you capture both white stones in one move?', '下一手，能提掉兩顆白子嗎？')}</p>
  <button data-go-reset>${icon('reset')} ${t('Reset', '重新開始')}</button></div></div>`
}
function collectionStage(l: Lang) {
  const t = switchLang(l)
  const pieces = [
    ['overview', t('All', '全部'), '', ''],
    ['voice', t('Speech', '語音'), t('Play tones', '播放四聲'), work[0].slug],
    ['factory', t('Factory', '工廠'), t('Run the line', '啟動產線'), work[1].slug],
    ['robot', t('Robotics', '機器人'), t('Pick & place', '抓取並放置'), work[2].slug],
    ['town', t('AI Town', '小鎮'), t('Meet neighbors', '鄰居見面'), work[4].slug],
  ]
  return `<dialog class="workshop" aria-label="${t('Interactive collection of my projects', '互動作品集')}">
   <button class="dismiss" aria-label="${t('Close', '關閉')}">${icon('close')}</button>
   <div class="workbench"><div class="bench-stories">
    <div data-story="overview"><span class="mono">${t('Interactive models', '互動模型')}</span>
    <h2>${t('On my desk', '我的工作桌')}</h2><p>${t('Choose a model to hear the four tones of Mandarin, start a production line or meet the neighbors in AI Town.', '選一個模型，聽國語四聲、啟動產線，或看看 AI 小鎮的鄰居如何相遇。')}</p></div>
    ${pieces
      .slice(1)
      .map(([id, , , slug]) => {
        const p = work.find((w) => w.slug === slug)!
        return `<div hidden data-story="${id}"><span class="mono">${p.area[l]}</span><h2>${p.title[l]}</h2><p>${p.short[l]}</p></div>`
      })
      .join('')}
   </div><figure class="machine desk" aria-label="${t('3D models', '3D 模型')}">
   <div class="viewport" data-gallery>
     <img src="/images/overview.webp" width="1440" height="1160" fetchpriority="high" alt="${t('A studio microphone, a robot, an assembly line and a tiny town on a shared workbench.', '工作臺上放著麥克風、機械手臂、產線和迷你小鎮。')}">
     <canvas hidden aria-hidden="true"></canvas>
   </div>
   <div class="focus-tools" hidden>
    <button class="exhibit-play">${icon('play')}<span></span></button>
    <button class="exhibit-rotate" aria-label="${t('Rotate view', '旋轉視角')}" title="${t('Rotate view', '旋轉視角')}">${icon('orbit')}</button>
    <a class="exhibit-link">${t('Open project', '看作品')} ${icon('arrow')}</a>
   </div>
   <figcaption class="selector" hidden>
    ${pieces.map(([key, title, action, slug]) => `<button data-piece="${key}" data-action="${action}" data-href="${slug ? url(l, slug) : ''}" aria-pressed="${key === 'overview'}">${title}</button>`).join('')}
   </figcaption>
   <div class="sr" role="status" data-gallery-status></div>
 </figure></div></dialog>`
}
export function home(l: Lang) {
  const t = switchLang(l)
  return `<div class="hero"><div class="wrap">
   <div class="intro">
     <div class="identity"><span lang="${t('zh-Hant', 'en')}">${profile.name[l === 'en' ? 'zh' : 'en']}</span><span class="mono">${profile.city[l]}</span></div>
     <h1>${profile.name[l]}</h1>
     <p class="lead">${profile.intro[l]}</p>
     <div class="affiliation">
       <div>${icon('cap')}<span><span>${profile.degree[l]}</span><span>${profile.university[l]} (${profile.universityShort[l]})</span></span></div>
       <a href="mailto:${profile.academic}">${icon('mail')}${profile.academic}</a>
     </div>
     <div class="hero-links"><a class="btn primary" href="#projects">${t('Explore projects', '瀏覽作品')} ${icon('down')}</a>
       <a class="btn" href="${pdf(l)}" download>${icon('download')} ${t('Download CV', '下載履歷')}</a></div>
     <a class="honor" data-photo href="/images/geneva-gold.jpg" aria-haspopup="dialog">
       <span class="medal-crop"><img alt="" width="1279" height="1706" src="/images/geneva-gold.jpg"></span>
       <span><strong>${t('Geneva Gold Medal · 2026', '日內瓦發明展金牌 · 2026')} ${icon('expand')}</strong>
       <span>${t('Chinese Pronunciation Master · Team lead', '中文語音大師 · 專題組長')}</span></span>
     </a>
   </div></div>
   ${studioWindow(l)}
 </div>${collectionStage(l)}${piano(l)}
 <section class="projects wrap" id="projects">
   <div class="section-head"><h2>${t('Selected projects', '精選作品')}</h2>
    <div class="view-toggle" hidden>
      ${(['grid', 'list'] as const).map((v, i) => `<button data-view="${v}" aria-pressed="${!i}" aria-label="${i ? t('List view', '列表檢視') : t('Grid view', '圖片檢視')}" title="${i ? t('List', '列表') : t('Grid', '圖片')}">${icon(v)}</button>`).join('')}
    </div>
   </div>
   <div class="collection">
   ${work
     .map(
       (p) => `<a class="project" href="${url(l, p.slug)}">
     <div class="cover" style="view-transition-name:art-${p.slug}"><img src="/images/${p.art}.webp" loading="lazy" alt="" width="1774" height="887"></div>
     <div class="project-meta"><span class="mono">${p.area[l]}</span><h3>${p.title[l]}</h3><p>${p.short[l]}</p></div>${icon('external')}</a>`,
     )
     .join('')}
   </div>
   <div class="more"><h3>${t('Other experiments', '其他實作')}</h3><div>
   ${experiments
     .map(
       (
         p,
       ) => `<details name="experiments"><summary>${p.title[l]}<span>${p.field[l]}</span>${icon('plus')}</summary>
    <div class="detail-body">${p.image ? photo(p.image, p.alt[l], 'hardware', l) : ''}<p>${p.text[l]}</p></div>${p.route ? routeMap(l) : ''}</details>`,
     )
     .join('')}</div></div>
 </section>
 <section class="recognition wrap" id="recognition">
   <div class="honors-head"><h2>${t('Recognition', '獲獎與肯定')}</h2>
    <p>${t('I led the three-student team behind', '我帶領三人團隊開發')} <a href="${url(l, work[0].slug)}">${work[0].title[l]}</a>${t(' and presented our work to the judges in Geneva.', '，並在日內瓦向評審介紹我們的研究。')}</p></div>
   <div class="honors-grid"><div class="photos">
    ${medal(l)}
    <figure class="geneva">${photo('geneva.jpg', t('Our Geneva exhibit with the Mandarin demo and our Outstanding Innovation award.', '日內瓦展位的中文發音示範與香港特別獎。'), 'expo', l)}
      <figcaption>${t('Innovation award', '傑出創新獎')}</figcaption></figure></div>
   <ol class="awards">${awards
     .map(
       (a) => `<li><span class="mono">${a.date}</span>
    <div><h3>${a.href ? outside(a.href, a.title[l]) : a.title[l]}</h3><p>${a.note[l]}</p></div></li>`,
     )
     .join('')}</ol></div>
 </section>
 <section class="about wrap split" id="about">
   <div><h2>${t('About me', '關於我')}</h2><p>${profile.bio[l]}</p><p class="qual">${profile.interests[l]}</p>
   <div class="text-links">${outside(profile.github, 'GitHub')} <a href="${url(l, 'research')}">${t('My research', '我的研究')} ${icon('arrow')}</a><button class="play-piano" hidden aria-haspopup="dialog">${icon('music')}${t('Play piano', '彈鋼琴')}</button></div></div>
   ${puzzle(l)}
 </section>`
}
