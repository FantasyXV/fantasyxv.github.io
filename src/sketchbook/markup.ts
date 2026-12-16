import { type Lang } from '../../content/profile'
import { experiments, lampSteps } from '../../content/experiments'
import { trips } from '../../content/route-map'
import { photo } from '../extras'
import { icon, switchLang } from '../html'
import { emblem, lamp } from './illustrations'
import { bus, busLimit } from './lens'

function street(l: Lang) {
  const t = switchLang(l)
  return `<div class="sketch-art street">
    <img width="880" height="460" loading="lazy" src="/images/junction.svg" alt="${t('Overhead illustration of a bus at an intersection, projected through a fisheye lens.', '俯視路口的示意圖，公車經過魚眼鏡頭下方。')}">
    <svg viewBox="-440 -230 880 460" aria-hidden="true"><g data-bus>${bus(0)}</g></svg>
  </div>
  <div class="sketch-controls drive">
   <label for="car-position">${t('Move bus', '移動公車')}</label>
   <input type="range" min="-${busLimit}" max="${busLimit}" value="0" id="car-position" aria-describedby="bus-value">
   <span id="bus-value">${t('Width', '影像寬度')} <b data-bus-width>100%</b></span>
  </div>`
}

function camera(l: Lang) {
  const t = switchLang(l),
    p = experiments[1]
  return `<div class="sketch-art wiring" data-detail="0">
    ${photo(p.image, p.alt[l], 'hardware', l)}
    <div class="detail-view" aria-hidden="true">
     <div class="detail-lens"></div>
    </div>
   </div>
   <div class="sketch-controls" role="group" aria-label="${t('Inspect the prototype', '原型局部放大')}">
    ${[t('Camera', '攝影機'), 'Pi 5', t('LEDs', 'LED 燈')].map((label, i) => `<button data-board-part="${i}" aria-pressed="${i === 0}">${label}</button>`).join('')}
   </div>`
}

function instructions(l: Lang) {
  const t = switchLang(l)
  return `<div class="sketch-art blueprint" data-assembly="0">
    ${lamp}
    <div aria-live="polite">${lampSteps
      .map(
        (s, i) => `<dl data-draft="${i}" ${i === 0 ? '' : 'hidden'}>
      <dt>${t('Parts list', '物料清單')}</dt><dd>${s.material[l]}</dd>
      <dt>${t('Process sheet', '製程表')}</dt><dd>${s.process[l]}</dd>
      <dt>${i === 1 ? t('For review', '待工程師確認') : t('Draft step', '作業草稿')}</dt>
      <dd>${s.draft[l]}</dd>
    </dl>`,
      )
      .join('')}</div>
  </div>
  <div class="sketch-controls" role="group" aria-label="${t('Check a step', '核對步驟')}">
   ${lampSteps.map((s, i) => `<button data-assembly-part="${i}" aria-pressed="${i === 0}">${s.part[l]}</button>`).join('')}
  </div>`
}

function routeMap(l: Lang) {
  const t = switchLang(l)
  return `<div class="sketch-art route-map">
    <svg viewBox="-4 0 104 90" role="img" aria-label="${t('Ten routes from the same depot. Amber marks the current vehicle. Red rings mark late stops.', '十條路線從同一個配送中心出發，選取的路線為琥珀色，紅圈代表逾時停靠點。')}">
    <defs><pattern id="route-grid" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse"><circle r=".19" cx="1" cy="1" fill="var(--technical)"/></pattern></defs>
    <rect x="-4" y="0" width="104" height="90" fill="url(#route-grid)"/>
    ${trips
      .map(
        (trip, i) =>
          `<g data-route="${i}" class="${i === 0 ? 'selected' : ''}"><polyline points="${trip.points}" fill="none" stroke="currentColor" stroke-width=".45"/>${trip.points
            .split(' ')
            .slice(1, -1)
            .map((pair) => {
              const [x, y] = pair.split(',')
              return `<circle cx="${x}" cy="${y}" r=".76" fill="currentColor"/>`
            })
            .join('')}</g>`,
      )
      .join('')}
    <rect x="38.5" y="38.5" width="3" height="3" fill="var(--lit)"/>
    </svg>
    <div><div class="choose-route"><button data-step="-1" aria-label="${t('Previous vehicle', '上一輛車')}">${icon('left')}</button>
     <strong>${t('Truck', '車輛')} 1 / ${trips.length}</strong><button data-step="1" aria-label="${t('Next vehicle', '下一輛車')}">${icon('arrow')}</button></div>
     <dl aria-live="polite" aria-atomic="true">${[t('Late stops', '逾時'), t('Load', '載重'), t('Distance', '距離'), t('Return', '回程')].map((s, i) => `<div><dt>${s}</dt><dd>${['0 / ' + trips[0].margin.length, trips[0].load + ' / 200', trips[0].distance.toFixed(2), t('On time', '準時')][i]}</dd></div>`).join('')}</dl>
    </div>
  </div>
  <div class="sketch-controls drive">
    <label for="dispatch">${t('Departure delay', '出發延遲')}</label>
    <input type="range" id="dispatch" min="0" max="50" value="0">
    <span><b data-delay>0</b> ${t('units', '時間單位')}</span>
  </div>`
}

export function sketchbook(l: Lang) {
  const t = switchLang(l)
  const pictures = { traffic: street, camera, draft: instructions, routes: routeMap }
  return `<section class="archive paper" id="experiments">
    <div class="wrap more" role="group" aria-labelledby="study-label">
    <h2 id="study-label">${t('Side projects', '其他實作')}</h2>
    ${experiments
      .map(
        (p, i) => `
      <label class="study-tab" for="show-${p.id}">
        <input type="radio" name="sketch" value="${p.id}" id="show-${p.id}" aria-controls="study-${p.id}" ${i === 0 ? 'checked' : ''}>
        ${emblem(p.id)}
        <span><span class="study-name">${p.title[l]}</span><span class="tab-name">${p.tab[l]}</span><span class="study-field">${p.field[l]}</span></span>
        ${icon('arrow')}
      </label>
      <div class="study-plate" id="study-${p.id}" role="group" aria-label="${p.title[l]}">
        ${pictures[p.id](l)}
        <h3>${p.title[l]}</h3>
        <p>${p.text[l]}</p>
      </div>`,
      )
      .join('')}
    </div>
  </section>`
}
