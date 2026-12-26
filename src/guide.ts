import { profile, type Lang } from '../content/profile'
import { lines, routes, pathFor, stillsFor } from './tram/lines'
import { station } from './onward'
import { studios, harborProjects, mountainProjects } from '../content/studios'
import { work } from '../content/projects'
import { tours } from './code/tours'
import { codeTitle } from './code/page'
import { esc, icon, pdf, root, switchLang, url } from './html'

// Build the project directory from the same record as the full gallery.
// The reading line names the chapters in this document, in document order.
export function guide(l: Lang, path: string, html: string) {
  const t = switchLang(l)
  const home = root(l)
  const other = root(l === 'en' ? 'zh' : 'en')
  const page = [...work, ...studios].find((w) => url(l, w.slug) === home + path)
  const code = path === 'code/'
  const name = code ? codeTitle[l] : (page?.title[l] ?? profile.name[l])
  const concise: Record<string, string> = {
    'chinese-pronunciation-master': t('Mandarin tutor', '中文語音大師'),
    'digital-twin-factory': t('Digital twin', '數位分身工廠'),
    research: t('Robot research', '機器人研究'),
    'factory-layout': t('Factory layout', '工廠配置'),
    'work-instructions': t('Instructions', '作業指導書'),
    digits: t('Digit reader', '手寫數字辨識'),
    'memory-benchmark': t('LLM memory', '模型記憶'),
    delivery: t('Delivery routes', '限時配送'),
    piguardian: 'PiGuardian',
  }
  const brief = page && concise[page.slug] !== name ? concise[page.slug] : undefined
  const guideName = t('Browse projects', '瀏覽作品')
  const section = (page && 'action' in page ? page.action : page?.preview?.action)?.[l]
  const groups = code
    ? [...tours.map((entry) => [entry.id, entry.menu[l]]), ['site', t('Site', '網站')]]
    : path
      ? [
          [
            'demo',
            page?.slug === 'chinese-pronunciation-master'
              ? t('Pinyin', '拼音辨識')
              : page?.slug === 'digital-twin-factory'
                ? t('Line editor', '產線編輯')
                : (section ?? t('Experiment', '互動實驗')),
          ],
          ['compare-line', t('Compare runs', '比較產線')],
          [
            'making',
            page?.slug === 'digital-twin-factory'
              ? t('Shift recording', '班次錄影')
              : page?.slug === 'memory-benchmark'
                ? t('Scoring', '評分方式')
                : page && 'action' in page
                  ? t('Notes', '實作筆記')
                  : t('Process', '開發過程'),
          ],
          ['decoder', t('Decoder', '解碼')],
          ['aspiration', t('Air test', '送氣測試')],
          ['scores', t('600 replies', '600 筆評測')],
          ['review', t('Review sheet', '檢查表')],
          ['impact', t('One update', '更新一次')],
          ['trials', t('25 runs', '實驗紀錄')],
          ['budget', t('Evaluations', '評估次數')],
          ['timeline', t('Assembly', '組裝實驗')],
          ['evidence', t('Results', '實驗結果')],
          ['exhibition', t('Geneva', '日內瓦')],
          ['pitch', t('Bonus pitch lab', '延伸練習')],
          ['method', t('Method', '研究方法')],
          ['outputs', t('Outputs', '研究成果')],
          ['education', t('Education', '學歷')],
        ]
      : [
          ['projects', t('Work', '作品')],
          ['crossing', t('Tram', '電車')],
          ['harbor', t('Tools', '工具')],
          ['mountain', t('Experiments', '實驗')],
          ['experiments', t('Sketchbook', '手札')],
          ['recognition', t('Recognition', '獲獎')],
          ['about', t('About', '關於我')],
        ]
  const contents = groups
    .filter(([id]) => html.includes('id="' + id + '"'))
    .map(
      ([id, label]) =>
        `<a href="#${id}">${label}</a>${id === 'projects' ? `<a href="${url(l, 'research')}">${t('Research', '研究')} ${icon('external')}</a><a href="${home}code/">${t('Code', '程式碼')} ${icon('external')}</a>` : ''}`,
    )
    .join('')
  const verbs: Record<string, string> = {
    'chinese-pronunciation-master': t('Decode', '解碼'),
    'digital-twin-factory': t('Edit', '編輯'),
    research: t('Test', '測試'),
    'factory-layout': t('Draw', '繪圖'),
    'ai-town': t('Visit', '拜訪'),
    'work-instructions': t('Review', '核對'),
    ledger: t('Balance', '試算'),
    fieldnotes: t('Verify', '查核'),
    hikari: t('Inspect', '查看'),
    'video-studio': t('Cut', '剪輯'),
    digits: t('Draw', '手寫'),
    piguardian: t('Try', '模擬'),
    'memory-benchmark': t('Score', '評分'),
    'relative-dpasa': t('Compare', '比較'),
    delivery: t('Route', '配送'),
  }
  const groupsByLine = { taipei: work, harbor: harborProjects, mountain: mountainProjects }
  const shelves = {
    taipei: t('Featured', '精選'),
    harbor: t('Tools', '工具'),
    mountain: t('Experiments', '實驗'),
  }
  const tour = [
    t(
      'Follow a sound from pinyin to Chinese. Rewind a factory shift. Meet the neighbors in AI Town.',
      '從聽見的拼音找出中文，讓工廠倒帶，或到 AI 小鎮見見鄰居。',
    ),
    t(
      'Follow the waterfront from a lamp workshop to a cinema where you can edit the film.',
      '沿著港邊從燈具工坊一路到戲院，動手剪出一段小短片。',
    ),
    t(
      'Ride up to the observatory. Draw a digit, test a model’s memory and follow ten delivery routes.',
      '搭到山頂天文臺，手寫數字、考考模型記憶，再追蹤十條配送路線。',
    ),
  ]
  const chapters = lines
    .map((line, k) => {
      const entries = groupsByLine[line]
        .map((w, i) => {
          const href = url(l, w.slug)
          const current = page === w
          const verb = verbs[w.slug] ?? t('Try', '試玩')
          const n = routes[line].code + String(i + 1).padStart(2, '0')
          const art = 'art' in w ? '/images/' + w.art + '.webp' : station(w).view
          const field = 'area' in w ? (w.preview?.field ?? w.area) : w.field
          const highlight = 'area' in w ? (w.preview?.highlight ?? w.short) : w.short
          return `<li data-preview="${art}">
      <a class="folio-name" href="${href}" ${current ? 'aria-current="page"' : ''}>
        <span class="mono">${n}</span> <span>${esc(w.title[l])}</span>
      </a>
      ${!('area' in w) || w.preview ? `<a class="folio-demo" href="${current ? '' : href}#demo" aria-label="${verb} · ${esc(w.title[l])}">${icon('play')}${verb}</a>` : ''}
      <template><span class="mono">${n} / ${esc(field[l])}</span><p>${esc(highlight[l])}</p></template>
    </li>`
        })
        .join('')
      const scenic =
        stillsFor(line) +
        (line === 'taipei' ? 'street' : 'night-' + (line === 'harbor' ? 'studio' : 'dpasa')) +
        '.webp'
      return `<ol id="shelf-${line}" data-shelf="${line}"${k ? ' hidden' : ''}>${entries}
       <li class="folio-line" data-preview="${scenic}">
        <a href="${home + pathFor(line)}" class="folio-name" data-tram>${icon('tram')}<span>${routes[line].name[l]}</span> ${icon('arrow')}</a>
        <template><span class="mono">${routes[line].name[l]}</span><p>${tour[k]}</p></template>
       </li>
     </ol>`
    })
    .join('')
  const cv = t('Download CV', '下載履歷')
  const menu = t('Projects', '作品')
  return `<div hidden class="reading-line" role="navigation" aria-label="${t('On this page', '本頁章節')}">
   <div class="wrap">
     <a class="brand" href="${home}" aria-label="${profile.name[l]} · ${t('Home', '首頁')}"><img src="/favicon.svg" width="54" height="40" alt=""></a>
     <button aria-haspopup="dialog" aria-label="${brief ? esc(brief) + ' · ' : ''}${esc(name)} · ${guideName}" data-guide><span>${esc(name)}</span>${brief ? `<span class="reader-brief">${esc(brief)}</span>` : ''}${icon('chevron')}${icon('menu')}</button>
     <div class="on-page">${contents}</div>
     <a href="${other + path}" data-other lang="${t('zh-Hant', 'en')}">${icon('globe')}${t('繁中', 'EN')}</a>
     <a class="reader-contact" href="#contact">${t('Contact', '聯絡')}${icon('external')}</a>
     <a class="rise" href="#top" aria-label="${t('Back to top', '回到頁首')}">${icon('up')}</a>
   </div>
   <i aria-hidden="true"></i>
 </div>
 <dialog class="directory" aria-labelledby="directory-name">
  <div class="folio">
    <div class="folio-art" aria-hidden="true"><div class="folio-blurb"></div></div>
    <div class="folio-copy paper">
     <div class="folio-top">
       <a href="${home}">${icon('left')} ${profile.name[l]}</a>
       <button data-shut aria-label="${t('Close project menu', '關閉作品選單')}">${icon('close')}</button>
     </div>
     <div class="chapter-menu" role="navigation" aria-labelledby="chapter-heading" hidden>
       <div class="folio-title">
         <h2 id="chapter-heading">${t('On this page', '本頁章節')}</h2>
         <a href="#top">${t('Top', '頁首')}${icon('up')}</a>
       </div>
       <div class="chapter-items"></div>
     </div>
     <div class="folio-title"><h2 id="directory-name">${menu}</h2>
      <a class="folio-results" href="${home}#results">${icon('steps')}${t('Results', '結果')}</a>
      <a class="folio-code" href="${home}code/">${icon('code')}${t('Code', '程式碼')}</a>
      <a href="${home}#index">${icon('list')}${t('All 15', '全部 15 件')}</a>
     </div>
     <div class="shelves" role="group" aria-label="${t('Choose a group of projects', '切換作品類別')}">
      ${lines.map((line, k) => `<button aria-controls="shelf-${line}" aria-pressed="${!k}" data-section="${line}">${shelves[line]}</button>`).join('')}
     </div>
     ${chapters}
     <div class="folio-foot">
       ${path ? '' : `<a class="chapter-only" href="${url(l, 'research')}">${t('Research', '研究')}</a>`}
       <a href="${home}#recognition">${t('Recognition', '獲獎')}</a><a href="${home}#about">${t('About', '關於我')}</a>
       <a href="${home}#contact">${t('Contact', '聯絡')}</a>
       <a href="${pdf(l)}" download aria-label="${cv}">${icon('download')} ${t('CV', '履歷')}</a>
     </div>
    </div>
  </div>
 </dialog>`
}
