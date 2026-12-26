import type { StationOptions } from '../studies/boot'
import { icon, switchLang } from '../html'
import { demoLink } from '../browser/demo-link'
import { captions, observe, pose } from './response'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const choices = [...root.querySelectorAll<HTMLButtonElement>('[data-visit]')]
  const swap = root.querySelector<HTMLInputElement>('[data-wrong]')!
  const action = root.querySelector<HTMLButtonElement>('[data-cam-play]')!
  const range = root.querySelector<HTMLInputElement>('[data-cam-head]')!
  const player = root.querySelector<HTMLElement>('.cam-pic')!
  const mark = player.querySelector('[data-frame]')!
  const label = mark.querySelector('[data-identify]')!
  const walker = player.querySelector('[data-hiker]')!
  const arm = walker.querySelector('[data-walker-arm]')!
  const body = walker.querySelector('[data-coat]')!
  const legs = [...walker.querySelectorAll('[data-leg]')]
  const board = [...root.querySelectorAll<HTMLElement>('.machine-led dd b')]
  const lamp = root.querySelector<HTMLElement>('[data-led]')!
  const time = root.querySelector('[data-cam-read]')!
  const reason = root.querySelector('[data-response]')!
  let scene = initial
  let tick = 32
  let frame = 0,
    startTime = 0

  function show(progress = tick) {
    const state = observe(scene, tick, swap.checked)
    const { x } = observe(scene, progress, swap.checked)
    const point = `translate(${x} 317)`
    walker.setAttribute('transform', point)
    mark.setAttribute('transform', point)
    mark.setAttribute('visibility', state.detected ? 'visible' : 'hidden')
    label.textContent = state.tag
    if (scene !== 2) {
      const move = pose(x)
      legs.forEach((leg, i) => leg.setAttribute('d', move.legs[i]))
      arm.setAttribute('transform', `rotate(${move.arm} -14 -115)`)
      body.setAttribute('transform', `translate(0 ${move.body})`)
    }
    const data = captions(l, state, tick)
    board.forEach((b, i) => {
      if (b.textContent !== data[i]) b.textContent = data[i]
      b.parentElement!.toggleAttribute(
        'data-active',
        [state.detected, state.led, state.mail, state.greeting][i],
      )
    })
    lamp.dataset.led = state.led ? 'on' : 'off'
    time.textContent = (tick / 10).toFixed(1) + ' s'
    range.value = String(tick)
    range.setAttribute('aria-valuetext', time.textContent)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    action.setAttribute('aria-label', t('Play scene', '播放情境'))
    action.innerHTML = icon('play')
  }
  function play(now: number) {
    const progress = Math.min(80, Math.max(0, (now - startTime) / 100))
    tick = Math.floor(progress)
    show(progress)
    if (tick === 80) stop()
    else frame = requestAnimationFrame(play)
  }

  function response() {
    reason.textContent =
      scene === 2
        ? t('No detection. All three outputs stay quiet.', '沒有偵測到人，三種輸出都保持待機。')
        : swap.checked
          ? scene === 0
            ? t('The camera mistakes me for a visitor. I get a false alert.', '系統把我當成訪客，造成誤報。')
            : t('The visitor gets my greeting. I miss the alert.', '訪客聽到給我的問候，我卻漏掉通知。')
          : scene === 0
            ? t(
                'My class triggers the greeting. No alert is sent.',
                '辨識到我的類別，播放問候錄音，不寄通知。',
              )
            : t(
                'One alert at 1.0 s. The light stays on until 6.0 s.',
                '第 1 秒寄出一封通知，提示燈到第 6 秒才熄滅。',
              )
    show()
  }
  function choose(i: number) {
    stop()
    scene = i
    resume = false
    tick = 32
    player.dataset.coatColor = String(i)
    swap.checked = false
    swap.disabled = i === 2
    choices.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    response()
    select(i)
  }
  choices.forEach((b, i) => (b.onclick = () => choose(i)))
  swap.onchange = () => {
    stop()
    response()
  }
  let resume = false
  range.oninput = () => {
    stop()
    tick = range.valueAsNumber
    resume = true
    show()
  }
  action.onclick = () => {
    if (frame) {
      stop()
      resume = true
      return
    }
    if (!resume || tick === 80) tick = 0
    startTime = performance.now() - tick * 100
    resume = false
    action.setAttribute('aria-label', t('Pause scene', '暫停情境'))
    action.innerHTML = icon('pause')
    frame = requestAnimationFrame(play)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      stop()
      resume = true
    }
  })
  choose(initial)
  const params = new URLSearchParams(location.search)
  const head = params.get('at')
  if (head && /^([0-7]?[0-9]|80)$/.test(head)) {
    tick = Number(head)
    resume = true
  }
  swap.checked = scene !== 2 && params.get('wrong') === '1'
  response()
  demoLink(
    l,
    () => `?scene=${['home', 'visit', 'clear'][scene]}&at=${tick}&wrong=${Number(swap.checked)}`,
    false,
  )
}
