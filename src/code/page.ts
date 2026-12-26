import { bi, profile, type Lang } from '../../content/profile'
import { readme, repository } from '../../content/repositories'
import { esc, icon, outside, projectDownload, root, switchLang, url } from '../html'
import { station } from '../onward'
import { monitor } from './monitor'
import { tours, type CodeProject } from './tours'

export const codeTitle = bi('Run my code', '動手跑程式')
export const codeIntro = bi(
  'Pick a project and try it in your browser. To run the same example yourself, follow the setup steps and compare your output with mine.',
  '挑一個專案，直接在網頁上試。想在自己的電腦上重跑，也可以跟著安裝步驟操作，比對我們的執行結果。',
)

function command(l: Lang, text: string) {
  const t = switchLang(l)
  return `<div class="run-command">
  <code>${esc(text).replace(/--[a-z]+/g, '<span>$&</span>')}</code>
  <button data-copy hidden aria-label="${t('Copy command', '複製指令')}" title="${t('Copy command', '複製指令')}">${icon('copy')}${icon('check')}</button>
  <span class="copy-report" role="status"></span>
 </div>`
}

function setup(l: Lang, project: CodeProject) {
  const t = switchLang(l)
  const git = repository[project.id]
  const folder = git.split('/').at(-1)!
  const node = project.id === 'line'
  const install = node
    ? 'npm ci\nnpm run build'
    : project.packages
      ? 'python -m pip install ' + project.packages
      : ''
  return `<details class="run-setup">
   <summary>${icon('plus')}${t('Set up on your computer', '在電腦上執行')}</summary>
   <div class="setup-steps">
    <div>
     <h3>${t('Get the code', '取得程式')}</h3>
     <p>${t('With Git and ', '準備好 Git 和 ')}${esc(project.needs.split(' · ')[0])}${t(' installed, open a terminal in a new folder.', ' 後，在空白資料夾開啟終端機。')}</p>
     ${command(l, 'git clone ' + git + '.git\ncd ' + folder)}
     <p>${t('Or download the ZIP from GitHub, extract it and open the folder in your terminal.', '也可以在 GitHub 下載 ZIP，解壓縮後，從終端機進入該資料夾。')}</p>
    </div>
    <div>
    ${
      install
        ? `<h3>${node ? t('Install and build', '安裝及建置') : t('Install packages', '安裝套件')}</h3>
      ${
        node
          ? `<p>${t('Use a fresh checkout. This installs the pinned TypeScript compiler and builds the simulator.', '在剛下載的專案中安裝指定版本的 TypeScript，並建置模擬器。')}</p>`
          : `<p>${t('Use a new Python environment for this project. If your system calls Python 3 ', '替這個專案建立新的 Python 環境。如果系統的 Python 3 指令是 ')}<code>python3</code>${t(', use that name in this first command.', '，第一個指令請改用這個名稱。')}</p>
        ${command(l, 'python -m venv .venv')}
        <p>${t('Activate it with', '接著啟用環境，PowerShell 請執行')} <code>.\\.venv\\Scripts\\Activate.ps1</code> ${t('in PowerShell or', '，macOS 或 Linux 請執行')} <code>source .venv/bin/activate</code>${t(' on macOS or Linux.', '。')}</p>`
      }
       ${command(l, install)}
      ${project.id === 'dpasa' ? `<p>${t('These packages cover the optimizer tests. The repository lists the rest for the full benchmarks.', '上面的套件足以執行最佳化演算法的測試。完整實驗的其他套件列在 GitHub。')}</p>` : ''}
      ${project.id === 'digits' ? `<p>${t('The examples use the included model. To train a new one, follow the guide in the repository.', '範例使用專案附的模型。想重新訓練，請參閱 GitHub 的實驗步驟。')}</p>` : ''}
      `
        : ''
    }
      <h3>${t('Check the setup', '確認安裝成功')}</h3>
      ${!install ? `<p>${t('This project uses only the Python standard library. No packages or API key are needed.', '只用 Python 標準函式庫，不需要額外套件或 API 金鑰。')}</p>` : ''}
      ${command(l, project.test)}
      <p>${t('Once the tests pass, run the example above from this same folder.', '測試通過後，在同一個資料夾執行上面的範例。')}</p>
    </div>
   </div>
 </details>`
}

function projectSection(l: Lang, project: CodeProject) {
  const t = switchLang(l)
  const { id, slug, title, needs, file, cases } = project
  const stop = station(project)
  const link = repository[id]
  const route = url(l, slug)
  return `<section id="${id}" class="run-project" aria-labelledby="name-${id}">
  <div class="run-intro">
   <a href="${route}" class="run-origin">${icon('tram')} ${stop.code} <span>${esc(stop.project.title[l])}</span>${icon('arrow')}</a>
   <h2 id="name-${id}">${esc(title[l])}</h2>
   <p>${esc(project.about[l])}</p>
   <div class="run-links">
    ${outside(readme(l, id), 'GitHub')}
    ${outside(link + '/blob/main/' + file, esc(file.split('/').at(-1)!))}
   </div>
  </div>
  <div class="run-terminal">
   <fieldset data-run-options="${id}">
    <legend class="sr">${t('Choose an example for ', '選擇範例 · ')}${esc(title[l])}</legend>
    <div class="run-switch">
     ${cases
       .map(
         (
           demo,
           i,
         ) => `<input class="sr" type="radio" name="case-${id}" id="case-${id}-${i}" value="${i}" ${i ? '' : 'checked'}><label for="case-${id}-${i}">${esc(demo.option[l])}</label>
       <div class="run-example">
        <div class="run-display">
          <div class="run-runtime">${icon('code')}${esc(needs)}</div>
          ${command(l, demo.command)}
          <div class="run-output">
            <span>${id === 'benchmark' ? t('Replies · Content · Strict · Gap', '回答次數・內容正確・全部通過・差距') : t('Look for', '預期輸出')}</span>
            <samp>${esc(demo.result)}</samp>
          </div>
        </div>
        <p>${esc(demo.note[l])}</p>
        <a class="run-demo" href="${esc(route + demo.route)}">${icon('play')}${esc((demo.open ?? project.open)[l])}</a>
       </div>`,
       )
       .join('')}
    </div>
   </fieldset>
  </div>
  ${setup(l, project)}
 </section>`
}

export function codePage(l: Lang) {
  const t = switchLang(l)
  return `<article class="code-page">
  <header class="code-cover wrap">
   <div class="code-title">
     <h1>${codeTitle[l]}</h1>
     <p>${codeIntro[l]}</p>
   </div>
   ${monitor()}
   <div class="code-index">
    <ol class="code-contents">
     ${tours
       .map(
         (project) => `<li>
       <a href="#${project.id}">
        <span class="mono">${station(project).code}</span>
        <strong>${esc(station(project).project.title[l])}</strong>
        <span>${project.id === 'line' ? 'TypeScript' : 'Python'}</span>
        ${icon('down')}
       </a></li>`,
       )
       .join('')}
    </ol>
    ${projectDownload(l)}
   </div>
  </header>
  <div class="paper">
   <div class="wrap">${tours.map((project) => projectSection(l, project)).join('')}</div>
  </div>
  <section id="site" class="wrap site-source">
   <div>
     <h2>${t('The site itself', '這個網站')}</h2>
     <p>${t('I built the Taipei tram in Three.js. The computer above is a second view of the one at the first mountain stop. Its screen uses the same pen strokes as the digit reader.', '我用 Three.js 做了臺北電車。頁首的電腦是山城線第一站那臺電腦的另一個角度。螢幕上的數字也沿用手寫辨識器的範例筆畫。')}</p>
     <div class="run-links">
      ${outside(profile.github + '/fantasyxv.github.io', t('Website code', '網站程式碼'))}
      <a href="${root(l)}#index">${t('All projects', '全部作品')}${icon('arrow')}</a>
     </div>
   </div>
   <a class="stop-jump" href="${root(l) + station({ slug: 'digits' }).href}">
    <img loading="lazy" src="${station({ slug: 'digits' }).view}" width="1296" height="944" alt="">
    <span>${icon('tram')}${t('Visit the computer by tram', '搭電車去電算室')}${icon('arrow')}</span>
   </a>
  </section>
 </article>`
}
