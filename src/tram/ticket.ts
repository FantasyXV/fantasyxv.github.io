import { profile, type Lang } from '../../content/profile.ts'
import { switchLang } from '../html.ts'
import { read, type view } from './view.ts'
import { itinerary, outcome, title } from './route.ts'

const paper = '#ffeaca'
const ink = '#162e40'
const copper = '#ae502c'
const sky = '#213954'
const stampColors = ['#ac392c', '#225e6a', '#a0401c', '#1a5176', '#a33247']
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
  const names = itinerary(l)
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
  d.fillStyle = '#f1bf85'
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
  text('KT   /   TAIPEI  •  TAIWAN', 89, 112, '800 31px ' + body, copper)
  text(title(l), 83, 251, '540 105px ' + book, ink, 'left', 622)
  text(title(l === 'en' ? 'zh' : 'en'), 90, 332, '500 61px ' + book, copper)
  text('Kuan-Ting Lu   /   呂冠廷', 90, 405, '600 36px ' + body)
  line(52, 451, 1296, 451)
  const paths = [
    'M-16 -30A16 16 0 0 1 16 -30V-1A16 16 0 0 1 -16 -1Z M-33 -8A33 33 0 0 0 33 -8M0 25V42M-19 42H19 M-15 -23H-6 M-15 -11H-6 M7 -23H15 M7 -11H15',
    'M-47 7H28A16 16 0 1 1 28 39H-37A16 16 0 1 1 -37 7H-23V-35H21V7M0 -34V-20 M-32 23H-30 M-1 23H1M29 23H31',
    'M-40 41H16M-30 41V27Q-30 10 -12 10T6 27V41 M-20 10L-32 -25L-17 -34L19 -16L14 -3L-9 -13L-4 10M24 -7V6L13 19L20 30M24 6L37 19L31 29',
    'M-39 29V-37H28M39 38H-23V-17H12V12H-23 M39 -18V38 M-9 38V27 M6 38V27 M21 38V27 M-39 13H-33M-39 -4H-33M-39 -19H-33',
    'M-41 34V-9L-7 -41L27 -10V35H-41ZM-16 34V4H3V34 M20 -21L28 -31L48 -10V35H28M-28 -5H-23 M6 -5H11',
  ]
  choices.forEach((value, i) => {
    const x = 177 + 248 * i
    const active = value >= 0
    const color = active ? stampColors[i] : '#917d68'
    d.save()
    d.translate(x, 582)
    d.rotate([-0.137, 0.061, -0.084, 0.142, -0.159][i])
    if (active) {
      circle(0, 0, 87, color, 7)
      circle(0, 0, 77, color, 2)
      for (let k = 0; k < 28; k++) {
        d.rotate(Math.PI / 14)
        line(-2, 66, 2, 66, color, 3)
      }
      d.strokeStyle = color
      d.lineCap = 'round'
      d.lineJoin = 'round'
      d.lineWidth = 8
      d.stroke(new Path2D(paths[i]))
    } else {
      d.setLineDash([11, 12])
      circle(0, 0, 79, '#c3946d', 3)
      text('0' + (i + 1), 0, 18, '600 54px ' + body, '#ac8664', 'center')
    }
    d.restore()
    text(names[i].name, x, 732, '760 35px ' + body, ink, 'center', 217)
    text(active ? outcome(l, i, value).mark : '—', x, 788, '650 29px ' + body, color, 'center', 232)
  })
  d.save()
  d.setLineDash([12, 11])
  line(1348, 12, 1348, h - 12, copper, 3)
  d.restore()
  d.save()
  d.translate(1455, 431)
  d.rotate(-Math.PI / 2)
  text('FANTASYXV.GITHUB.IO', -347, 13, '740 34px ' + body, ink)
  text('0' + n + ' / 05', 351, 14, '725 49px ' + body, copper, 'right')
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
  const route = itinerary(l)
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
  save.onclick = () => download(canvas, 'Taipei-Loop-ticket', denied)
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
    ctx.fillText(title(l) + '   /   ' + profile.name[l], w * 0.034, h * 0.951, w * 0.779)
    download(picture, 'Taipei-Loop', () => {
      read('[data-announce]').textContent = error
    })
  }
  return async () => {
    stop()
    const marked = choices.flatMap((k, i) => (k < 0 ? [] : [route[i].name + ' · ' + route[i].options[k]]))
    const all = marked.length === 5
    canvas.setAttribute('aria-label', title(l) + ' · ' + marked.length + '/5 · ' + marked.join(', '))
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
    town.src = '/images/rail/taipei.webp'
    try {
      await Promise.all([town.decode(), document.fonts.ready])
      printTicket(canvas, l, choices, town)
      save.disabled = canvas.hidden = false
    } catch (e) {
      console.warn('Ticket could not be printed', e)
      denied()
    }
  }
}
