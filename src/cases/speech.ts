import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { comparison } from '../../content/demos'
import { references } from '../../content/recognition'
import { icon, outside, root, switchLang } from '../html'
import { medal } from '../extras'
import { photos } from '../../content/photos'
import { decoder } from '../voice/decoder'
import { bookshop } from './books'
import { aspiration } from '../voice/recognition'
import { edits } from '../voice/repair'
import { signal } from '../voice/align'

function scores(l: Lang) {
  const t = switchLang(l)
  return `<div class="scores">
    <table><caption>${t('Read-aloud similarity by group', '各組朗讀辨識相似度')}</caption>
    <thead><tr>${[t('Group', '組別'), t('Our system', '本系統'), t('Google Translate', 'Google 翻譯'), 'DeepL'].map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${comparison
      .map(
        (r) => `<tr><th scope="row">${r.region[l]}</th>
      ${r.values.map((v) => `<td>${v.toFixed(2)}<i style="--value:${Math.round(v * 100)}%" aria-hidden="true"></i></td>`).join('')}</tr>`,
      )
      .join('')}
    </tbody></table>
    <p>${t('A higher score means a closer match. Our 2025 project report lists these group averages without a sample size for each group.', '分數越高，辨識結果越接近原句。分組與平均分數取自 2025 年專題報告，原表未列出各組錄音筆數。')}</p>
  </div>`
}

export function speechEssay(l: Lang, p: Project) {
  const t = switchLang(l)
  const [problem, design, syllable, study, exhibit] = p.story
  return `<section id="repair" class="spread listening" tabindex="-1">
    <div class="reading" data-regular>
      <h2>${problem.heading[l]}</h2>
      <p>${problem.text[l]}</p>
      <h3>${design.heading[l]}</h3>
      <p>${design.text[l]}</p>
      <button type="button" class="change-take" data-disagree hidden>${icon('play')} ${t('Hear the two models disagree', '聽聽兩套模型意見不一致的例子')}</button>
    </div>
    ${edits(l)}
    ${signal(l)}
  </section>
  ${decoder(l)}
  ${aspiration(l)}
  <section class="spread feedback" id="books" aria-labelledby="books-title">
    ${bookshop(l)}
    <figure class="report-image">
     <div class="study-words" lang="zh-Hant">
      <span>買<small lang="zh-Latn">mǎi</small></span>
      <span>賣<small lang="zh-Latn">mài</small></span>
     </div>
     <div class="paired-mels">
      ${['buy', 'sell']
        .map(
          (
            key,
            i,
          ) => `<button type="button" disabled data-alone="${i}" aria-label="${i ? t('Play mài alone', '單獨聽「賣」') : t('Play mǎi alone', '單獨聽「買」')}">
       <img width="390" height="384" loading="lazy" src="/images/pinyin/${key}.webp" alt="${i ? t('Mel spectrogram of mài', '「賣」的梅爾頻譜圖') : t('Mel spectrogram of mǎi', '「買」的梅爾頻譜圖')}">
       <span>${icon('audio')}${icon('stop')}</span>
      </button>`,
        )
        .join('')}
     </div>
     <figcaption><strong>${syllable.heading[l]}</strong> ${syllable.text[l]}
      <a class="report-link expand" data-photo="study" aria-haspopup="dialog" href="/images/${photos.study.file}">
       <img width="556" height="263" loading="lazy" src="/images/${photos.study.file}" alt="">
       ${t('Original plots from our report', '看專題報告裡的「我愛臺灣」頻譜')} ${icon('expand')}
      </a>
     </figcaption>
    </figure>
  </section>
  <section class="spread similarity" id="evidence">
    <div class="reading">
      <h2>${study.heading[l]}</h2>
      <p>${study.text[l]}</p>
      <div class="text-links">${outside(references.report, t('Project report (PDF)', '專題報告（PDF）'))}${outside(references.patent, t('Patent I928950', '專利 I928950'))}</div>
    </div>
    ${scores(l)}
  </section>
  <section class="spread keepsake" id="exhibition">
    ${medal(l)}
    <div class="reading"><span class="field">${t('International Exhibition of Inventions · 2026', '日內瓦國際發明展 · 2026')}</span>
      <h2>${exhibit.heading[l]}</h2><p>${exhibit.text[l]}</p>
      <div class="text-links"><a href="${root(l)}#recognition">${t('Exhibition photos and honors', '展覽照片與獲獎紀錄')} ${icon('arrow')}</a></div>
    </div>
  </section>`
}
