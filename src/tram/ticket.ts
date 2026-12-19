import { profile, type Lang } from '../../content/profile.ts'
import { switchLang } from '../html.ts'
import { read, type view } from './view.ts'
import { line as currentLine, trainStops, choices as options } from './platform'
import { lines, routes, stillsFor, type Line } from './lines'
import { recall } from './punch'
import { stamp, stampColors, postcard } from './stamps'

const paper = '#ffeaca'
const ink = '#162e40'
const copper = '#ae502c'
const sky = '#213954'
const book = 'Newsreader, "TC Ming", "TC Titles", "TC Text", serif'
const body = 'Manrope, "TC Pinyin", "TC Text", sans-serif'

function download(canvas: HTMLCanvasElement, name: string, onFail: () => void) {
  // Keep the download within the user's click. Idle encoding can take
  // several seconds while a movie or another canvas is rendering.
  const png = canvas.toDataURL('image/png')
  if (!png.startsWith('data:image/png')) return onFail()
  const anchor = document.createElement('a')
  anchor.href = png
  anchor.download = name + '.png'
  anchor.click()
}

// An illustrated transit ticket. Each stop gets its own hand-cut rubber stamp.
function printTicket(canvas: HTMLCanvasElement, l: Lang, choices: number[], town: HTMLImageElement) {
  const n = choices.filter((v) => v >= 0).length
  const names = trainStops(currentLine)
  const route = routes[currentLine]
  const accent = currentLine === 'taipei' ? copper : currentLine === 'harbor' ? '#12605f' : '#24513f'
  const tint = currentLine === 'taipei' ? '#f1bf85' : currentLine === 'harbor' ? '#89cece' : '#abce96'
  const d = canvas.getContext('2d')!
  const w = (canvas.width = 1580),
    h = (canvas.height = 886)
  function text(
    value: string,
    x: number,
    y: number,
    font: string,
    color = ink,
    align: CanvasTextAlign = 'left',
    max = 1400,
  ) {
    d.textAlign = align
    d.font = font
    d.fillStyle = color
    d.fillText(value, x, y, max)
  }
  function line(x: number, y: number, a: number, b: number, color = ink, weight = 2) {
    d.beginPath()
    d.moveTo(x, y)
    d.lineTo(a, b)
    d.lineWidth = weight
    d.strokeStyle = color
    d.stroke()
  }
  function circle(x: number, y: number, r: number, c: string, width: number) {
    d.strokeStyle = c
    d.lineWidth = width
    d.beginPath()
    d.arc(x, y, r, 0, Math.PI * 2)
    d.stroke()
  }
  d.fillStyle = paper
  d.fillRect(0, 0, w, h)
  d.fillStyle = tint
  d.fillRect(1348, 0, 237, h)
  d.save()
  d.beginPath()
  d.rect(44, 44, 1264, 406)
  d.clip()
  for (let x = -60; x < 1150; x += 18) line(x, 0, x + 415, 450, '#f9dbb4', 2)
  d.fillStyle = paper
  d.fillRect(49, 51, 616, 362)
  for (let r = 114; r < 377; r += 13) circle(994, 297, r, '#daa578', 1.5)
  d.restore()
  d.strokeStyle = ink
  d.lineWidth = 4
  d.strokeRect(39, 35, 1270, 816)
  d.lineWidth = 1.5
  d.strokeRect(51, 47, 1246, 792)
  d.strokeRect(1381, 47, 148, 792)
  d.drawImage(town, 712, 19, 538, 436)
  text('KT   /   ' + route.code + '   •   TAIWAN', 89, 112, '800 31px ' + body, accent)
  text(
    route.name[l],
    83,
    251,
    (l === 'en' && currentLine === 'mountain' ? '540 94px ' : '540 105px ') + book,
    ink,
    'left',
    622,
  )
  text(route.name[l === 'en' ? 'zh' : 'en'], 90, 332, '500 61px ' + book, accent)
  text('Kuan-Ting Lu   /   呂冠廷', 90, 405, '600 36px ' + body)
  line(52, 451, 1296, 451)

  choices.forEach((value, i) => {
    const x = 177 + 248 * i
    const active = value >= 0
    const color = active ? stampColors[i] : '#917d68'
    d.save()
    d.translate(x, 582)
    d.rotate([-0.137, 0.061, -0.084, 0.142, -0.159][i])
    if (active) {
      stamp(d, currentLine, i)
    } else {
      d.setLineDash([11, 12])
      circle(0, 0, 79, '#c3946d', 3)
      text('0' + (i + 1), 0, 18, '600 54px ' + body, '#ac8664', 'center')
    }
    d.restore()
    text(names[i].dataset.name!, x, 732, '760 35px ' + body, ink, 'center', 217)
    text(active ? options[i][value].dataset.mark! : '—', x, 788, '650 29px ' + body, color, 'center', 232)
  })
  d.save()
  d.setLineDash([12, 11])
  line(1348, 12, 1348, h - 12, copper, 3)
  d.restore()
  d.save()
  d.translate(1455, 431)
  d.rotate(-Math.PI / 2)
  text('FANTASYXV.GITHUB.IO', -347, 13, '740 34px ' + body, ink)
  text('0' + n + ' / 05', 351, 14, '725 49px ' + body, accent, 'right')
  line(93, -45, 93, 45, ink, 2)
  d.restore()
  d.globalCompositeOperation = 'destination-out'
  for (const x of [0, 1348, w])
    for (const y of [0, h]) {
      d.beginPath()
      d.arc(x, y, 32, 0, 2 * Math.PI)
      d.fill()
    }
  for (const x of [0, w])
    for (let y = 61; y < h - 40; y += 39) {
      d.beginPath()
      d.arc(x, y, 9, 0, 2 * Math.PI)
      d.fill()
    }
  d.globalCompositeOperation = 'source-over'
}

export function ticket(
  l: Lang,
  model: ReturnType<typeof view>,
  choices: number[],
  shareLink: () => URL,
  stop: () => void,
) {
  const t = switchLang(l)
  const pass = read<HTMLDialogElement>('.ticket-window')
  const canvas = read<HTMLCanvasElement>('.ticket-window canvas')
  const save = read<HTMLButtonElement>('[data-save]')
  const hint = read('.save-note')
  const desc = read('.pass-summary')
  const route = trainStops(currentLine)
  const fileName = (key: Line) => routes[key].name.en.replace(' ', '-')
  const souvenir = read<HTMLButtonElement>('[data-souvenir]')
  const set = read('.pass-book')
  const error = t(
    'Image unavailable. Reopen the ticket to try again.',
    '無法產生圖片，請重新開啟車票再試一次。',
  )
  const town = new Image()
  function denied() {
    hint.textContent = error
  }
  read('[data-close]').onclick = () => pass.close()
  pass.onclick = (e) => {
    if (e.target !== pass) return
    const b = pass.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) pass.close()
  }
  save.onclick = () => download(canvas, fileName(currentLine) + '-ticket', denied)
  let full: HTMLCanvasElement | undefined
  souvenir.onclick = () => {
    if (full) download(full, 'Kuan-Ting-Lu-15-stops', denied)
  }
  read('[data-share]').onclick = async () => {
    const link = shareLink().href
    try {
      await navigator.clipboard.writeText(link)
      hint.textContent = t('Link copied with your choices.', '已複製連結，包含你的選擇。')
    } catch {
      const field = document.createElement('input')
      field.value = link
      field.readOnly = true
      field.setAttribute('aria-label', t('Copy this link', '複製這個連結'))
      hint.replaceChildren(field)
      field.select()
    }
  }
  read('[data-photo]').onclick = () => {
    const picture = document.createElement('canvas')
    if (!model.capture(picture)) return
    const w = picture.width,
      h = picture.height
    const ctx = picture.getContext('2d')!
    const wash = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.72)
    wash.addColorStop(0, model.night() ? '#28456a' : '#76443e')
    wash.addColorStop(0.86, ink)
    wash.addColorStop(1, sky)
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = paper
    ctx.font = '650 ' + Math.max(13, Math.round(Math.min(w, h) * 0.029)) + 'px ' + body
    ctx.shadowColor = ink
    ctx.shadowBlur = 5
    ctx.fillText(routes[model.route()].name[l] + '   /   ' + profile.name[l], w * 0.034, h * 0.951, w * 0.779)
    download(picture, fileName(model.route()), () => {
      read('[data-announce]').textContent = error
    })
  }
  return async () => {
    stop()
    const marked = choices.flatMap((k, i) =>
      k < 0 ? [] : [route[i].dataset.name + ' · ' + options[i][k].getAttribute('aria-label')],
    )
    const all = marked.length === 5
    canvas.setAttribute(
      'aria-label',
      routes[currentLine].name[l] + ' · ' + marked.length + '/5 · ' + marked.join(', '),
    )
    desc.textContent = all
      ? t(
          'All five stations. Your route through my projects is on the ticket.',
          '五站都到了，這張車票記下了你沿途的選擇。',
        )
      : t(
          'Try an experiment at each stop to collect its stamp. Your choices stay in this tab unless you share the link.',
          '每站試一次就能集章。選擇會留在這個分頁，你也能複製連結分享。',
        )
    hint.textContent = ''
    save.disabled = canvas.hidden = true
    pass.showModal()
    town.src = stillsFor(currentLine) + currentLine + '.webp'
    const receipts = lines.map((k) => (k === currentLine ? choices : recall(k)))
    const counts = receipts.map((entry) => entry.filter((n) => n >= 0).length)
    set.hidden = false
    set.querySelectorAll('b').forEach((el, i) => (el.textContent = counts[i] + '/5'))
    souvenir.hidden = true
    try {
      await Promise.all([town.decode(), document.fonts.ready])
      printTicket(canvas, l, choices, town)
      save.disabled = canvas.hidden = false
      if (counts.every((n) => n === 5)) {
        full ??= await postcard(l)
        souvenir.hidden = false
      }
    } catch (e) {
      console.warn('Ticket could not be printed', e)
      denied()
    }
  }
}
