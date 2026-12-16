import { tones, perspectives } from '../../content/demos'
import { floorPlan, simulate, judge, tonePath, pitch } from '../models'
import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
export function attachDemo(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const read = (s: string) => el.querySelector<HTMLElement>(s)!
  const range = el.querySelector<HTMLInputElement>('[type=range]')!
  const status = el.querySelector('output')
  const select = (key: string, apply: (i: number) => void, first = 0) => {
    const buttons = el.querySelectorAll<HTMLButtonElement>(key)
    for (const [i, b] of buttons.entries())
      b.onclick = () => {
        buttons.forEach((other, j) => other.setAttribute('aria-pressed', String(j === i)))
        apply(i)
      }
    apply(first)
  }
  switch (el.dataset.demo) {
    case 'tones': {
      let current = 1,
        ctx: AudioContext | undefined,
        sound: OscillatorNode | undefined
      const marker = el.querySelector('circle[data-marker]')!
      const btn = el.querySelector<HTMLButtonElement>('[data-sound]')!
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      select(
        '[data-tone]',
        (i) => {
          sound?.stop()
          sound = undefined
          current = i
          const tone = tones[i]
          read('[data-han]').textContent = tone.han
          read('[data-meaning]').textContent = tone.gloss[l]
          read('.chosen').setAttribute('d', tonePath(tone.hz))
          marker.setAttribute('cx', '12')
          marker.setAttribute('cy', String(232 - 0.8 * tone.hz[0]))
          read('[data-tone-result]').textContent =
            tone.shape[l] +
            (i === 2 ? t(' · Matches mǎ', ' · 與「馬」相同') : t(' · Try mǎ', ' · 試試「馬」'))
        },
        1,
      )
      btn.onclick = async () => {
        try {
          ctx ??= new AudioContext()
          await ctx.resume()
          sound?.stop()
          const wave = ctx.createOscillator(),
            gain = ctx.createGain(),
            start = ctx.currentTime,
            duration = 0.95
          sound = wave
          const data = tones[current].hz
          wave.setPeriodicWave(
            ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.24, 0.12, 0.04])),
          )
          wave.frequency.setValueCurveAtTime(
            Float32Array.from({ length: 101 }, (_, i) => pitch(data, i / 100)),
            start,
            duration,
          )
          gain.gain
            .setValueAtTime(0, start)
            .linearRampToValueAtTime(0.105, start + 0.045)
            .setValueAtTime(0.105, start + duration - 0.08)
            .linearRampToValueAtTime(0, start + duration)
          wave.connect(gain).connect(ctx.destination)
          wave.start(start)
          wave.stop(start + duration)
          function step() {
            if (sound !== wave) return
            const u = Math.min(1, (ctx!.currentTime - start) / duration)
            marker.setAttribute('cx', String(12 + 360 * u))
            marker.setAttribute('cy', String(232 - 0.8 * pitch(data, u)))
            if (u < 1) requestAnimationFrame(step)
          }
          if (!reduced.matches) step()
        } catch {
          read('[data-tone-result]').textContent = t(
            'Audio unavailable. Follow the solid line.',
            '裝置無法播放音訊，請看實線。',
          )
        }
      }
      break
    }
    case 'robot': {
      const svg = el.querySelector<SVGSVGElement>('.target')!
      const verdicts = el.querySelectorAll('.verdict b')
      const update = () => {
        const x = range.valueAsNumber
        status!.textContent = (x > 0 ? '+' : '') + x + ' mm'
        read('[data-block]').setAttribute('transform', `translate(${300 + x * 3} 121)`)
        judge(x).forEach((v, i) => {
          verdicts[i].textContent = v ? t('Yes', '是') : t('No', '否')
          verdicts[i].classList.toggle('yes', v)
        })
      }
      function drag(e: PointerEvent) {
        const rect = svg.getBoundingClientRect()
        range.value = String(Math.round(((e.clientX - rect.left) / rect.width - 0.5) * 200))
        update()
      }
      svg.onpointerdown = (e) => {
        svg.setPointerCapture(e.pointerId)
        drag(e)
      }
      svg.onpointermove = (e) => {
        if (svg.hasPointerCapture(e.pointerId)) drag(e)
      }
      range.oninput = update
      update()
      break
    }
    case 'line': {
      const check = el.querySelector<HTMLInputElement>('[type=checkbox]')!
      const rows = el.querySelectorAll('[data-timeline]')
      const update = () => {
        const { spans, completed } = simulate(range.valueAsNumber, check.checked)
        status!.textContent = range.value + t(' s', ' 秒')
        rows.forEach((row, i) => {
          row.innerHTML = spans[i]
            .map(([a, b]) => `<rect x="${a * 5}" y="1" width="${(b - a) * 5 - 2}" height="32" rx="3"/>`)
            .join('')
          row.nextElementSibling!.textContent = String(completed[i])
        })
        const [s, , q] = completed
        read('[data-finished]').textContent = t(
          `${q} inspected · ${s - q} cut parts still in process`,
          `通過檢驗 ${q} 件 · 尚在製程中 ${s - q} 件`,
        )
      }
      range.oninput = check.onchange = update
      update()
      break
    }
    case 'plan': {
      const update = () => {
        const width = range.valueAsNumber
        const { banks, count, pass } = floorPlan(width)
        status!.textContent = width.toFixed(1) + ' m'
        const lane = read('[data-lane]')
        lane.setAttribute('x', String(300 - width * 24))
        lane.setAttribute('width', String(width * 48))
        const blocks = []
        for (const side of [-1, 1])
          for (let i = 0; i < banks; i++)
            for (let j = 0; j < 3; j++) {
              const x = 300 + side * (width * 24 + 48 + i * 96)
              blocks.push(
                `<g transform="translate(${x},${65 + j * 90})"><rect x="-47" y="-39" width="94" height="78" rx="4" fill="#294356" stroke="#a5c5db" stroke-width="2"/><rect x="-37" y="-28" width="50" height="56" fill="none" stroke="#8faabb"/><path d="M20 -19h18m-18 9h18m-18 9h18m-18 9h18m-18 9h18" stroke="#a5c5db" stroke-width="3"/></g>`,
              )
            }
        read('[data-machines]').innerHTML = blocks.join('')
        read('[data-plan]').textContent = t(
          `${count} machines · ${pass ? 'Aisle meets minimum' : 'Aisle too narrow'}`,
          `${count} 台機器 · ${pass ? '通道達到設定下限' : '通道過窄'}`,
        )
      }
      range.oninput = update
      update()
      break
    }
    case 'memory':
      select('[data-person]', (i) => {
        read('blockquote').textContent = '“' + perspectives[i].memory[l] + '”'
        read('[data-choice]').textContent = perspectives[i].action[l]
      })
  }
  el.hidden = false
}
