import { openStudy } from '../studies/boot'
import { codeExamples } from './code'
import { locale, t } from './frame'
import { setupRobot } from './motion'
import { attachDemo, connectFilm } from './demos'
import { revealScene } from './posters'
import { followTopic } from './topic'
followTopic()
const poster = document.querySelector('[data-run]')?.closest<HTMLElement>('.cover')
if (poster && !poster.classList.contains('cover-line')) revealScene(poster, locale)
const demo = document.querySelector<HTMLElement>('[data-demo]')
if (demo) attachDemo(demo, locale)
const film = document.querySelector<HTMLElement>('#film')
if (film) connectFilm(film)
const voiceLab = document.querySelector<HTMLElement>('.voice-lab')
if (voiceLab) {
  void import('../voice/controller')
    .then(({ startVoice }) => startVoice(voiceLab, locale))
    .catch((error) => {
      console.warn('Speech demos unavailable', error)
      const message = document.querySelector<HTMLElement>('.asr-status')!
      message.classList.remove('sr')
      message.textContent = t(
        'The audio examples could not load. Reload to retry.',
        '語音範例載入失敗，請重新整理頁面。',
      )
      voiceLab.querySelector('.listen-result')!.textContent = t(
        'The pitch exercise could not load. Reload to retry.',
        '音高練習載入失敗，請重新整理頁面。',
      )
    })
}
const bench = document.querySelector<HTMLElement>('.inspection')
if (bench) {
  void import('../reach/controller')
    .then(({ startBench }) => startBench(bench, locale))
    .catch((error) => {
      console.warn('Placement experiment unavailable', error)
      for (const node of bench.querySelectorAll<HTMLElement>('[inert]')) node.hidden = true
      bench.querySelector('[data-render-status]')!.textContent = t(
        'The placement experiment could not load. Reload to try again.',
        '放置實驗載入失敗，請重新整理頁面。',
      )
    })
}
const town = document.querySelector<HTMLElement>('.town-lab')
if (town) {
  void import('../town/controller')
    .then(({ startTown }) => startTown(town, locale))
    .catch((error) => {
      console.warn('Willow Town could not load', error)
      town.querySelector('.lab-credit')!.textContent = t(
        'The story could not load. Reload this page to try again.',
        '小鎮故事載入失敗，請重新整理頁面。',
      )
    })
}
const planEditor = document.querySelector<HTMLElement>('.plan-lab')
if (planEditor) {
  void import('../plan/controller')
    .then(({ startDrawing }) => startDrawing(planEditor, locale))
    .catch((error) => {
      console.warn('Layout editor unavailable', error)
      for (const node of planEditor.querySelectorAll<HTMLElement>('[inert]')) node.hidden = true
      planEditor.querySelector('.lab-credit')!.textContent = t(
        'The drawing editor could not load. Reload to retry.',
        '圖面編輯器載入失敗，請重新整理頁面。',
      )
    })
}
const lineEditor = document.querySelector<HTMLElement>('.line-lab')
if (lineEditor) {
  void import('../line/controller')
    .then(({ startLine }) => {
      const lang = locale
      startLine(lineEditor, lang)
      if (poster) revealScene(poster, lang)
    })
    .catch((error) => {
      console.warn('The editor failed to load', error)
      lineEditor.querySelector<HTMLElement>('.line-editor')!.hidden = true
      lineEditor.querySelector('.lab-credit')!.textContent = t(
        'The editor could not load. Reload this page or watch the recorded shift below.',
        '編輯器無法載入。請重新整理，或觀看下方的班次錄影。',
      )
    })
}
const viewport = document.querySelector<HTMLElement>('[data-arm]')
if (viewport) setupRobot(viewport, locale)
const study = document.querySelector<HTMLElement>('[data-study]')
if (study) void openStudy(study, locale)
const code = document.querySelector<HTMLElement>('.code-page')
if (code) codeExamples(code)
