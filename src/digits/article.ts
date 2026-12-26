import { readFileSync } from 'node:fs'
import { repository } from '../../content/repositories'
import { switchLang, icon, outside, studyLink } from '../html'
import type { Edition } from '../studies/page'
import { examples, numerals, raster } from './ink'
import { readDigit, decode } from './network'
import { digits as numbers, tally, pct } from './scorecard'
import { lessons } from './lessons'

export const digits: Edition = (l) => {
  const t = switchLang(l)
  const i = 1
  const file = readFileSync('public/models/digits.bin')
  const network = decode(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))
  const first = readDigit(network, raster(examples[i]))
  return {
    defaultOption: i,
    question: t('What did you write?', '寫的是幾？'),
    intro: t(
      'Draw over my 4 or try a sample below the pad. The network reads each stroke in your browser. Your handwriting stays on this device.',
      '直接在範例上寫一個數字，或從下方選一個。每畫一筆，瀏覽器裡的神經網路就會重新辨識。筆跡只留在你的裝置上。',
    ),
    instrument: `<div class="ink-bench">
    <section class="ink-input" aria-label="${t('Writing pad', '手寫區')}">
     <div class="pad">
       <svg viewBox="0 0 100 100" role="img" aria-label="${t('Draw one numeral here. You can also choose a sample below.', '請在此寫一個數字，或選擇下方的範例。')}" data-pad>
        <g data-strokes stroke="currentColor" fill="none" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round">
        ${examples[i].map((line) => `<polyline points="${line.join(' ')}"/>`).join('')}
        </g>
       </svg>
       <span data-blank hidden>${icon('edit')}${t('Write here', '寫在這裡')}</span>
     </div>
     <div class="pad-tools">
       <div role="group" aria-label="${t('Try a sample', '載入範例')}">
        ${numerals.map((n, j) => `<button data-numeral="${j}" aria-pressed="${i === j}">${n}</button>`).join('')}
       </div>
       <button data-undo disabled aria-label="${t('Undo a stroke', '復原一筆')}">${icon('undo')}</button>
       <button data-clear>${t('Clear', '清空')}</button>
     </div>
    </section>
    <figure class="digit-cut">
      <div class="digit-input-grid">
       <canvas width="28" height="28" aria-hidden="true" data-pixels></canvas>
       <span>28 × 28 ${t('pixels', '像素')}</span>
      </div>
      <div class="digit-hidden-grid">
       <canvas data-units width="256" height="128" aria-hidden="true"></canvas>
       <span>128 ${t('hidden units', '個隱藏單元')}</span>
      </div>
    </figure>
    <section class="digit-read" aria-label="${t('Ten output scores', '十個輸出分數')}">
     <div class="digit-ribbon">
       <div class="pred"><b data-prediction>${first.guess}</b></div>
       <div><span>${t('Model score', '模型分數')}</span><strong data-best>${pct(first.scores[first.guess])}</strong></div>
     </div>
     <ol class="digit-odds">
      ${numbers.map((n) => `<li class="${first.guess === n ? 'is-best' : ''}"><span>${n}</span><i><b style="width:${100 * first.scores[n]}%"></b></i><span>${pct(first.scores[n])}</span></li>`).join('')}
     </ol>
     <span role="status" data-result class="sr"></span>
    </section>
   </div>
   <div class="digit-teach">
    <div>
     <h3>${t('Teach it one number', '教它認一個數字')}</h3>
     <p>${t('Leave the 4 on the pad, choose 9 and train once. Will it change its mind? A new stroke or sample restores the original model.', '留下範例 4，把標籤選成 9，按「訓練一步」。它會改口嗎？再畫一筆或換範例就會還原原始模型。')}</p>
    </div>
    <div class="teach-panel">
     <div class="teach-buttons">
      <label>${t('Label', '標記')} <select data-label>${numbers.map((n) => `<option ${n === 9 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn primary" data-teach>${icon('steps')} ${t('Train once', '訓練一步')}</button>
      <button data-revert hidden>${icon('reset')} ${t('Restore', '還原')}</button>
     </div>
     <p data-lesson role="status"></p>
     <div class="lesson-links">
      <a data-impact-link href="#impact" hidden>${t('Impact on 10,000 digits', '一萬張測試圖的變化')} ${icon('down')}</a>
      ${studyLink(l, t('Copy sample link', '複製範例連結'))}
     </div>
    </div>
   </div>
   <details class="digit-save">
     <summary>${t('Try this drawing in Python', '用 Python 辨識這張圖')}${icon('chevron')}</summary>
     <p>${t('Save the pen strokes as digit-ink.json. Put the file in the project folder, install NumPy using the guide and run the command below.', '把筆畫存成 digit-ink.json，放進專案資料夾。依說明安裝 NumPy，再執行下方指令。')}</p>
     <code>python -m digit_reader read digit-ink.json --teach <span data-lesson-value>9</span> --preview</code>
     <div class="text-links">
       <button data-save-ink>${icon('download')}${t('Save drawing (.json)', '儲存筆畫（.json）')}</button>
       ${outside(repository.digits + t('#try-it-in-a-terminal', '/blob/main/README.zh-Hant.md'), t('Setup on GitHub', 'GitHub 安裝步驟'))}
     </div>
   </details>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('What one example teaches', '一次更正教會了什麼？')}</h2>
     <p>${t('My first version was a NumPy exercise. I wrote the forward pass, then worked backward from the loss to find out how much each weight should change.', '最初這是我的 NumPy 實作。我先寫前向傳播算出答案，再從損失反向推導，算出每個權重該調多少。')}</p>
     <p>${t('Here I center the ink and scale it to fit a 28 × 28 image. Every dot in the second display is a real activation, brighter as it approaches one. The ten outputs compete for a share of the softmax score.', '這裡先將筆跡縮放並置中成 28 × 28 的影像。第二個畫面中每個點都代表實際的激活值，越接近 1 越亮。最後十個數字用 softmax 分配分數。')}</p>
     <p>${t('Train once updates a temporary copy of both layers. I chose a large learning rate of 0.095 so you can see a change in one step. The score tells you how strongly the model favors a digit on this drawing.', '按「訓練一步」會更新兩層權重的暫存副本。我把學習率設得比較高（0.095），讓你只訓練一步就看得出差別。分數反映模型對這一張圖偏向哪個數字。')}</p>
    </div>
    <div class="digit-sum">
      <div class="equation" aria-label="${t('784 inputs to 128 hidden units to ten scores', '784 個輸入，128 個隱藏單元，10 個分數')}"><span>784</span>${icon('arrow')}<span>128</span>${icon('arrow')}<span>10</span></div>
      <dl>
        <div><dt>${t('Connections', '連線')}</dt><dd>101,632</dd></div>
        <div><dt>${t('Biases', '偏差值')}</dt><dd>138</dd></div>
        <div><dt>${t('Activations', '激活函數')}</dt><dd>Sigmoid · Softmax</dd></div>
        <div><dt>${t('Training loss', '損失函數')}</dt><dd>${t('Cross-entropy', '交叉熵')}</dd></div>
        <div><dt>${t('Weights', '權重')}</dt><dd>${t('8 bits per connection', '每條連線 8 位元')}</dd></div>
        <div><dt>${t('Download', '模型大小')}</dt><dd>102,740 bytes</dd></div>
      </dl>
    </div>
   </section>
   ${lessons(l)}
   <section class="spread" id="evidence">
    <div class="reading">
     <h2>${t('The 129 it missed', '認錯的 129 張')}</h2>
     <p>${t('For this site I trained fresh weights with the same layer sizes. I used 60,000 MNIST training images, Adam and small distortions of the handwriting, then compressed the weights for the browser.', '為了這個網站，我保留原本的網路層大小，使用六萬張 MNIST 訓練影像、Adam 和輕微的筆跡變形重新訓練，再把權重量化給瀏覽器使用。')}</p>
     <p>${t('I cut the model from 407,080 to 102,740 bytes. Both versions got 9,871 of 10,000 test images right. But two answers changed. A 2 became an 8, and an 8 it had read as 6 became correct.', '模型從 407,080 縮到 102,740 位元組。壓縮前後都答對一萬張測試影像中的 9,871 張，卻有兩張答案不同。一個 2 被認成 8，另一個本來讀成 6 的 8 則答對了。')}</p>
     <p>${t('The original browser model read twelve fives as threes. Pick a true digit to see its mistakes before any lesson.', '還沒教過的網頁模型把十二個 5 看成 3。選擇正確的數字，查看更新前的錯誤。')}</p>
     <div class="text-links">${outside(repository.digits, t('Code and weights', '程式與權重'))}${outside(repository.digits + '/blob/main/docs/reproduce.md#train-from-scratch', t('Repeat the training', '重新訓練'))}${outside('https://www.tensorflow.org/datasets/catalog/mnist', t('MNIST dataset', 'MNIST 資料集'))}</div>
    </div>
    <div class="digit-results">
     <div class="label-numbers" role="group" aria-label="${t('True digit', '正確的數字')}">
       ${numbers.map((n) => `<button disabled data-tally="${n}" aria-pressed="${n === 5}">${n}</button>`).join('')}
     </div>
     <div data-totals aria-live="polite" aria-atomic="true">${tally(l, 5)}</div>
    </div>
   </section>`,
  }
}
