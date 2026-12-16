import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { branches, choices, type FinalSyllable } from './search'

function completion(l: Lang, keep: number, last: FinalSyllable) {
  const t = switchLang(l)
  const { best, scores } = choices(keep, last)
  const sentence =
    last === 'bian'
      ? ['海邊', 'I love the seaside.']
      : best
        ? ['臺灣', 'I love Taiwan.']
        : ['海灣', 'I love the bay.']
  const note =
    last === 'bian'
      ? t(
          'Here the next sound, bian, fits hai. The first guess holds up.',
          '最後一個音是 bian，正好接在 hai 後面。這一次，最初的猜測就對了。',
        )
      : keep === 1
        ? t(
            'Hai wins the first round. Once tai drops out, the decoder can never get to Taiwan.',
            '第一輪 hai 領先。淘汰 tai 之後，即使後面接著 wan，也不可能選出「臺灣」。',
          )
        : t(
            'Tai starts behind hai. Once we hear wan, the higher score belongs to tai wan.',
            '一開始 tai 落後 hai。兩個都保留下來，聽見下一個音 wan，才有機會選到「臺灣」。',
          )
  return `<div class="branch-map" aria-hidden="true">
    <span class="shared-start">wo</span><span class="shared-next">ai</span>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M10 50H22"/></svg>
    ${branches
      .map(
        (b, i) => `<div class="branch ${best === i ? 'winning' : i === keep ? 'cut' : ''}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M30 50C39 50 36 25 47 25H78C86 25 80 50 89 50"/>
      </svg>
      <span>${b.token}</span>
      <small>${i === keep ? t('Dropped', '已淘汰') : b.prior.toFixed(2) + ' × ' + b[last].toFixed(2) + ' = ' + scores[i].toFixed(2)}</small>
    </div>`,
      )
      .join('')}
    <span class="shared-end">${last}</span>
  </div>
  <div class="phrase"><span lang="zh-Hant">我愛<em>${sentence[0]}</em></span>${t('<span>' + sentence[1] + '</span>', '')}</div>
  <p>${note}</p>`
}
export function decoder(l: Lang) {
  const t = switchLang(l)
  return `<section id="decoder" class="decoder" aria-labelledby="beam-title">
    <div>
      <h2 id="beam-title">${t('A second guess', '多留一個可能')}</h2>
      <p>${t('Imagine hearing wo ai, “I love,” followed by a sound halfway between hai and tai. How long should the decoder keep both possibilities?', '聽完 wo ai「我愛」，第三個音介於 hai 和 tai 之間。解碼器該在什麼時候做決定？')}</p>
      <div class="branch-controls" hidden>
        <div role="group" aria-label="${t('Beam width', '束寬')}">
          <span>${t('Paths to keep', '保留候選數')}</span>
          <button data-keep="1" aria-pressed="false">1</button>
          <button data-keep="2" aria-pressed="true">2</button>
        </div>
        <div role="group" aria-label="${t('Last syllable', '最後一音')}">
          <span>${t('Last syllable', '最後一音')}</span>
          <button data-last="wan" aria-pressed="true">wan</button>
          <button data-last="bian" aria-pressed="false">bian</button>
        </div>
      </div>
      <p class="branch-note">${t('Each score multiplies two example probabilities. Our prototype kept the top five paths at each step.', '兩個示例機率相乘，就是這條路徑的分數。實際系統每一步會保留分數最高的五條序列。')}</p>
    </div>
    <div class="branches" aria-live="polite" aria-atomic="true">${completion(l, 2, 'wan')}</div>
  </section>`
}

export function startDecoder(root: HTMLElement, l: Lang) {
  const controls = root.querySelector<HTMLElement>('.branch-controls')!
  let keep = 2,
    last: FinalSyllable = 'wan'
  for (const btn of controls.querySelectorAll('button'))
    btn.onclick = () => {
      if (btn.getAttribute('aria-pressed') === 'true') return
      for (const other of btn.parentElement!.querySelectorAll('button'))
        other.setAttribute('aria-pressed', String(other === btn))
      if (btn.dataset.keep) keep = Number(btn.dataset.keep)
      else last = btn.dataset.last === 'wan' ? 'wan' : 'bian'
      root.querySelector('.branches')!.innerHTML = completion(l, keep, last)
    }
  controls.hidden = false
}
