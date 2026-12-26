import type { Edition } from '../studies/page'
import { icon, switchLang, root, studyLink } from '../html'
import { photo } from '../extras'
import { captions, observe } from './response'
import { walker, valley } from './hut'

export const piguardian: Edition = (l) => {
  const t = switchLang(l)
  const state = captions(l, observe(1, 32, false), 32)
  return {
    question: t('A visitor at the cabin', '有人來到山屋'),
    intro: t(
      'Play eight seconds at the door. Swap the detector’s label to test a mistake. This illustration uses fixed signals and never opens your camera.',
      '播放八秒鐘的門口情境，或交換標籤來模擬誤判。這段動畫使用預設訊號，不會開啟你的攝影機。',
    ),
    defaultOption: 1,
    instrument: `<div class="guardian">
    <div class="mountain-cam">
     <div class="camera-keys" role="group" aria-label="${t('Choose a scene', '選擇情境')}">
      ${[t('I’m home', '我回來了'), t('Visitor', '有人來訪'), t('Empty', '無人')].map((s, i) => `<button data-visit="${i}" aria-pressed="${i === 1}">${s}</button>`).join('')}
     </div>
     <div class="cam-pic" data-coat-color="1">
      <svg viewBox="0 0 800 410" aria-hidden="true">
       ${valley()}
       <clipPath id="door-glass"><path d="M42 23V339L122 376H678L758 339V23Z"/></clipPath>
       <g clip-path="url(#door-glass)">${walker()}</g>
       <g data-frame transform="translate(400 317)">
        <path d="M-72-205V-228H-49M49-228H72V-205M-72-10V13H-49M49 13H72V-10" stroke-width="4" fill="none" stroke="var(--light-stop)"/>
        <path fill="var(--light-stop)" d="M-74-261H74V-228H-74Z"/>
        <text x="0" y="-237" text-anchor="middle" font-size="23" fill="var(--station-ink)" font-weight="700" data-identify>person</text>
       </g>
      </svg>
     </div>
     <div class="cam-transport">
      <button data-cam-play aria-label="${t('Play scene', '播放情境')}">${icon('play')}</button>
      <input type="range" aria-label="${t('Time in seconds', '秒數')}" data-cam-head min="0" max="80" value="32">
      <span data-cam-read>3.2 s</span>
     </div>
    </div>
    <section class="machine-led" aria-labelledby="guard-view">
      <h3 id="guard-view">${t('Response log', '設備紀錄')}</h3>
      <dl>${[t('Label now', '目前標籤'), t('LED now', 'LED 狀態'), t('Email', '郵件'), t('Recording', '問候錄音')].map((name, i) => `<div><dt>${name}</dt><dd><b>${state[i]}</b>${i === 1 ? '<span data-led="on"></span>' : icon((['camera', 'audio', 'mail', 'audio'] as const)[i])}</dd></div>`).join('')}</dl>
      <label class="wrong-person"><input type="checkbox" data-wrong> ${t('Swap owner and visitor', '交換本人與訪客標籤')}</label>
      <p data-response role="status"></p>
      ${studyLink(l, t('Copy link to this moment', '複製此刻的連結'))}
    </section>
   </div>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('The board on my desk', '從書桌上的電路板開始')}</h2>
     <p>${t('A generic detector could tell me a person was there. It would also notify me about myself. I collected photos of myself and fine-tuned YOLOv5 with a separate class, <i>person-me</i>.', '一般的人物偵測器認得有人經過，連我自己經過也會通知。我收集自己的照片，為 YOLOv5 增加 <i>person-me</i> 類別，再進行微調。')}</p>
     <p>${t('I designed the Pi to play a greeting for me. For a visitor it should light an LED for five seconds and send a notification. In the demo, a single detection starts that timer. A wrong label can silence an alert completely.', '我設計的流程是辨識到我就播放問候語，遇到訪客則讓 LED 亮五秒並寄出通知。範例從第一次偵測到人開始計時。如果把訪客誤認成我，就可能完全漏掉提醒。')}</p>
     <p>${t('For another camera project, try the', '另一個攝影機專案可以試試')} <a href="${root(l)}#fisheye">${t('fisheye traffic demo', '魚眼鏡頭車流模擬')}</a>${t('.', '。')}</p>
    </div>
    <figure class="pi-board">
     ${photo('pi', 'pi-portrait', l)}
     <figcaption>${t('My prototype. Follow the flat orange cable from the Raspberry Pi 5 to the camera at the top. The LEDs sit on the front breadboard.', '我的原型。橘色排線從 Raspberry Pi 5 接到上方的相機，LED 在前方的麵包板上。')}</figcaption>
    </figure>
   </section>`,
  }
}
