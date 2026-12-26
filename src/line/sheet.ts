import { profile, type Lang } from '../../content/profile'
import { icon, switchLang, url } from '../html'
import { copyText, sharedPage, showCommand } from '../browser/copy'
import { localRun } from '../code/command'
import { frontView } from './elevations'
import { changedLine, journey, workshop, type Run } from './model'
import { stationName } from './labels'

// The chart, machine settings and printout all use the editor's current schedule.
// Only the reference line is rerun at the chosen batch size, in controller.ts.
export function showRunSheet(
  l: Lang,
  run: Run,
  reference: Run,
  query: string,
  csv: () => void,
  trace: (id: number) => void,
) {
  const t = switchLang(l)
  const name = stationName(l)
  const sec = (n: number) => n + t(' s', ' 秒')
  const { batch, feed, stations } = run.line
  const base =
    reference.line.stations === workshop.stations
      ? t('CNC workshop', '加工產線')
      : t('Factory floor', '量產工廠')
  const diff = reference.duration - run.duration
  const compare = changedLine(run, reference)
  const delta = diff > 0 ? t('earlier', '提早') : t('later', '延後')
  const change = !diff
    ? t('Same finish time', '完工時間相同')
    : t(`${sec(Math.abs(diff))} ${delta}`, `${delta} ${sec(Math.abs(diff))}`)
  const comparison = !compare
    ? t('Original line', '原始產線')
    : change + ' · ' + t('Original', '原始') + ' ' + sec(reference.duration)
  const step = Math.ceil(Math.max(reference.duration, run.duration) / 4)
  const pct = (s: number) => (s * 25) / step + '%'
  const scale = [0, 1, 2, 3, 4].map((i) => `<span>${i * step}</span>`).join('')
  const rows = run.parts
    .map((part, i) => {
      const { spans, waiting } = journey(part)
      const finish = reference.parts[i].done
      const bars = spans
        .map(
          (s) =>
            `<i class="${s.waiting ? 'idle' : 'working'}" style="left:${pct(s.start)};width:${pct(s.end - s.start)}"></i>`,
        )
        .join('')
      const original = compare ? t(`Original finish ${sec(finish)}.`, `原本在 ${sec(finish)} 完工。`) : ''
      return `<button type="button" class="part-row" data-follow="${part.id}">
      <b>U${part.id}</b>
      <span class="time-ruler">${bars}${compare ? `<i class="original-exit" style="left:${pct(finish)}"></i>` : ''}</span>
      <span class="sr">${t('Wait', '等待')}</span><span>${waiting}</span>
      <span class="sr">${t('seconds. Finish at', '秒，於')}</span><b>${part.done}</b>
      <span class="sr">${t('seconds.', '秒完工。')} ${original}
        ${t(`Entry ${sec(part.enter)}. Follow this part.`, `在 ${sec(part.enter)} 進站。追蹤零件。`)}</span>
      ${icon('arrow')}
    </button>`
    })
    .join('')
  const stationsList = stations
    .map((s, i) => {
      const value =
        s.kind === 'buffer'
          ? t(`${s.value} ${s.value === 1 ? 'slot' : 'slots'}`, `${s.value} 格`)
          : s.kind === 'conveyor'
            ? `${s.sections} × ${sec(s.value)}`
            : sec(s.value)
      return `<li>${frontView(s.kind, 0)}<b>${name(s, i)}</b><span>${value}</span></li>`
    })
    .join('')
  const sheet = document.createElement('dialog')
  sheet.className = 'run-sheet paper'
  sheet.setAttribute('aria-labelledby', 'sheet-title')
  sheet.innerHTML = `<div class="sheet-tools">
    <button type="button" data-table>${icon('download')} CSV</button>
    <button type="button" data-print>${icon('print')} ${t('Print / PDF', '列印 / PDF')}</button>
    <button type="button" data-close aria-label="${t('Close run sheet', '關閉模擬報表')}" autofocus>${icon('close')}</button>
  </div>
  <div class="sheet-content">
    <div class="sheet-title"><span>${t('Digital Twin Factory', '數位分身工廠')}</span>
    <span>${t('Simulation', '模擬報表')}</span></div>
    <div class="sheet-heading">
      <div><h3 id="sheet-title">${base}</h3>
      <p>${t(`${batch} ${batch === 1 ? 'part' : 'parts'} · Feed interval ${sec(feed)}`, `${batch} 件 · 進料間隔 ${sec(feed)}`)}</p></div>
      <div><strong>${sec(run.duration)}</strong>
        <p>${comparison}</p>
      </div>
    </div>
    <div class="sheet-key">
      <span class="working">${t('Working', '運作')}</span>
      <span class="idle">${t('Waiting', '等待')}</span>
      ${compare ? `<span class="original-exit">${t('Original finish', '原完工時間')}</span>` : ''}
      <span>${t('Seconds', '單位為秒')}</span>
    </div>
    <div class="sheet-scale">
      <span>${t('Part', '零件')}</span><div>${scale}</div>
      <span>${t('Wait', '等待')}</span><span>${t('Finish', '完工')}</span>
    </div>
    <div class="sheet-rows">${rows}</div>
    <p class="sheet-hint">${t('Select a part to see its first wait. If it never waits, you’ll see it enter the line.', '點選零件，查看第一次等待的位置。若全程順暢，則從進站時開始。')}</p>
    <ol class="sheet-stations">${stationsList}</ol>
    ${localRun(l, 'line', t('Replay this line with Node.js', '用 Node.js 重現這條產線'), t('In the simulator folder, run this to check the selected part and time. The simulator reads the settings in the link offline.', '在模擬器資料夾裡執行，查看選取的零件與時間。程式會離線讀取連結中的設定。'))}
    <div class="sheet-credit"><span>${profile.name[l]} · ${new URL(profile.site).host}</span><a>${t('Reopen this simulation', '重新開啟這次模擬')} ↗</a></div>
  </div>`
  sheet.querySelector<HTMLAnchorElement>('.sheet-credit a')!.href = sharedPage().href + query + '#demo'
  const replay = profile.site + url(l, 'digital-twin-factory') + query + '#demo'
  showCommand(
    sheet.querySelector<HTMLElement>('[data-rerun=line]')!,
    `node tools/flow.mjs --from "${replay}"`,
  )
  copyText(t, sheet)
  sheet.querySelector<HTMLButtonElement>('[data-print]')!.onclick = () => window.print()
  sheet.querySelector<HTMLButtonElement>('[data-table]')!.onclick = csv
  sheet.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => sheet.close()
  sheet.querySelector<HTMLElement>('.sheet-rows')!.onclick = (event) => {
    const row = (event.target as Element).closest<HTMLButtonElement>('[data-follow]')
    if (!row) return
    sheet.close()
    trace(Number(row.dataset.follow))
  }
  sheet.onclose = () => sheet.remove()
  document.body.append(sheet)
  sheet.showModal()
}
