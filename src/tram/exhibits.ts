import { type Lang } from '../../content/profile'
import { harborProjects, mountainProjects } from '../../content/studios'
import { sales } from '../ledger/lots'
import { dispatch, delays } from '../delivery/limits'
import { numerals } from '../digits/ink'
import { switchLang } from '../html'
import type { Line } from './lines'

export function exhibits(l: Lang, line: Exclude<Line, 'taipei'>) {
  const t = switchLang(l)
  const projects = line === 'harbor' ? harborProjects : mountainProjects
  const entries =
    line === 'harbor'
      ? [
          {
            name: t('Assembly', '組裝'),
            question: t('Where do the washers go?', '墊圈裝哪邊？'),
            prompt: t(
              'My tool turns parts lists into work instructions. Inspect this fictional lamp. Which step still needs an engineer?',
              '我把物料清單和製程表轉成作業指導書。拆開這盞虛構的檯燈，哪一步還需要工程師確認？',
            ),
            initial: [
              t('3 steps', '三道工序'),
              t('The list tells us how many of each part to use.', '物料清單列了每個零件的數量。'),
            ],
            controls: t('Inspect a part', '檢查零件'),
            options: [t('Base', '底座'), t('Arm', '燈臂'), t('Shade', '燈罩')],
            alt: t(
              'An articulated workshop lamp on a drafting bench beside a parts list.',
              '設計桌上放著可動的檯燈和零件清單。',
            ),
            results: [
              [
                t('4 feet', '四個腳墊'),
                t('Four pads, four recesses. Each one has a place.', '底座有四個凹槽，一個凹槽裝一個腳墊。'),
              ],
              [
                t('Ask first', '先確認'),
                t(
                  'The pin needs two washers. Neither source says which side they belong on.',
                  '插銷配兩個墊圈。兩份資料都沒寫要裝在哪一側。',
                ),
              ],
              [
                t('2 clips', '兩個卡扣'),
                t(
                  'The sheet says to lock both tabs. The parts list supplies two clips.',
                  '製程表要求扣緊兩側的卡榫，物料清單剛好列了兩個卡扣。',
                ),
              ],
            ],
          },
          {
            name: t('Ledger', '帳本'),
            question: t('One sale, three gains', '同一筆賣出，三種損益'),
            prompt: t(
              'In my sample ledger you sell five shares at 18 each. Choose which purchases to match with that sale.',
              '在這份示範帳本裡，每股賣 18 元，共賣五股。這次賣出要對應到哪幾筆買進？',
            ),
            initial: [
              t('90 in cash', '收回 90 元'),
              t('The three stacks cost 10, 6 and 14 per share.', '三疊籌碼的每股成本依序為 10、6、14 元。'),
            ],
            controls: t('Match the shares', '選擇賣出批次'),
            options: [t('Oldest', '先進先出'), t('Cheapest', '低成本優先'), t('4C + 1A', '4C＋1A')],
            alt: t(
              'Colored chips move from three purchase lots to a brass register showing the sale.',
              '三疊不同顏色的籌碼代表買進批次，選中的五枚會移到黃銅收銀臺。',
            ),
            results: sales.map((s) => [
              '+' + s.gain,
              t(
                `The matched shares cost ${s.matched}. The other seven still carry ${s.basis} of cost.`,
                `這五股成本為 ${s.matched} 元，剩下七股的成本為 ${s.basis} 元。`,
              ),
            ]),
          },
          {
            name: t('News', '新聞'),
            question: t('Would you print it?', '這則消息能刊嗎？'),
            prompt: t(
              'I built a news workflow that checks the source behind a headline. Try three claims about a fictional ferry.',
              '我做的新聞流程會追查標題背後的原文。試著核對三則虛構的渡輪消息。',
            ),
            initial: [
              t('Last ferry', '末班船'),
              t('The harbor office posted a correction at noon.', '港務站中午發了更正公告。'),
            ],
            controls: t('Check a claim', '核對說法'),
            options: [t('19:00', '晚間七點'), t('Pier 2', '二號碼頭'), t('Free bikes', '單車免費')],
            alt: t(
              'A hand-cranked printing press stamps a small newspaper beside the harbor.',
              '港邊的手搖印刷機在報紙上印出查核結果。',
            ),
            results: [
              [
                t('Confirmed', '有依據'),
                t('The timetable and the correction both give 19:00.', '時刻表和更正公告都寫晚間七點。'),
              ],
              [
                t('Pier 4', '四號碼頭'),
                t(
                  'The noon notice moves the ferry from Pier 2 to Pier 4.',
                  '中午的公告把搭船地點從二號碼頭改到四號碼頭。',
                ),
              ],
              [
                t('Unclear', '無法確認'),
                t(
                  'Bikes are allowed. The notice says nothing about a fee.',
                  '公告說能帶單車上船，但沒有提到費用。',
                ),
              ],
            ],
          },
          {
            name: t('Hikari', '助理'),
            question: t('What did I approve?', '我同意了哪一步？'),
            prompt: t(
              'My assistant asks before sending a message. In this simulation I approved a note to A. Change the plan and watch the barrier.',
              '我的助理會先取得同意才寄信。這裡模擬我核准寄給甲，改變條件，看看柵欄會不會打開。',
            ),
            initial: [
              t('For A only', '只寄給甲'),
              t('A change of recipient puts the note on hold.', '收件人變了，信件就先暫停寄送。'),
            ],
            controls: t('Test a delivery', '模擬寄送情境'),
            options: [t('Send to A', '寄給甲'), t('Switch to B', '改寄給乙'), t('Retry A', '重試寄甲')],
            alt: t(
              'A letter travels through a moving barrier at a model post office.',
              '模型郵局的柵欄控制信件能否通過。',
            ),
            results: [
              [
                t('1 copy', '一封信'),
                t(
                  'The recipient and message still match the approval.',
                  '收件人和信件內容都符合當初的核准。',
                ),
              ],
              [
                t('On hold', '暫停'),
                t(
                  'B needs a new approval. The envelope stays on this side of the gate.',
                  '改寄給乙需要重新確認。信件停在柵欄前。',
                ),
              ],
              [
                t('Still 1', '仍是一封'),
                t(
                  'The receipt shows A already got the note. There is no second delivery.',
                  '紀錄顯示已經寄給甲了，不會再寄一封。',
                ),
              ],
            ],
          },
          {
            name: t('Cinema', '剪輯'),
            question: t('Choose an opening shot', '哪個鏡頭先出場？'),
            prompt: t(
              'My video studio keeps every take. Pick a first shot for this miniature film, then open the editor to cut the rest.',
              '我做的影片工作室會保留每個鏡頭的不同版本。先挑一個畫面開場，再進剪輯室接上後面的故事。',
            ),
            initial: [
              t('3 shots', '三個鏡頭'),
              t('The tram crosses the river at dusk.', '傍晚，電車正要過河。'),
            ],
            controls: t('Choose an opening shot', '選擇開場鏡頭'),
            options: [t('Tram', '電車'), t('Ferry', '渡輪'), t('Lanterns', '天燈')],
            alt: t(
              'A projector with two turning reels plays a short film in a tiny cinema.',
              '小戲院的兩個片盤轉動，在銀幕上放映短片。',
            ),
            results: [
              [
                t('By rail', '電車'),
                t('Open on the bridge as the windows roll past.', '從橋上開場，一扇扇車窗掠過眼前。'),
              ],
              [
                t('By sea', '渡輪'),
                t(
                  'Start at the waterline and let the ferry cross the frame.',
                  '從海面看過去，渡輪駛過畫面。',
                ),
              ],
              [
                t('By night', '天燈'),
                t(
                  'Start with the first lanterns climbing above the rooftops.',
                  '第一盞天燈從屋頂上緩緩升起。',
                ),
              ],
            ],
          },
        ]
      : [
          {
            name: t('Digits', '手寫'),
            question: t('Can a machine read it?', '機器讀得懂嗎？'),
            prompt: t(
              'I wrote the math for a small neural network in NumPy. Choose a handwritten digit, then try your own on the drawing pad.',
              '我用 NumPy 寫出小型神經網路。先選一個手寫數字，再到畫板試試自己的筆跡。',
            ),
            initial: [
              t('28 × 28', '28 × 28'),
              t(
                'Each square of the green screen is one network input.',
                '綠色螢幕上的每一格，都是網路的一個輸入值。',
              ),
            ],
            controls: t('Read an example', '辨識範例'),
            options: ['2', '4', '8'],
            alt: t(
              'A vintage computer scans a handwritten number in glowing green pixels.',
              '復古電腦用綠色像素掃描一個手寫數字。',
            ),
            results: numerals.map((v) => [
              t('Read as ' + v, '辨識為 ' + v),
              t(
                'The browser model reads this sample correctly. Try a different handwriting style.',
                '網頁版模型認對了這個範例。換一種筆跡試試看。',
              ),
            ]),
          },
          {
            name: t('Camera', '相機'),
            question: t('Who’s at the door?', '誰在門口？'),
            prompt: t(
              'I trained a camera to tell me apart from other people. Try the response logic here using three staged scenes.',
              '我訓練相機把我和其他人分成兩類。用這三個模擬情境，試試我設計的回應方式。',
            ),
            initial: [
              t('A visitor', '有人來訪'),
              t('A light comes on outside the cabin.', '山屋門外的提示燈亮了。'),
            ],
            controls: t('Stage an arrival', '選擇門口情境'),
            options: [t('I’m home', '我回家了'), t('Visitor', '訪客'), t('Empty', '無人')],
            alt: t(
              'A camera and circuit board stand beside a ranger’s hut with a mailbox and signal light.',
              '相機與電路板架在山屋旁，門邊有信箱和提示燈。',
            ),
            results: [
              [
                t('Welcome', '歡迎回家'),
                t(
                  'A match for my custom class cues the recorded greeting.',
                  '符合我訓練的個人類別，播放預錄的問候語。',
                ),
              ],
              [
                t('Alert', '提醒'),
                t(
                  'The model scene lights an LED and shows an email notification.',
                  '模型上的 LED 亮起，信封代表寄信通知。',
                ),
              ],
              [
                t('Quiet', '待機'),
                t('No person in view. The light stays off.', '畫面裡沒有人，提示燈保持熄滅。'),
              ],
            ],
          },
          {
            name: t('Memory', '記憶'),
            question: t('Right answer, wrong note?', '答對了，引用也對嗎？'),
            prompt: t(
              'An atlas was due Wednesday. The library extended it to Friday. Test whether an answer gets both the date and its source right.',
              '原本週三要還的地圖集，圖書館同意延到週五。看看模型的回答能不能同時答對日期、引用正確紀錄。',
            ),
            initial: [
              t('Two checks', '兩種評分'),
              t(
                'The left mark checks the answer. The right also checks its evidence.',
                '左邊只看答案，右邊還會核對出處。',
              ),
            ],
            controls: t('Score an answer', '替回答評分'),
            options: [t('Wed · R1', '週三 · R1'), t('Fri · R2', '週五 · R2'), t('Fri · R3', '週五 · R3')],
            alt: t(
              'An index card rises from a wooden catalog with separate marks for content and strict scoring.',
              '木製目錄櫃抽出一張卡，分別標示內容評分與嚴格評分的結果。',
            ),
            results: [
              [
                t('0 of 2', '兩項都錯'),
                t(
                  'R1 is the original loan. Wednesday is out of date.',
                  'R1 是最初的借閱紀錄，週三已不是最新期限。',
                ),
              ],
              [
                t('1 of 2', '只答對日期'),
                t('Friday is right. R2 concerns a telescope.', '週五答對了，R2 講的卻是望遠鏡。'),
              ],
              [
                t('2 of 2', '兩項都對'),
                t('R3 records the extension of the atlas loan to Friday.', 'R3 記載地圖集已續借到週五。'),
              ],
            ],
          },
          {
            name: t('Search', '搜尋'),
            question: t('Move the whole mountain', '移動整座山'),
            prompt: t(
              'We changed the move rule in a search algorithm. Shift the target and the starting points together. Do the glowing dots follow the same paths?',
              '我們改寫了搜尋演算法的移動規則。把目標和起點一起平移，光點相對於目標的路線會不會改變？',
            ),
            initial: [
              t('12 points', '12 個點'),
              t('Each point tries to get closer to the flag.', '每個點都試著靠近旗子。'),
            ],
            controls: t('Shift the search', '平移搜尋區域'),
            options: [t('Center', '中央'), t('East', '東移'), t('West', '西移')],
            alt: t(
              'Twelve glowing markers seek a flag on a relief map beneath a brass orrery.',
              '黃銅太陽系儀下方，十二個光點在立體地圖上靠近旗子。',
            ),
            results: ['0', '+3', '−3'].map((x, i) => [
              'x = ' + x,
              i
                ? t(
                    'The paths shift with the flag. Compare that with the original rule.',
                    '光點的路線跟著旗子平移。可以再和原本的規則比較。',
                  )
                : t(
                    'The flag is at the origin. Try moving it east or west.',
                    '旗子在原點。試著把它往東或往西移。',
                  ),
            ]),
          },
          {
            name: t('Delivery', '配送'),
            question: t('One unit too late?', '還趕得上嗎？'),
            prompt: t(
              'My first truck has 13 deliveries. Delay its departure and check the last customer and the return to the depot separately.',
              '第一輛車要送 13 站。讓它晚一點出發，分別看看最後一站和回到車庫的時間。',
            ),
            initial: [
              t('Truck 1', '一號車'),
              t(
                'The dots are customers. The return arrow is the depot.',
                '圓點代表每一位客戶，回轉箭頭代表車庫。',
              ),
            ],
            controls: t('Delay in benchmark time units', '延遲出發的時間單位'),
            options: [t('On time', '準時'), t('+1 unit', '＋1 單位'), t('+2 units', '＋2 單位')],
            alt: t(
              'A yellow delivery truck passes a board with thirteen lights. The final signal is the return to the depot.',
              '黃色貨車經過有十三個燈號的看板，路旁的信號燈表示能否準時回到車庫。',
            ),
            results: delays.map((delay) => {
              const { late, missed, returned } = dispatch(0, delay)
              return [
                late.length - missed + '/13' + t(' on time', ' 站準時'),
                !missed
                  ? t('All deliveries and the return are on time.', '每站都準時，也如期回到車庫。')
                  : returned
                    ? t(
                        'Stop 13 is late. The truck still gets back in time.',
                        '第 13 站遲到，回到車庫還來得及。',
                      )
                    : t(
                        'Stop 13 and the return trip both miss their deadlines.',
                        '第 13 站和回到車庫都遲到了。',
                      ),
              ]
            }),
          },
        ]
  return entries.map((entry, i) => ({ ...entry, next: projects[i].action[l] }))
}
