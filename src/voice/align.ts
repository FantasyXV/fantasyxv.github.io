import { alignment, repair } from '../../content/ctc'
import { runs } from '../../content/recognition-runs'
import { phrases, type Phrase } from '../../content/mandarin'
import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'

type Take = Phrase | typeof repair
export function plot(l: Lang, p: Take) {
  const t = switchLang(l)
  const data = alignment[p.key]
  const seq = p.key === 'repair' ? p.syllables : runs[p.key].syllables[0]
  const letters = p.key === 'repair' ? p.letters : runs[p.key].letters[0]
  const rows = [
    { marks: data.letters, words: [...letters.replaceAll(' ', '')], label: t('Letters', '字母') },
    { marks: data.syllables, words: seq.split(' '), label: t('Syllables', '音節') },
  ]
  const n = data.frames - 1
  const label = (i: number) => `<div class="ctc-stream">
   <b>${rows[i].label}</b><span lang="zh-Latn">${rows[i].words.map((token, j) => `<span data-emit="${rows[i].marks[j]}"${p.key === 'repair' && ((i === 0 && j === 5) || (i === 1 && j === 1)) ? ' class="variant"' : ''}>${token}</span>`).join(' ')}</span></div>`
  return `<div class="xray">
   ${label(0)}
   <div class="spectrum">
    <img loading="lazy" width="500" height="184" src="/images/pinyin/${p.key}.webp" alt="${t('Spectrogram of ', '語音頻譜圖，句子為') + p.han}">
    ${rows.map(({ marks }, i) => `<div class="ctc-ticks ticks-${i}" aria-hidden="true">${marks.map((index) => `<i style="left:${((100 * index) / n).toFixed(3)}%" data-emit="${index}"></i>`).join('')}</div>`).join('')}
    <div class="ctc-cursor"></div>
    <input type="range" disabled min="0" max="${n}" value="${n}" step="1" data-frame aria-label="${t('Inspect recognizer outputs at a frame', '逐格檢視辨識結果')}" aria-valuetext="${letters} · ${seq}">
   </div>
   ${label(1)}
   <div class="ctc-bar"><button type="button" data-ctc disabled>${icon('play')} <span>${t('Follow the sound', '跟著語音看')}</span></button>
    <span><output>${data.frames}</output> / ${data.frames} ${t('frames', '格')}</span></div>
  </div>`
}

export function signal(l: Lang) {
  const t = switchLang(l)
  return `<figure class="alignment">
  <div data-chart>${plot(l, phrases[0])}</div>
  <span class="sr" data-align-status role="status"></span>
  <figcaption><span data-intro>${t('Drag across the sound to see the first reading from each model. The ticks mark when a model emitted a symbol. A symbol can appear before or after the sound it represents.', '在頻譜上左右拖曳，逐格看兩套模型各自的第一種讀法。刻度標示模型輸出字母或音節的時間，可能比實際發音提早或延後。')}</span><span data-drag>${t('Drag across the recording. The g appears on frame 33.', '在頻譜上拖曳，第 33 格就會出現字母 g。')}</span></figcaption>
 </figure>`
}

export function align(l: Lang, p: Take, play: (button: HTMLButtonElement) => void, stop: () => void) {
  const chart = document.querySelector<HTMLElement>('[data-chart]')!
  chart.innerHTML = plot(l, p)
  const slider = chart.querySelector<HTMLInputElement>('[data-frame]')!
  const screen = chart.querySelector<HTMLElement>('.spectrum')!
  const number = chart.querySelector('output')!
  const marks = [...chart.querySelectorAll<HTMLElement>('[data-emit]')]
  const playhead = chart.querySelector<HTMLElement>('.ctc-cursor')!
  const button = chart.querySelector<HTMLButtonElement>('[data-ctc]')!
  const n = alignment[p.key].frames - 1
  const t = switchLang(l)
  let current = n
  const title = button.innerHTML
  const stopTitle = icon('stop') + '<span>' + t('Stop', '停止') + '</span>'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function seek(index: number) {
    if (index === current) return
    current = index
    slider.value = String(index)
    number.value = String(index + 1)
    const pct = (100 * index) / n + '%'
    playhead.style.left = pct
    screen.style.setProperty('--progress', pct)
    const emitted: string[] = []
    for (const mark of marks) {
      const arrived = Number(mark.dataset.emit) <= index
      mark.classList.toggle('upcoming', !arrived)
      if (arrived && mark.textContent) emitted.push(mark.textContent)
    }
    slider.setAttribute(
      'aria-valuetext',
      t('Frame ', '第 ') + (index + 1) + t(', ', ' 格，') + emitted.join(' '),
    )
  }
  slider.disabled = button.disabled = false
  slider.oninput = () => {
    const value = slider.valueAsNumber
    stop()
    seek(value)
  }
  button.onclick = () => play(button)
  return (at: number | null) => {
    if (at === null) {
      button.innerHTML = title
      seek(n)
      return
    }
    if (!button.querySelector('.icon-stop')) {
      button.innerHTML = stopTitle
      button.querySelector('.icon')!.classList.add('icon-stop')
    }
    if (!reduced.matches) seek(Math.floor(at * n))
  }
}
