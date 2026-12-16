import { type Lang } from '../content/profile'
import { icon, switchLang } from './html'

export function studioWindow(l: Lang) {
  const t = switchLang(l)
  const pins = [
    ['voice', t('Mandarin pronunciation', '中文發音')],
    ['factory', t('Digital Twin Factory', '數位分身工廠')],
    ['town', t('AI Town', 'AI 小鎮')],
    ['robot', t('Robot task completion', '機器人任務完成判斷')],
  ]
  return `<div class="studio" aria-label="${t('Explore my illustrated Taipei studio', '探索我的臺北工作室插畫')}" role="group">
    <div class="panorama">
      <img class="day-art" src="/images/taipei.webp" width="1774" height="887" fetchpriority="high" alt="${t('An illustrated Taipei skyline behind a desk with a microphone, a little town, a robot, a Go board and piano keys.', '窗外是臺北天際線，桌上有麥克風、迷你小鎮、機械手臂、棋盤與鋼琴。')}">
      <img class="night-art" width="1774" height="887" alt="" hidden>
      <div class="lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      ${pins.map(([id, name]) => `<button class="pin" hidden data-studio="${id}" aria-haspopup="dialog" aria-label="${name}"><span>${icon('plus')}</span><em>${name}</em></button>`).join('')}
      <a href="#about" class="pin board-pin" hidden aria-label="${t('Try my Go puzzle', '試試看圍棋小題')}"><span>${icon('plus')}</span><em>${t('Go puzzle', '圍棋小題')}</em></a>
      <button class="pin piano-pin" hidden aria-haspopup="dialog" aria-label="${t('Play piano', '彈鋼琴')}"><span>${icon('music')}</span><em>${t('Play piano', '彈鋼琴')}</em></button>
    </div>
    <div class="scene-controls" hidden>
      <button class="change-light" aria-label="${t('Night view', '夜景')}">${icon('moon')}${icon('sun')}<span>${t('Night view', '夜景')}</span></button>
      <button data-studio="overview" aria-haspopup="dialog">${icon('cube')}${t('Explore in 3D', '探索 3D 模型')}</button>
    </div>
  </div>`
}
export function piano(l: Lang) {
  const t = switchLang(l)
  return `<dialog class="piano" aria-labelledby="piano-title">
    <button class="dismiss" aria-label="${t('Close', '關閉')}">${icon('close')}</button>
    <span class="mono">${t('Piano · ABRSM Grade 8', '鋼琴 · 英國皇家音樂學院聯合委員會八級')}</span>
    <h2 id="piano-title">${t('One octave', '一個八度')}</h2>
    <p>${t('Tap a key or play the letters on your keyboard.', '點一下琴鍵，或用電腦鍵盤上的字母彈奏。')}</p>
    <div class="keys">${['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C']
      .map((n, i) => {
        const key = 'AWSEDFTGYHUJK'[i]
        return `<button data-note="${i}" aria-label="${n}${i === 12 ? 5 : 4} · ${key}" aria-keyshortcuts="${key}" class="${n.length > 1 ? 'sharp' : 'natural'}">${key}</button>`
      })
      .join('')}</div>
    <div role="status"></div>
  </dialog>`
}
