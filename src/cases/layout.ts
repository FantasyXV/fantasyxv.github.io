import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { icon, switchLang } from '../html'
import { generate, metres } from '../plan/geometry'
import { axon, proposalStatus, footprintDetail, coordinates, starter } from '../plan/proposal'

function request(l: Lang) {
  const t = switchLang(l)
  const rows = `<select disabled id="rows" aria-label="${t('Rows of machines', '機台排數')}">${[2, 3, 4, 5].map((n) => `<option value="${n}" ${n === starter.rows ? 'selected' : ''}>${n}</option>`).join('')}</select>`
  const width = `<select disabled id="clear" aria-label="${t('Center aisle width', '中央通道寬度')}">${[140, 180, 240, 300, 360, 400, 460, 520, 600].map((n) => `<option value="${n}" ${n === starter.aisle ? 'selected' : ''}>${metres(n)}</option>`).join('')}</select>`
  return `<div class="request-builder">
  <div>${t(`“Give me ${rows} rows of machines and a ${width} aisle.”`, `「機台排成 ${rows} 排，中間留 ${width} 的通道。」`)}</div>
  <button class="btn primary" hidden><span></span>${icon('up')}</button>
 </div>`
}

export function layoutEssay(l: Lang, p: Project) {
  const t = switchLang(l)
  const [proposal, check, exportNote] = p.story
  const plan = generate(starter.aisle, starter.rows)
  const station = generate(300).machines[5]
  return `<section class="spread brief">
  <div class="reading">
   <h2>${proposal.heading[l]}</h2><p>${proposal.text[l]}</p>
   ${request(l)}
  </div>
  <figure>
   <div class="proposal-drawing">${axon(plan)}</div>
   <figcaption class="proposal-result" aria-live="polite">${proposalStatus(l, plan)}</figcaption>
  </figure>
 </section>
 <section class="spread revisions">
  <figure class="revision">
   <div class="selection-detail">${footprintDetail(station)}</div>
   <figcaption><strong>${t('Editor selection · Center in DXF', '編輯器選取機台 · DXF 中心點')}</strong><span data-dxf-center>${coordinates(station)}</span></figcaption>
  </figure>
  <div class="reading">
   <h2>${check.heading[l]}</h2><p>${check.text[l]}</p>
   <h3>${exportNote.heading[l]}</h3><p>${exportNote.text[l]}</p>
   <div class="text-links"><a href="#demo">${t('Move a machine', '移動機台')} ${icon('up')}</a>
   <button class="save-dxf" hidden>${t('Export editor DXF', '匯出目前圖面')} ${icon('download')}</button></div>
  </div>
 </section>`
}
