import type { Lang } from '../content/profile'
import { opening, runtime } from './cinema/edit'
import { original, schedule } from './delivery/schedule'
import { switchLang } from './html'
import { sales } from './ledger/lots'
import { balance } from './ledger/paper'
import { observe } from './piguardian/response'
import { axle, cart, label, limits, metres, review } from './plan/geometry'
import { cartTrial } from './plan/setup'
import { half, inspect, zone } from './reach/geometry'
import { journalLink, journals, residents } from './town/memory'

// These are illustrated examples from the browser demos, separate from
// the five experiments with downloadable code. Draw at build time only.
function placement() {
  const block = { x: 24, y: 0, angle: 0 }
  const { margin } = inspect(block)
  return `<g transform="translate(47 40) scale(1.25)">
   <rect x="-${zone}" y="-${zone}" width="${2 * zone}" height="${2 * zone}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>
   <rect x="${block.x - half}" y="-${half}" width="${2 * half}" height="${2 * half}" opacity=".26"/>
   <rect x="${zone}" y="-${half}" width="${-margin}" height="${2 * half}" class="loss"/>
   <path d="M${block.x - half} -${half}h${2 * half}v${2 * half}h-${2 * half}Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
   <circle cx="${block.x}" r="2.8"/>
  </g>
  <path d="M90 32l15 -16h21" fill="none" stroke="currentColor" stroke-width="2"/>
  <text x="118" y="55" font-size="27" class="loss">${-margin} mm</text>`
}

function aisle() {
  const { plan } = cartTrial(true)
  const { clearance, obstacle, stop } = review(plan)
  return `<g transform="translate(2 3) scale(.092)">
    <path d="M0 0H1200V800H0ZM${axle} 0V800" stroke="currentColor" stroke-width="15" fill="none" stroke-dasharray="40 16"/>
    ${plan.machines
      .map((m) => {
        const { left, right, top, bottom } = limits(m)
        return `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" ${m === obstacle ? 'class="loss"' : ''}/>`
      })
      .join('')}
    <rect x="${axle - cart.width / 2}" y="${stop - cart.length / 2}" width="${cart.width}" height="${cart.length}" stroke="currentColor" stroke-width="21" fill="none"/>
    <path d="M${axle} 714v-156m-48 48 48-48 48 48" stroke-width="24" stroke="currentColor" fill="none"/>
   </g>
   <text x="133" y="30" font-size="22" class="loss">${label(obstacle!.id)}</text>
   <text x="133" y="63" font-size="25">${metres(clearance)}</text>`
}

const scene = { borrower: 2, day: 28, returned: false } as const
function diaries(l: Lang) {
  return journals(l, scene)
    .map(
      (lines, i) => `<g transform="translate(${36 + 74 * i} 3)">
    <rect x="-20" width="39" height="47" rx="3" fill="none" stroke="currentColor" stroke-width="2.5" ${lines.length ? '' : 'stroke-dasharray="4 3"'}/>
    <path d="M-12 0V47" stroke="currentColor" stroke-width="2"/>
    ${lines.length ? '<path d="M-6 12H13M-6 20H13M-6 28H7" stroke="var(--accent)" stroke-width="3"/>' : ''}
    <text y="69" text-anchor="middle">${residents[i][l]}</text>
  </g>`,
    )
    .join('')
}

function washers() {
  return `<g stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round">
   <path d="M2 40H214" stroke-width="1.5" stroke-dasharray="6 3"/>
   <path d="M13 19h9v12h36v18H22v12h-9zM22 31v18"/>
   <path d="M113 2h30v53c0 26-30 26-30 0ZM113 31h30m-30 18h30"/>
   <g stroke="var(--accent)" stroke-width="4">
    <ellipse cx="84" cy="40" rx="10" ry="26"/><ellipse cx="84" cy="40" rx="4" ry="10" stroke-width="2"/>
    <ellipse cx="172" cy="40" rx="10" ry="26"/><ellipse cx="172" cy="40" rx="4" ry="10" stroke-width="2"/>
   </g>
   <path d="M194 14v52m7-52v52"/>
  </g>`
}

function gains() {
  return sales
    .slice(0, 2)
    .map(({ sold }, i) => {
      const { gain, open, net } = balance(sold, 0)
      const cut = (216 * gain) / net
      return `<g transform="translate(2 ${3 + 40 * i})">
      <rect width="${cut}" height="33" opacity=".16"/>
      <path d="M0 0H216V33H0ZM${cut} 0V33" fill="none" stroke="currentColor" stroke-width="2"/>
      <text x="${cut / 2}" y="24" text-anchor="middle">$${gain}</text>
      <text x="${(216 + cut) / 2}" y="24" text-anchor="middle">$${open}</text>
     </g>`
    })
    .join('')
}

function ferry() {
  return `<g stroke="currentColor" stroke-width="2.5" fill="none">
   <path d="M5 43H89L75 60H17ZM17 43l6-21h42l11 21M29 22V12H53V22M2 69q8 7 16 0t16 0t16 0t16 0t16 0t16 0"/>
   <path d="M30 30v7m12-7v7m12-7v7" stroke-width="6"/>
   <path d="M144 39h27l-8-8m8 8-8 8"/>
  </g>
  <text x="106" y="56" class="loss" font-size="45">2</text>
  <path d="M102 62l36-46" stroke="var(--accent)" stroke-width="3"/>
  <text x="181" y="56" font-size="45">4</text>`
}

function mail() {
  return `<g stroke="currentColor" stroke-width="2.5" fill="none">
    <rect x="4" y="23" width="64" height="43" rx="3"/>
    <path d="M5 24l31 22 31-22M6 65l21-25m38 25L45 40"/>
    <path d="M75 40h64" stroke-dasharray="5 4"/>
    <path d="M135 33l7 7-7 7"/>
    <path d="M152 6h58v67l-7-5-7 5-7-5-8 5-7-5-8 5-7-5-7 5ZM162 18h38m-38 9h30"/>
    <path d="M166 46l10 9 17-19" stroke="var(--accent)" stroke-width="5"/>
  </g>`
}

function film() {
  // Lanterns, tram and ferry in playback order.
  return `<g stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round">
    <path d="M1 4H219V76H1ZM1 14H219M1 66H219M73 14V66M147 14V66"/>
    <path d="M4 9h212M4 71h212" stroke-width="5" stroke-dasharray="7 5"/>
    <g stroke="var(--accent)"><path d="M22 21h30l-6 28H28ZM30 54h14M35 58h4"/><path d="M37 40l-4 7h8z"/></g>
    <rect x="91" y="23" rx="6" width="38" height="33"/>
    <path d="M91 43h38m-31-13h24M97 48h6m14 0h6m-21 8-6 7m22-7 6 7"/>
    <path d="M161 42h46l-12 11h-26ZM169 42l4-15h17l6 15M155 59q5 5 10 0t10 0t10 0t10 0t10 0t10 0"/>
  </g>`
}

function falseAlarm() {
  const ticks = Array.from({ length: 80 }, (_, tick) => observe(0, tick, true))
  const start = ticks.findIndex((s) => s.led)
  const length = ticks.filter((s) => s.led).length
  return `<g fill="none" stroke="currentColor" stroke-width="2.5">
   <path d="M6 16h18V3h19v13h18v35H6ZM12 57h43"/>
   <circle cx="33" cy="33" r="11"/>
   <path d="M81 45v22m16-14v14m16-14v14m16-14v14m16-14v14m16-14v14m16-14v14m16-14v14m16-22v22M81 61H209"/>
  </g>
  <path d="M${81 + 1.6 * start} 46h${1.6 * length}" stroke="var(--accent)" stroke-width="10"/>
  <text x="137" y="29" font-size="25" text-anchor="middle">${length / 10} s</text>`
}

function delivery() {
  const stops = [0, 1].map((delay) => schedule(original[0], delay).stops.at(-2)!)
  return `<path d="M126 5v70" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>
   ${stops
     .map(
       ({ slack }, i) => `<g transform="translate(0 ${20 + 40 * i})">
     <text y="8" x="3" font-size="21" ${i ? 'class="loss"' : ''}>${slack >= 0 ? '+' : ''}${slack.toFixed(2)}</text>
     <path d="M82 0H218" stroke="currentColor" opacity=".6" stroke-width="2"/>
     <circle cx="${(126 - 100 * slack).toFixed(1)}" r="7" ${i ? 'class="loss"' : ''}/>
   </g>`,
     )
     .join('')}`
}

export function workedExamples(l: Lang) {
  const t = switchLang(l)
  const cut = (runtime(opening(2)) / 10).toFixed(1)
  return [
    {
      slug: 'research',
      query: '?block=24,0,0',
      drawing: placement(),
      headline: t('10 mm over the line', '超出 10 毫米'),
      note: t(
        'The block’s center is inside the target. One edge sticks out by 10 mm. I compare the two stopping rules on the same placement.',
        '中心點進了目標區，積木邊緣還超出 10 毫米。我把兩種停手規則套在同一個位置，看看機械手臂會怎麼做。',
      ),
      action: t('Move the block', '移動積木'),
    },
    {
      slug: 'factory-layout',
      query: '?plan=blocked',
      drawing: aisle(),
      headline: t('A cart gets stuck', '搬運車卡住了'),
      note: t(
        'I moved machine M02 by 40 cm. My editor found only 1.6 m of clearance along the center line. The cart needs 1.8 m.',
        '我把 M02 機台往內移了 40 公分。沿中線直走，編輯器算出的通行淨寬只剩 1.6 公尺，搬運車卻有 1.8 公尺寬。',
      ),
      action: t('Clear the aisle', '移開機台'),
    },
    {
      slug: 'ai-town',
      query: journalLink(scene, 2),
      drawing: diaries(l),
      headline: t('Twelve days later', '十二天後'),
      note: t(
        'Nora and Jules still remember the borrowed basket. I kept a separate journal for each neighbor, so Hazel’s page is blank.',
        '我讓每位居民各自寫日記。諾拉和朱爾都記著借籃子的事，海瑟沒聽到這段對話，日記裡這一頁就空著。',
      ),
      action: t('Read the journals', '翻閱日記'),
    },
    {
      slug: 'work-instructions',
      query: '?part=arm&arm=drawing',
      drawing: washers(),
      headline: t('One on each side', '兩側各放一個'),
      note: t(
        'My draft called for two washers. Only the engineer’s drawing, D-02, showed me where to put them on the lamp arm.',
        '我的組裝草稿只寫了兩個墊圈。物料清單能核對數量，等工程師補上 D-02 圖面，才看得出燈臂兩側各要放一個。',
      ),
      action: t('Revise the draft', '修訂草稿'),
    },
    {
      slug: 'ledger',
      query: '?method=low',
      drawing: gains(),
      headline: t('Same sale, $12 apart', '同一筆交易，差了 12 元'),
      note: t(
        'My ledger shows a $44 gain selling the oldest shares first, or $56 for the cheapest first. Include the unsold shares and both total $96 before fees.',
        '同樣賣出五股，我的帳本用先進先出算出獲利 44 元，先賣低成本持股則是 56 元。把剩下的持股一起算進去，扣手續費前都是 96 元。',
      ),
      action: t('Match the shares', '配對買賣批次'),
    },
    {
      slug: 'fieldnotes',
      query: '?claim=pier&source=noon&draft=open',
      drawing: ferry(),
      headline: t('The ferry changed piers', '渡輪換碼頭了'),
      note: t(
        'My news desk links every claim to its source. In this sample, the noon notice moves the boat from Pier 2 to Pier 4. It still leaves at 19:00.',
        '我的新聞查核工具能逐句回查原文。這份範例的中午公告把登船地點從二號碼頭改到四號碼頭，開船時間仍是晚上七點。',
      ),
      action: t('Check the notice', '核對公告'),
    },
    {
      slug: 'hikari',
      query: '?run=offline',
      drawing: mail(),
      headline: t('One letter, a lost reply', '回覆沒收到，信寄到了嗎？'),
      note: t(
        'In my post office demo, the connection drops just after mailing. My assistant can check the receipt before trying again. Only one letter goes through.',
        '在我的郵局示範裡，信剛送出就斷線了。助理先查回執，確認郵局已經收件，即使再試一次也只會寄出一封。',
      ),
      action: t('Find the receipt', '查回執'),
    },
    {
      slug: 'video-studio',
      query: '?first=lanterns',
      drawing: film(),
      headline: t('Lanterns first', '讓天燈先出場'),
      note: t(
        `I moved the last shot to the front in my editor. Now the film opens in the sky and ends at the harbor. Both cuts run for ${cut} seconds.`,
        `我用自己的剪輯器把最後一個鏡頭移到開頭。短片從滿天的天燈開始，在港邊收尾，兩個版本都是 ${cut} 秒。`,
      ),
      action: t('Reorder shots', '重排鏡頭'),
    },
    {
      slug: 'piguardian',
      query: '?scene=home&at=32&wrong=1',
      drawing: falseAlarm(),
      headline: t('A false alarm at home', '回家卻觸發警報'),
      note: t(
        'I swapped one label in my camera simulation. When it mistakes me for a visitor, I get one alert and five seconds of light instead of a greeting.',
        '我在相機模擬裡換錯一個標籤。相機把我當成訪客，原本的回家問候就變成一封通知，燈也會亮五秒。',
      ),
      action: t('Fix the label', '改回標籤'),
    },
    {
      slug: 'delivery',
      query: '?delay=1&truck=1&stop=13',
      drawing: delivery(),
      headline: t('0.22 units to spare', '只剩 0.22 個時間單位'),
      note: t(
        'I delayed all ten trucks by one time unit. Truck 1 misses its last stop by 0.78 units and still gets back to the depot on time.',
        '我讓十輛車都晚一個時間單位出發。一號車送到最後一站時晚了 0.78 個時間單位，卻還能準時回到車庫。',
      ),
      action: t('Follow truck 1', '追蹤一號車'),
    },
  ]
}
