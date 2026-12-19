import { profile, type Lang } from '../content/profile'
import { work } from '../content/projects'
import { esc, icon, pdf, root, switchLang, url } from './html'

// Build the project directory from the same record as the full gallery.
// The reading line names the chapters in this document, in document order.
export function guide(l: Lang, path: string, html: string) {
  const t = switchLang(l)
  const home = root(l)
  const other = root(l === 'en' ? 'zh' : 'en')
  const page = work.find((w) => url(l, w.slug) === home + path)
  const name = page?.title[l] ?? profile.name[l]
  const guideName = t('Browse projects', '瀏覽作品')
  const groups = path
    ? [
        ['demo', t('Experiment', '互動實驗')],
        ['making', t('Process', '開發過程')],
        ['timeline', t('Timing', '時序分析')],
        ['evidence', t('Results', '實驗結果')],
        ['exhibition', t('Geneva', '日內瓦')],
        ['method', t('Method', '研究方法')],
        ['outputs', t('Outputs', '研究成果')],
        ['education', t('Education', '學歷')],
      ]
    : [
        ['projects', t('Work', '作品')],
        ['crossing', t('Taipei Loop', '小環線')],
        ['experiments', t('Side projects', '其他實作')],
        ['recognition', t('Recognition', '獲獎')],
        ['about', t('About', '關於我')],
      ]
  const contents = groups
    .filter(([id]) => html.includes('id="' + id + '"'))
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join('')
  const verbs: Record<string, string> = {
    'chinese-pronunciation-master': t('Speak', '練習'),
    'digital-twin-factory': t('Edit', '編輯'),
    research: t('Test', '測試'),
    'factory-layout': t('Draw', '繪圖'),
    'ai-town': t('Visit', '拜訪'),
  }
  const chapters = work
    .map((w, i) => {
      const href = url(l, w.slug)
      const current = page === w
      const verb = verbs[w.slug] ?? t('Try', '試玩')
      const n = String(i + 1).padStart(2, '0')
      return `<li data-preview="/images/${w.art}.webp">
      <a class="folio-name" href="${href}" ${current ? 'aria-current="page"' : ''}>
        <span class="mono">${n}</span> <span>${esc(w.title[l])}</span>
      </a>
      ${w.preview ? `<a class="folio-demo" href="${current ? '' : href}#demo" aria-label="${verb} · ${esc(w.title[l])}">${icon('play')}${verb}</a>` : ''}
      <template><span class="mono">${n} / ${esc((w.preview?.field ?? w.area)[l])}</span><p>${esc((w.preview?.highlight ?? w.short)[l])}</p></template>
    </li>`
    })
    .join('')
  const cv = t('Download CV', '下載履歷')
  const menu = t('Projects', '作品')
  return `<div hidden class="reading-line" role="navigation" aria-label="${t('On this page', '本頁章節')}">
   <div class="wrap">
     <a class="brand" href="${home}" aria-label="${profile.name[l]} · ${t('Home', '首頁')}"><img src="/favicon.svg" width="54" height="40" alt=""></a>
     <button aria-haspopup="dialog" aria-label="${esc(name)} · ${guideName}" data-guide><span>${esc(name)}</span>${icon('chevron')}</button>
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
     <h2 id="directory-name">${menu}</h2>
     <ol>${chapters}
       <li class="folio-line" data-preview="/images/rail/street.webp">
        <a href="${home}tram/" class="folio-name">${icon('tram')}<span>${t('Taipei Loop', '臺北小環線')}</span> ${icon('arrow')}</a>
        <template><span class="mono">${t('Taipei Loop', '臺北小環線')}</span><p>${t('Ride a miniature tram through five of my projects.', '搭上模型電車，沿途試玩五件作品。')}</p></template>
       </li>
     </ol>
     <div class="folio-foot">
       <a href="${home}#recognition">${t('Recognition', '獲獎')}</a><a href="${home}#about">${t('About', '關於我')}</a>
       <a href="${home}#contact">${t('Contact', '聯絡')}</a>
       <a href="${pdf(l)}" download aria-label="${cv}">${icon('download')} ${t('CV', '履歷')}</a>
     </div>
    </div>
  </div>
 </dialog>`
}
