import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { comparison } from '../../content/demos'
import { references } from '../../content/recognition'
import { icon, outside, root, switchLang } from '../html'
import { medal, photo } from '../extras'
import { decoder } from '../voice/decoder'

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
  return `<section class="spread listening">
    <div class="reading">
      <h2>${problem.heading[l]}</h2>
      <p>${problem.text[l]}</p>
      <h3>${design.heading[l]}</h3>
      <p>${design.text[l]}</p>
    </div>
    <figure class="report-image">
     <div class="study-words" lang="zh-Hant">
     ${['我', '愛', '臺', '灣'].map((han, i) => `<span>${han}<small>${['wǒ', 'ài', 'tái', 'wān'][i]}</small></span>`).join('')}
     </div>
     ${photo('tone-study.jpg', t('The four mel spectrograms from our tone study for “I love Taiwan.”', '專題報告中「我愛臺灣」四個音節的梅爾頻譜。'), 'tone-photo', l)}
     <figcaption><strong>${syllable.heading[l]}</strong> ${syllable.text[l]}</figcaption>
    </figure>
  </section>
  ${decoder(l)}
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
