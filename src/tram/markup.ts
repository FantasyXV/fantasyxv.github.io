import { profile, type Lang } from '../../content/profile.ts'
import { icon, esc, switchLang, url, root, outside } from '../html.ts'
import { description, schedule, title, type Stop } from './route.ts'
import { lines, pathFor, stillsFor, nextLine, routes, type Line } from './lines'
import { phrases, speechSource } from '../../content/mandarin'

function control(id: string, symbol: Parameters<typeof icon>[0], label: string, extra = '') {
  return `<button type="button" class="rail-tool" data-${id} title="${label}" aria-label="${label}" ${extra}>${icon(symbol)}</button>`
}

function station(l: Lang, line: Line, i: number, info: Stop) {
  const t = switchLang(l)
  const sample = line === 'taipei' && i === 0
  const label = esc(info.title)
  // Keep the indices encoded in the ticket. Present the directions spatially.
  const order = info.id === 'dpasa' ? [2, 0, 1] : info.choices.map((_, i) => i)
  const first = sample ? 0 : info.id === 'dpasa' ? 1 : -1
  const next = i < 4 ? t('Next stop', '下一站') : t('End of the line', '回到起點')
  const credit = sample
    ? `<p class="sample-credit">${t('Model replay · Synthetic speech by', '模型輸出回放 · 語音合成')} ${outside(speechSource, 'Kokoro')}</p>`
    : ''
  return `<section class="station" id="${info.id}" hidden data-name="${esc(info.name)}" data-title="${esc(info.question)}" data-alt="${esc(info.alt)}">
    <a class="rail-brow" href="${url(l, info.slug)}"><span>0${i + 1}</span>${label}${icon('external')}</a>
    <p class="route-intro">${info.prompt}</p>
    <div class="options${sample ? ' samples' : ''}" role="group" aria-label="${info.controls}">
    ${order
      .map((k) => {
        const { label, mark, text, duration, query } = info.choices[k]
        const phrase = phrases[k]
        const action = ['Buy', 'Learn', 'Eat', 'Read'][k]
        const name = sample ? t(phrase.name.zh + ' ' + action + ' · ', '') + phrase.gloss[l] : label
        const content = sample
          ? `<b lang="zh-Hant">${phrase.name.zh}</b>${icon('audio')}${t(`<span>${action}</span>`, '')}`
          : `<span>${esc(label)}</span>`
        return `<button class="choice" data-choice="${k}" data-mark="${esc(mark)}" data-reply="${esc(text)}" data-duration="${duration}" data-query="${esc(query)}" aria-label="${esc(name)}" aria-pressed="${first === k}">${content}</button>`
      })
      .join('')}
    </div>
    ${
      sample
        ? `<div class="radio-keys" role="group" aria-label="${t('Compare a syllable', '單獨比較一個音節')}">
       ${Array.from({ length: 5 }, (_, j) => `<button type="button" data-dial="${j}" hidden lang="zh-Latn"></button>`).join('')}
     </div>`
        : ''
    }
    <div class="outcome" role="status" aria-live="polite" aria-atomic="true"><strong>${info.initial[0]}</strong> ${info.initial[1]}</div>
    ${credit}
    <div class="departures">
      <button data-next class="rail-next">${next} ${icon('arrow')}</button>
      <a class="project-link" href="${url(l, info.slug)}#demo">${info.next} ${icon('external')}</a>
    </div>
  </section>`
}

function destinations(l: Lang, line: Line) {
  const t = switchLang(l)
  return `<nav class="line-picker" aria-label="${t('Choose a tram line', '選擇路線')}">${lines
    .map(
      (key) => `
  <a data-transfer="${key}" href="${root(l) + pathFor(key)}"${line === key ? ' aria-current="page"' : ''} title="${routes[key].name[l]}">
  <span class="line-roundel" aria-hidden="true">${routes[key].code}</span>${routes[key].short[l]}</a>`,
    )
    .join('')}</nav>`
}
function timetable(l: Lang, depots: Line[]) {
  const t = switchLang(l)
  return `<dialog class="timetable paper" aria-labelledby="time-name">
   <header>
     <h2 id="time-name">${t('Jump to a stop', '選一站看窗景')}</h2>
     <small>${t('15 projects', '15 件作品')}<span> · 2:06</span></small>
     ${control('fold', 'close', t('Close timetable', '收起時刻表'))}
   </header>
   <div class="time-lines">
   ${depots
     .map(
       (key, k) => `<section data-table="${key}">
     <h3 class="book"><span>${routes[key].name[l]}</span><img loading="lazy" src="${stillsFor(key)}guide.webp" alt="" width="416" height="338"></h3>
     <ol>${schedule(l, key)
       .map((r, i) => {
         const at = k * 5 + i,
           secs = Math.floor((at * 42) / 5)
         return `<li><button type="button" data-jump="${at}">
         <span>${routes[key].code}0${i + 1}</span><b>${esc(r.title)}</b>
         <small>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</small>
       </button></li>`
       })
       .join('')}</ol>
   </section>`,
     )
     .join('')}
   </div>
 </dialog>`
}
export function tram(l: Lang, line: Line = 'taipei') {
  const t = switchLang(l)
  const route = schedule(l, line)
  const depots = [line, nextLine(line), nextLine(nextLine(line))]
  const base = stillsFor(line)
  const next = nextLine(line)
  const other = l === 'en' ? 'zh' : 'en'
  const alt =
    line === 'taipei'
      ? t(
          'Kuan-Ting Lu’s five projects around a miniature Taipei skyline. A tram circles the model.',
          '微縮臺北天際線下，模型電車穿梭在呂冠廷的五件作品之間。',
        )
      : line === 'harbor'
        ? t(
            'A waterfront tram circles a lighthouse, workshops and a tiny cinema.',
            '電車沿港灣繞過燈塔、工坊和一間小戲院。',
          )
        : t(
            'A mountain tram winds around a telescope, a cableway and a hillside library.',
            '山城電車穿梭在天文臺、纜車和山腰的圖書館之間。',
          )
  return `<a class="skip" href="#main">${t('Skip to the ride', '跳至乘車區')}</a>
  <header class="rail-mast">
    <a class="back-home" href="${root(l)}"><img src="/favicon.svg" width="54" height="40" alt=""><span>${profile.name[l]}</span><span>${icon('left')}${t('Portfolio', '作品集')}</span></a>
    ${destinations(l, line)}
    <div class="rail-switches">
      <div data-tools hidden>
        ${control('light', 'moon', t('Night view', '切換夜景'))}
        ${control('chimes', 'mute', t('Tram sounds', '電車音效'), 'aria-pressed="false"')}
      </div>
      <a class="language" href="${root(other) + pathFor(line)}" lang="${t('zh-Hant', 'en')}" hreflang="${t('zh-Hant', 'en')}">${icon('globe')}${t('繁中', 'EN')}</a>
      <button class="ticket-stub" data-pass aria-haspopup="dialog" hidden>${icon('ticket')}<span>${t('My ticket', '我的車票')}</span> <b data-stamps>0/5</b></button>
    </div>
  </header>
  <main id="main" data-line="${line}">
    <div class="rail-view">
      <div class="model" role="group" data-model>
        <img data-still fetchpriority="high" alt="${alt}" src="${base + line}.webp" width="1480" height="1200">
        <canvas hidden aria-hidden="true"></canvas>
        <div class="model-tip" hidden></div>
        <button type="button" data-align hidden title="${t('Center the camera. Use A and D to look left and right.', '鏡頭回正。按 A 或 D 可轉動視角。')}" aria-keyshortcuts="a d">${icon('orbit')}<span>${t('Drag to look around', '拖曳觀看四周')}</span></button>
      </div>
      <div class="camera-tools" hidden>
        ${control('turn-back', 'undo', t('Turn left', '向左旋轉'))}
        <button class="angle-title" data-reset>${icon('orbit')} <span>${t('Drag to turn', '拖曳旋轉')}</span></button>
        ${control('turn-forward', 'redo', t('Turn right', '向右旋轉'))}
        ${control('wide', 'expand', t('View model full screen', '全螢幕看模型'))}
      </div>
      <div class="camera-zoom" hidden>
        ${control('closer', 'zoom', t('Zoom in', '放大'))}
        ${control('farther', 'shrink', t('Zoom out', '縮小'))}
        ${control('photo', 'camera', t('Save picture', '儲存圖片'))}
      </div>
      <p class="render-note" hidden>${t('Still views · You can try every stop.', '靜態畫面 · 每站都可以操作。')}</p>
      <div class="transfer-shade" hidden aria-hidden="true"><span>${icon('tram')}<b></b></span></div>
      <a class="change-trains" data-continue hidden data-transfer="${next}" href="${root(l) + pathFor(next)}#ride">
       <img width="74" height="60" alt=""><span><small>${t('Next ride', '下一段旅程')}</small><b>${title(l, next)}</b></span>${icon('arrow')}</a>
        <div class="radio-caption" hidden>
           <small>${t('Synthetic voice', '合成語音')}</small>
           <span lang="zh-Latn">wo yao mai <b>biao</b></span>
           <span lang="zh-Latn">wǒ yào mǎi <b>piào</b></span>
        </div>
      <section class="window-seat" id="ride" aria-label="${title(l, line)} · ${t('a 42 second ride', '42 秒車程')}" hidden>
        <div class="seat-title">
          <span><img alt="" width="32" height="27" src="/favicon.svg">${profile.name[l]}</span>
          <button type="button" data-timetable aria-haspopup="dialog" title="${t('Jump to a stop', '切換車站')}">
            <b data-film-title>${title(l, line)}</b> ${icon('chevron')}
          </button>
          <button data-music aria-label="${t('Sound · Piano and synthetic Mandarin', '音效 · 鋼琴配樂與合成語音')}" aria-pressed="false">${icon('mute')} <span>${t('Sound', '音效')}</span></button>
          ${control('alight', 'close', t('Exit ride', '結束導覽'))}
        </div>
        <div class="captions" aria-live="polite" aria-atomic="true">
          ${depots.flatMap((key) => schedule(l, key).map((r, i) => `<div data-ride="${key}" data-count="${r.choices.length}" data-station="${r.id}" data-name="${esc(r.name)}" hidden><h2><span>${routes[key].code}0${i + 1}</span>${esc(r.title)}</h2><p>${esc(r.caption)}</p></div>`)).join('')}
        </div>
        <button class="rail-next" data-visit>${t('Try this stop', '在這站下車')} ${icon('arrow')}</button>
        <div class="lap">
          ${control('previous', 'restart', t('Previous stop', '上一站'))}
          ${control('pause', 'pause', t('Pause ride', '暫停'))}
          ${control('next-stop', 'forward', t('Next stop', '下一站'))}
          <input aria-label="${t('Ride position', '播放位置')}" type="range" min="0" max="42" step=".05" value="0">
          <span class="timecode">0:00 / 0:42</span>
        </div>
        <p role="status" class="music-note"></p>
      </section>
    </div>
    <div class="ride-copy">
      <section class="loop-opening" id="loop">
        <div class="rail-brow"><i></i><span lang="${t('zh-Hant', 'en')}">${title(other, line)}</span><i></i></div>
        <h1>${t(title('en', line).replace(' ', ' <em>') + '</em>', title('zh', line))}</h1>
        <p class="route-intro">${description(l, line)}</p>
        <div class="departures" data-board hidden>
          <button class="boarding" data-next><span>${icon('tram')} ${t('Explore the stops', '逐站探索')}</span><span>${icon('arrow')}</span></button>
          <div class="film-links">
            <button data-play class="express">${icon('play')} ${t('Play this line', '播放本線')} <span>0:42</span></button>
            <button data-tour id="tour" class="express">${icon('play')} ${t('Play all 15', '全線 15 站')} <span>2:06</span></button>
          </div>
        </div>
        <p class="ticket-ready" hidden>${t('All five stamps collected.', '已集滿五站印章。')} <button data-receipt>${t('See your ticket', '查看車票')} ${icon('arrow')}</button></p>
        <noscript><p>${t('Use the route below to open a project. Enable JavaScript to ride the tram.', '選擇下方車站開啟作品。啟用 JavaScript 後，就能搭上電車。')}</p></noscript>
      </section>
      ${route.map((name, i) => station(l, line, i, name)).join('')}
    </div>
    <div class="sr" data-announce role="status"></div>
  </main>
  <nav class="loop-route" aria-label="${t('Tram route', '電車路線')}">
    <a class="route-overview" aria-current="step" data-stop="-1" href="${root(l) + pathFor(line)}">${icon('plan')}${t('Map', '全線')}</a>
    <div class="line-stops">
      ${route.map((r, i) => `<a href="${url(l, r.slug)}" data-stop="${i}"><i aria-hidden="true">0${i + 1}</i><span>${r.name}</span></a>`).join('')}
    </div>
    <a class="ride-return" href="${root(l)}#index">${t('All projects', '全部作品')} ${icon('external')}</a>
  </nav>
  ${timetable(l, depots)}
  <dialog class="ticket-window" aria-labelledby="pass-label">
    <div class="ticket-top"><h2 id="pass-label">${t('My ticket', '我的車票')}</h2>${control('close', 'close', t('Close', '關閉'))}</div>
    <canvas role="img" aria-label="${title(l, line)}"></canvas>
    <div class="pass-book" hidden>
      ${lines.map((key) => `<a data-transfer="${key}" href="${root(l) + pathFor(key)}"${key === line ? ' aria-current="page"' : ''}><span class="line-roundel" aria-hidden="true">${routes[key].code}</span>${routes[key].short[l]} <b>0/5</b></a>`).join('')}
    </div>
    <p class="pass-summary"></p>
    <div class="departures">
      <button class="boarding" data-save><span>${icon('download')} ${t('Save ticket', '儲存車票')}</span><span>PNG</span></button>
      <button data-share class="express">${icon('link')} ${t('Copy link', '複製連結')}</button>
    </div>
    <button class="passport-download" data-souvenir hidden>${icon('download')}${t('Save all 15 stamps', '儲存全線 15 枚印章')}</button>
    <p class="save-note" role="status"></p>
  </dialog>`
}
