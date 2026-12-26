import { findings } from './findings'
import { station } from './onward'
import { topics, catalog } from '../content/catalog'
import { studios } from '../content/studios'
import { projects, work } from '../content/projects'
import { phrases } from '../content/mandarin'
import { runs } from '../content/recognition-runs'
import type { Lang } from '../content/profile'
import { esc, icon, root, switchLang, url } from './html'
import { tours } from './code/tours'
import { coverDrawing, coverPhoto } from './prints'
import { playFilm, reel } from './reel'

function monitor() {
  // The SVG is drawn directly inside the screen bezel of the illustration.
  return `<svg class="monitor" viewBox="0 0 1100 550" aria-hidden="true" hidden>
    <defs><linearGradient id="monitor-glass" x2="1" y2="1"><stop stop-color="var(--screen-top)"/><stop offset="1" stop-color="var(--screen-bottom)"/></linearGradient></defs>
    <path d="M518 89L1058 29 1027 332 499 348 495 280 482 260 487 191 505 92Z" fill="url(#monitor-glass)"/>
    <g transform="matrix(1 -.072 -.105 1 529 113)">
      <text x="14" y="101" data-preview-han lang="zh-Hant"></text>
      <text x="154" y="70" data-preview-pinyin></text>
      <text x="154" y="113" data-preview-meaning></text>
      <g transform="translate(15 174) scale(2 1)">
        <path d="M0 0H234" class="audio-baseline"/>
        <path data-wave></path>
        <path data-head d="M0 -48V48"></path>
      </g>
    </g>
  </svg>`
}

function phraseSampler(l: Lang) {
  const t = switchLang(l)
  const p = phrases[0]
  const sounds = p.pinyin.split(' ')
  const credit = t('Synthetic speech by Kokoro', 'Kokoro 合成語音')
  return `<div class="tone-sampler" role="group" aria-label="${t('Listen to two readings of 我要買票', '比較「我要買票」的兩種讀法')}" hidden>
    <button type="button" data-voice="-1" class="play-all">${icon('play')}<span class="sr">${t('Listen to both readings of ', '比較兩種讀法，')}${p.seal} · </span><span class="heard-pair">${p.heard}<span> / </span>${p.target}</span></button>
    ${[...p.han]
      .map((han, i) => {
        const level = runs.ticket.waves[0][i]
        const path = Array.from(level, (key, k) => {
          const h = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.indexOf(key)
          return 'M' + (2 + k * 4) + ' ' + -h + 'v' + h * 2
        }).join('')
        return `<button type="button" data-voice="${i}" aria-label="${han} ${sounds[i]}${i === p.at ? t(', compare with ', '，對照 ') + p.heard : ''}">
      <b lang="zh-Hant">${han}</b>
      <svg aria-hidden="true" viewBox="0 -66 160 132" preserveAspectRatio="none"><path d="${path}"/></svg>
      <span lang="zh-Latn">${sounds[i]}</span>
    </button>`
      })
      .join('')}
    <a class="voice-credit" href="${url(l, work[0].slug)}#demo" title="${credit}" aria-label="${credit}">${icon('info')}</a>
    <span role="status" class="sr"></span>
 </div>`
}

function benchSampler(l: Lang) {
  const t = switchLang(l)
  return `<div class="bench-sampler">
    <img alt="${t('The interactive workshop with eight parts, a four-section belt, staging, a mill and inspection.', '互動加工產線含八個零件、四段輸送帶、暫存區、銑床和檢驗站。')}" loading="lazy" fetchpriority="low" src="/images/workbench.webp" width="1600" height="800">
    <canvas aria-hidden="true" hidden></canvas>
    <button type="button" data-find-part hidden>${icon('locate')}${t('Find U5 at 8 s', '找第 8 秒的 U5')}</button>
    <span class="part-mark" hidden aria-hidden="true"></span>
    <div class="bench-readout" hidden>
      <span data-preview-finished></span><span data-preview-time></span>
    </div>
  </div>
  <div class="bench-footer" hidden>
    <button type="button" data-batch>${icon('play')}<span>${t('Run batch', '播放批次')}</span></button>
    <input type="range" min="0" max="29" step=".05" value="0" data-when aria-label="${t('Rewind the batch', '倒帶重播這批零件')}">
    <span class="mill-options">${t('Mill cycle', '銑床週期')}
      <button type="button" data-rate="3" aria-pressed="true">${t('3 s', '3 秒')}</button>
      <button type="button" data-rate="1" aria-pressed="false">${t('1 s', '1 秒')}</button>
    </span>
  </div>
  <span role="status" class="bench-result sr"></span>`
}

function plate(l: Lang, p: (typeof work)[number], i: number, indexOnly = false) {
  const t = switchLang(l),
    href = url(l, p.slug)
  const speech = p.slug === 'chinese-pronunciation-master',
    factory = p.slug === 'digital-twin-factory'
  const heading = p.preview?.field ?? p.area
  const lead = p.preview?.intro ?? p.short
  const feature = speech || factory
  const photo = indexOnly
    ? `<img src="/images/${p.slug}-486.webp" width="486" height="354" alt="" loading="lazy" fetchpriority="low">`
    : coverPhoto(p, feature ? '(max-width: 760px) 94vw, min(55vw, 55rem)' : '(max-width: 960px) 94vw, 1774px')
  const entry = catalog[p.slug]
  const { code: stop, route } = station(p)
  const code = tours.find((tour) => tour.slug === p.slug)
  const project = projects.find((project) => project.slug === p.slug)
  // Search the same titles and examples readers see on either side of the
  // language switch, including the question on the preceding tram stop.
  const labels = new Set([
    p.title,
    p.area,
    p.short,
    p.preview?.field,
    p.preview?.action,
    p.preview?.highlight,
    lead,
    route.name,
    project?.role,
    code?.title,
    entry?.prompt,
  ])
  const words = [
    stop,
    p.slug,
    ...Array.from(labels, (text) => (text ? text.en + ' ' + text.zh : '')),
    project?.tools,
    code && code.needs + ' GitHub source code repository 原始碼 程式碼',
    speech
      ? phrases.flatMap((phrase) => [phrase.han, phrase.pinyin, phrase.heard, phrase.target]).join(' ')
      : '',
    entry?.keywords,
  ]
  return `<article class="plate ${indexOnly ? 'index-only ' : ''}${feature ? 'feature' : i < 5 ? 'edition' : 'addition'}${speech ? ' speech-plate' : factory ? ' factory-plate' : ''}" data-plate="${i}" id="work-${p.slug}"
    data-topics="${entry?.topics.join(' ') ?? ''}" data-terms="${esc(words.join(' '))}">
    <div class="plate-art">
      <a class="plate-photo" href="${href}" aria-label="${p.title[l]}" style="view-transition-name:art-${p.slug}">
        ${coverDrawing(p)}${photo}${speech ? monitor() : ''}
      </a>
      <span class="plate-stop mono" aria-hidden="true">${stop}</span>
      ${speech ? phraseSampler(l) : factory ? benchSampler(l) : ''}
    </div>
    <div class="plate-copy">
      <span class="work-field"><b>${stop}</b>${heading[l]}</span>
      <h3 style="view-transition-name:name-${p.slug}"><a href="${href}" class="project">${p.title[l]}</a></h3>
      <p class="summary">${lead[l]}</p>
      <p class="high-point">${(p.preview?.highlight ?? p.short)[l]}</p>
      <div class="plate-actions">
        ${p.preview ? `<a class="launch" href="${href}#demo">${p.preview.action[l]} ${icon(feature ? 'arrow' : 'external')}</a>` : ''}
        <a class="read-case" href="${href}">${p.slug === 'research' ? t('Research notes', '研究內容') : t('How I built it', '設計過程')} ${icon('arrow')}</a>
        ${code ? `<a class="code-example" href="${root(l)}code/#${code.id}">${icon('code')}${t('Run code', '執行程式')}<span class="sr"> · ${esc(p.title[l])}</span></a>` : ''}
      </div>
    </div>
  </article>`
}

export function gallery(l: Lang) {
  const t = switchLang(l)
  const all = [...work, ...studios]
  return `<section class="projects paper" id="projects">
    <div class="wrap">
      <div class="section-head" id="index">
        <span id="results" class="topic-anchor" aria-hidden="true"></span>
        ${Object.keys(topics)
          .map((id) => `<span id="topic-${id}" class="topic-anchor" aria-hidden="true"></span>`)
          .join('')}
        <h2 data-results-title="${t('Results', '實驗結果')}" data-grid-title="${t('Selected work', '精選作品')}" data-list-title="${t('Project index', '作品索引')}">${t('Selected work', '精選作品')}</h2>
        <div class="work-tools">${playFilm(l)}
        <div class="view-toggle" role="group" aria-label="${t('Projects view', '作品檢視')}" hidden>
          <button data-view="grid" aria-controls="project-list" aria-pressed="true">${icon('pages')}<span>${t('Gallery', '圖輯')}</span></button>
          <button data-view="results" aria-controls="findings" aria-pressed="false">${icon('steps')}<span>${t('Results', '結果')}</span></button>
          <button data-view="list" aria-controls="project-list" aria-pressed="false">${icon('search')}<span>${t('All ' + all.length, '全部 ' + all.length + ' 件')}</span></button>
        </div></div>
      </div>
      <div class="finder" hidden>
        <div class="find-row">
          <label class="find-input">${icon('search')}<span>${t('Search', '搜尋')}</span>
            <input type="search" maxlength="80" placeholder="${t('Python or CAD', 'Python 或工廠')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-controls="project-list" aria-describedby="search-help">
          </label>
          <span class="sr" id="search-help">${t('Press Enter to move to the first match.', '按 Enter 鍵移到第一筆結果。')}</span>
          <div class="subjects" role="group" aria-label="${t('Filter by subject', '依主題篩選')}">
            <button data-topic="" aria-pressed="true">${t('All', '全部')}</button>
            ${Object.entries(topics)
              .map(
                ([id, { title, short }]) => `<button data-topic="${id}" aria-pressed="false">
              <span>${esc(title[l])}</span><span>${esc(short[l])}</span>
            </button>`,
              )
              .join('')}
          </div>
        </div>
        <div class="find-status">
          <span role="status" aria-atomic="true"></span>
          <button data-clear-find hidden>${icon('reset')}${t('Clear filters', '清除篩選')}</button>
        </div>
        <p class="no-projects" hidden>
          <span>${t('Try a title, a tool or a tram stop number.', '試試作品名稱、工具或電車站號。')}</span>
          <button type="button" data-widen hidden><span></span>${icon('arrow')}</button>
        </p>
      </div>
      <noscript>
        <div class="plain-views"><a href="#projects">${t('Gallery', '圖輯')}</a><a href="#results">${t('Results', '實驗結果')}</a></div>
        <details class="plain-index"><summary>${t('All projects', '全部作品')} ${icon('chevron')}</summary>
          <ol>${all.map((p) => `<li><a href="${url(l, p.slug)}">${esc(p.title[l])} ${icon('arrow')}</a></li>`).join('')}</ol>
        </details>
      </noscript>
      ${findings(l)}
      <div class="collection" id="project-list">
      ${work
        .slice(0, 2)
        .map((p, i) => plate(l, p, i))
        .join('')}
      <div class="editions">${work
        .slice(2, 5)
        .map((p, i) => plate(l, p, i + 2))
        .join('')}</div>
      ${work
        .slice(5)
        .map((p, i) => plate(l, p, i + 5))
        .join('')}
      ${studios
        .map((s, i) => {
          const p = {
            ...s,
            area: s.field,
            art: station(s).view.slice('/images/'.length, -'.webp'.length),
            preview: { intro: s.short, action: s.action },
          }
          return plate(l, p, i + work.length, true)
        })
        .join('')}
      </div>
    </div>
  </section>${reel(l)}`
}
