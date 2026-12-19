import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { icon, switchLang } from '../html'
import { blueprint } from './blueprint'
import { inspection } from './inspection'
import { lanternScene } from './lanterns'
import { cart, metres } from '../plan/geometry'

// All four illustrations have a 2:1 crop. Keep artwork coordinates in a single
// 2,000 × 1,000 plane so the light falls on the same objects at any scale.
function studio() {
  const peaks = [
    [1054, 385, 95, 119],
    [1250, 377, 80, 84],
    [1445, 373, 106, 147],
    [1692, 366, 92, 101],
  ]
  return `<defs>
    <radialGradient id="cobalt"><stop stop-color="#33fcff" stop-opacity=".72"/><stop offset="1" stop-color="#00a4ec" stop-opacity="0"/></radialGradient>
    <radialGradient id="studio-grid"><stop stop-color="#083d57"/><stop offset="1" stop-color="#04142c"/></radialGradient>
    <linearGradient id="screen-sheen" x2=".6" y2="1"><stop stop-color="#5d9cc8" stop-opacity=".32"/><stop offset="1" stop-color="#0a3952" stop-opacity="0"/></linearGradient>
    <clipPath id="studio-panel"><path d="M914 162 1927 44 1872 590 887 634 885 485 878 483 876 395Z"/></clipPath>
    <pattern id="elevation" width="48" height="36" patternUnits="userSpaceOnUse">
       <path d="M0 36V0H48" stroke="#66c6e6" opacity=".16" fill="none" stroke-width="2"/>
    </pattern>
    <clipPath id="passed"><rect data-advance x="0" y="-90" width="0" height="180"/></clipPath>
  </defs>
  <g class="peaks">${peaks.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#cobalt)"/>`).join('')}</g>
  <g class="oscilloscope" clip-path="url(#studio-panel)">
    <rect x="864" y="40" width="1070" height="600" fill="url(#studio-grid)"/>
    <g transform="translate(1395 389) matrix(1 -.068 -.076 1 0 0)">
      <rect x="-555" y="-345" width="1120" height="685" fill="url(#elevation)"/>
      <path d="M-550 28H540" stroke="#66cde3" stroke-width="2" opacity=".5"/>
      <ellipse cx="0" cy="28" rx="470" ry="91" fill="url(#cobalt)" opacity=".55"/>
      <g transform="translate(-350 28)">
        <path id="sound-print" fill="none" stroke="currentColor" stroke-width="1.85" color="#35b9cc" opacity=".85"/>
        <g clip-path="url(#passed)"><path data-ink fill="none" stroke="#c6fffc" stroke-width="2.14"/></g>
        <g data-playhead><rect x="-1.25" y="-66" width="2.5" height="136" fill="#ffeead"/><circle cy="0" r="6" fill="#fff5d6"/></g>
      </g>
      <g class="dial-words" text-anchor="middle">
        <text x="0" y="-65" fill="#fff8e9"><tspan lang="zh-Hant" data-character></tspan><tspan dx="26" lang="zh-Latn" data-pronunciation></tspan><tspan dx="26" data-gloss fill="#96f5fd"></tspan></text>
      </g>
      <g data-word-ticks fill="#73ffff" transform="translate(-160 120)">
        ${peaks.map((_, i) => `<rect x="${i * 82}" y="0" width="64" height="8" rx="4" data-syllable="${i}"/>`).join('')}
      </g>
      <rect x="-555" y="-345" width="1120" height="685" fill="url(#screen-sheen)"/>
    </g>
  </g>`
}

export function illustration(demo: Project['demo']) {
  const ink =
    demo === 'tones'
      ? studio()
      : demo === 'plan'
        ? blueprint()
        : demo === 'line'
          ? inspection()
          : demo === 'memory'
            ? lanternScene()
            : ''
  if (!ink) return ''
  return `<svg aria-hidden="true" focusable="false" class="light-pass" viewBox="0 0 2000 1000" xmlns="http://www.w3.org/2000/svg">${ink}</svg>`
}
export function cue(l: Lang, demo: Project['demo']) {
  if (!demo) return ''
  const t = switchLang(l)
  const cues = {
    tones: [t('Play synthetic pair', '聽兩段合成語音'), icon('audio')],
    line: [t('Trace a part', '追蹤零件'), icon('expand')],
    plan: [t('Send a cart', '派車通行'), icon('trace')],
    memory: [t('Float a lantern', '放天燈'), icon('lantern')],
  }
  const [label, mark] = cues[demo]
  return `<button type="button" class="cue" data-cue="${demo}" hidden>
    <span class="cue-icon">${mark}</span><span class="cue-stop">${icon('stop')}</span>
    <span class="cue-label">${label}</span>
   </button>
   <span class="sr" role="status" data-report-cue></span>
   <span hidden data-scene-value>${demo === 'plan' ? t('Cart width · ', '搬運車寬度 · ') + metres(cart.width) : ''}</span>`
}
