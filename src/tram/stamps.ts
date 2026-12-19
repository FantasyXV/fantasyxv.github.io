import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { lines, routes, stillsFor, type Line } from './lines'
import { trainStops } from './platform'
import { stamps, stampColors } from './badges'
export { stampColors }

export function stamp(d: CanvasRenderingContext2D, line: Line, i: number) {
  d.save()
  d.lineCap = 'round'
  d.lineJoin = 'round'
  d.strokeStyle = stampColors[i]
  for (const [radius, weight] of [
    [87, 7],
    [77, 2],
  ]) {
    d.beginPath()
    d.lineWidth = weight
    d.arc(0, 0, radius, 0, Math.PI * 2)
    d.stroke()
  }
  d.lineWidth = 3
  d.setLineDash([3, (Math.PI * 132) / 28 - 3])
  d.beginPath()
  d.arc(0, 0, 66, 0, Math.PI * 2)
  d.stroke()
  d.setLineDash([])
  d.lineWidth = 7.2
  d.stroke(new Path2D(stamps[line][i]))
  d.restore()
}

export async function postcard(l: Lang) {
  const t = switchLang(l)
  const pictures = await Promise.all(
    lines.map(async (line) => {
      const img = new Image()
      img.src = stillsFor(line) + line + '.webp'
      await img.decode()
      return img
    }),
  )
  const canvas = document.createElement('canvas')
  const d = canvas.getContext('2d')!
  const w = (canvas.width = 1800),
    h = (canvas.height = 2260)
  const ink = '#102536',
    copper = '#88452d',
    ivory = '#fff2d7',
    gold = '#ebb474'
  const text = 'Manrope, "TC Pinyin", "TC Text", sans-serif'
  const book = 'Newsreader, "TC Ming", "TC Titles", serif'
  const wash = d.createLinearGradient(0, 0, w, h)
  wash.addColorStop(0, '#142838')
  wash.addColorStop(0.433, '#072131')
  wash.addColorStop(1, '#162235')
  d.fillStyle = wash
  d.fillRect(0, 0, w, h)
  d.strokeStyle = gold
  d.lineWidth = 3
  d.strokeRect(49, 49, w - 98, h - 98)
  d.lineWidth = 1
  d.strokeRect(61, 61, w - 122, h - 122)
  function words(
    str: string,
    x: number,
    y: number,
    font: string,
    shade: string,
    align: CanvasTextAlign = 'left',
    max = 1540,
  ) {
    d.textAlign = align
    d.font = font
    d.fillStyle = shade
    d.fillText(str, x, y, max)
  }
  words('KUAN-TING LU   /   呂冠廷', 116, 173, '740 39px ' + text, gold)
  words('TAIWAN      ·      15  /  15', 1683, 173, '740 37px ' + text, gold, 'right')
  words(t('All aboard', '全線紀念票'), 109, 365, '500 158px ' + book, ivory)
  words(t('全線紀念票', 'All aboard'), 1674, 345, '500 82px ' + book, gold, 'right')
  lines.forEach((line, j) => {
    const y = 444 + j * 538
    const name = routes[line].name
    d.save()
    d.translate(0, y)
    d.fillStyle = ['#ffe4b5', '#c2e8df', '#dae8bd'][j]
    d.fillRect(116, 0, w - 232, 487)
    d.fillStyle = ivory
    d.fillRect(617, 0, 1067, 487)
    d.strokeStyle = ink
    d.lineWidth = 2.5
    d.strokeRect(137, 21, w - 274, 445)
    d.setLineDash([13, 11])
    d.strokeRect(616, 1, 0.1, 486)
    d.setLineDash([])
    for (let k = 0; k < 10; k++)
      for (const s of [116, 1684]) {
        d.fillStyle = ink
        d.beginPath()
        d.arc(s, 27 + k * 48, 9, 0, Math.PI * 2)
        d.fill()
      }
    for (const b of [0, 487]) {
      d.beginPath()
      d.arc(616, b, 18, 0, 2 * Math.PI)
      d.fill()
    }
    d.drawImage(pictures[j], 155, 0, 416, 337)
    words(name[l], 367, 396, '550 63px ' + book, ink, 'center', 405)
    words(name[l === 'en' ? 'zh' : 'en'], 670, 106, '650 37px ' + text, copper)
    words('0 5   /   0 5', 1602, 106, '770 30px ' + text, copper, 'right')
    d.fillStyle = '#ca926d'
    d.fillRect(665, 148, 945, 2)
    trainStops(line).forEach((station, i) => {
      const x = 759 + 191 * i
      d.save()
      d.translate(x, 283)
      d.rotate(Math.sin(i * 33 + j * 11) * 0.175)
      d.scale(0.918, 0.918)
      stamp(d, line, i)
      d.restore()
      words(station.dataset.name!, x, 412, '740 31px ' + text, ink, 'center', 176)
    })
    d.restore()
  })
  words('FANTASYXV.GITHUB.IO', 119, 2151, '750 32px ' + text, gold)
  words(
    t('Three lines through my projects', '搭三條路線，走過我的作品'),
    1681,
    2151,
    '510 45px ' + book,
    ivory,
    'right',
  )
  return canvas
}
