import { profile, type Lang } from '../../content/profile.ts'
import { work } from '../../content/projects/index.ts'
import { icon, esc, switchLang, url, root, outside } from '../html.ts'
import { description, itinerary, stops, title } from './route.ts'
import { tones } from '../../content/demos.ts'

function control(id: string, symbol: Parameters<typeof icon>[0], label: string, extra = '') {
  return `<button type="button" class="rail-tool" data-${id} title="${label}" aria-label="${label}" ${extra}>${icon(symbol)}</button>`
}

function station(l: Lang, i: number, info: ReturnType<typeof itinerary>[number]) {
  const t = switchLang(l)
  const p = work[i]
  const label = esc(p.title[l])
  const next = i < stops.length - 1 ? t('Next stop', '下一站') : t('End of the line', '回到起點')
  const credit =
    i === 0
      ? `<p class="sample-credit">${outside('https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg', 'Wolfdog')} · ${outside('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')} · ${t('MP3 excerpts, +1 dB', 'MP3 節錄，增益 1 dB')}</p>`
      : ''
  return `<section class="station" id="${stops[i]}" hidden>
    <a class="rail-brow" href="${url(l, p.slug)}"><span>0${i + 1}</span>${label}${icon('external')}</a>
    <p class="route-intro">${info.prompt}</p>
    <div class="options${i === 0 ? ' samples' : ''}" role="group" aria-label="${info.controls}">
    ${info.options.map((name, k) => `<button class="choice" data-choice="${k}" aria-pressed="false">${i === 0 ? '<b lang="zh-Hant">' + tones[k].han + '</b>' + icon('audio') : ''}<span>${name}</span></button>`).join('')}
    </div>
    <div class="outcome" role="status" aria-live="polite" aria-atomic="true"><strong>${info.initial[0]}</strong> ${info.initial[1]}</div>
    ${credit}
    <div class="departures">
      <button data-next class="rail-next">${next} ${icon('arrow')}</button>
      <a class="project-link" href="${url(l, p.slug)}#demo">${info.next} ${icon('external')}</a>
    </div>
  </section>`
}

export function tram(l: Lang) {
  const t = switchLang(l)
  const route = itinerary(l)
  const other = l === 'en' ? 'zh' : 'en'
  const alt = t(
    'Kuan-Ting Lu’s five projects around a miniature Taipei skyline. A tram circles the model.',
    '微縮臺北天際線下，模型電車穿梭在呂冠廷的五件作品之間。',
  )
  const stopCaption = [
    t(
      'I led a three-person team building a Mandarin tutor. We won gold at the Geneva Inventions exhibition.',
      '我帶領三人團隊開發中文發音家教，在日內瓦國際發明展獲得金牌。',
    ),
    t(
      'I built a simulator and editor to test what might change on a factory floor before moving a machine.',
      '我做了產線模擬器與編輯器，在移動機台前就能試算生產變化。',
    ),
    t(
      'At NTUST I study how vision-language models decide when a robot has finished its task.',
      '我在臺科大研究視覺語言模型如何判斷機器人已完成任務。',
    ),
    t(
      'I turn written requests into editable floor plans and check that the aisles still work.',
      '我把文字需求轉成可編輯的平面配置圖，並檢查通道是否能通行。',
    ),
    t(
      'I built separate memory archives so residents can recall their own conversations days later.',
      '我讓居民各自保存記憶，幾天後還能找回親身參與的對話。',
    ),
  ]
  return `<a class="skip" href="#main">${t('Skip to the ride', '跳至乘車區')}</a>
  <header class="rail-mast">
    <a class="back-home" href="${root(l)}"><img src="/favicon.svg" width="54" height="40" alt=""><span>${profile.name[l]}</span><span>${icon('left')}${t('Portfolio', '作品集')}</span></a>
    <div class="rail-switches">
      <div data-tools hidden>
        ${control('light', 'moon', t('Night view', '切換夜景'))}
        ${control('chimes', 'mute', t('Tram sounds', '電車音效'), 'aria-pressed="false"')}
      </div>
      <a class="language" href="${root(other)}tram/" lang="${t('zh-Hant', 'en')}" hreflang="${t('zh-Hant', 'en')}">${icon('globe')}${t('繁中', 'EN')}</a>
      <button class="ticket-stub" data-pass aria-haspopup="dialog" hidden>${icon('ticket')}<span>${t('My ticket', '我的車票')}</span> <b data-stamps>0/5</b></button>
    </div>
  </header>
  <main id="main">
    <div class="rail-view">
      <div class="model" role="group" data-model>
        <img data-still fetchpriority="high" alt="${alt}" src="/images/rail/taipei.webp" width="1480" height="1200">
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
      <section class="window-seat" id="ride" aria-label="${t('Taipei Loop · a 42 second ride', '臺北小環線 · 42 秒車程')}" hidden>
        <div class="seat-title">
          <span><img alt="" width="32" height="27" src="/favicon.svg">${profile.name[l]} <i></i> ${title(l)}</span>
          <button data-music aria-label="${t('Piano soundtrack', '鋼琴配樂')}" aria-pressed="false">${icon('mute')} <span>${t('Piano', '鋼琴')}</span></button>
          ${control('alight', 'close', t('Exit ride', '結束導覽'))}
        </div>
        <div class="captions" aria-live="polite" aria-atomic="true">
          ${route.map((r, i) => `<div hidden><h2><span>0${i + 1}</span>${esc(work[i].title[l])}</h2><p>${stopCaption[i]}</p></div>`).join('')}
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
        <div class="rail-brow"><i></i><span lang="${t('zh-Hant', 'en')}">${title(other)}</span><i></i></div>
        <h1>${t('Taipei <em>Loop</em>', title(l))}</h1>
        <p class="route-intro">${description(l)}</p>
        <div class="departures" data-board hidden>
          <button class="boarding" data-next><span>${icon('tram')} ${t('Board the tram', '搭上電車')}</span><span>${icon('arrow')}</span></button>
          <button data-play class="express">${icon('play')} ${t('Watch the ride', '看一圈')} <span>0:42</span></button>
        </div>
        <p class="ticket-ready" hidden>${t('All five stamps collected.', '已集滿五站印章。')} <button data-receipt>${t('See your ticket', '查看車票')} ${icon('arrow')}</button></p>
        <noscript><p>${t('Use the route below to open a project. Enable JavaScript to ride the tram.', '選擇下方車站開啟作品。啟用 JavaScript 後，就能搭上電車。')}</p></noscript>
      </section>
      ${route.map((name, i) => station(l, i, name)).join('')}
    </div>
    <div class="sr" data-announce role="status"></div>
  </main>
  <nav class="loop-route" aria-label="${t('Tram route', '電車路線')}">
    <a class="route-overview" aria-current="step" data-stop="-1" href="${root(l)}tram/">${icon('plan')}${t('Map', '全線')}</a>
    <div class="line-stops">
      ${route.map((r, i) => `<a href="${url(l, work[i].slug)}" data-stop="${i}"><i aria-hidden="true">0${i + 1}</i><span>${r.name}</span></a>`).join('')}
    </div>
    <a class="ride-return" href="${root(l)}#projects">${t('All projects', '全部作品')} ${icon('external')}</a>
  </nav>
  <dialog class="ticket-window" aria-labelledby="pass-label">
    <div class="ticket-top"><h2 id="pass-label">${t('My ticket', '我的車票')}</h2>${control('close', 'close', t('Close', '關閉'))}</div>
    <canvas role="img" aria-label="${title(l)}"></canvas>
    <p class="pass-summary"></p>
    <div class="departures">
      <button class="boarding" data-save><span>${icon('download')} ${t('Save ticket', '儲存車票')}</span><span>PNG</span></button>
      <button data-share class="express">${icon('link')} ${t('Copy link', '複製連結')}</button>
    </div>
    <p class="save-note" role="status"></p>
  </dialog>`
}
