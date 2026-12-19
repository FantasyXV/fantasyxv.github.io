import { bi } from './profile'

// Four original miniatures. The sequence alternates Black, White, Black.
export const problems = [
  {
    rows: ['.....', '.BB..', 'BWW..', '.BB..', '.....'],
    line: [13],
    prompt: bi('Capture the two white stones in one move.', '下一手，提掉兩顆白子。'),
    lesson: bi(
      'Stones need an empty point next to them. Play Black on the ring to take away White’s last one.',
      '棋子上下左右的空點叫做「氣」。黑棋下在圈內，填掉白棋最後一口氣，就能提子。',
    ),
    clue: bi('Look immediately to the right of the pair.', '看看兩顆白子右邊的那一口氣。'),
    end: bi('D3 closes the last open point. Both stones come off.', 'D3 填住最後一口氣。兩顆白子都提掉了！'),
  },
  {
    rows: ['..B..', '.BWB.', 'BW.WB', '.BWB.', '..B..'],
    line: [12],
    prompt: bi('Four white stones. Can you take all four at once?', '四顆白子分散在四周，一手能全提嗎？'),
    lesson: bi(
      'An open point is called a liberty. All four stones share the same last liberty. Diagonals don’t count.',
      '斜角不算氣。這四顆白棋各自只剩一口氣，卻都在同一個位置。',
    ),
    clue: bi(
      'A move surrounded by White is legal if it makes a capture.',
      '四面都是白棋也可以下，前提是這一手能提子。',
    ),
    end: bi('C3 was the last liberty of four separate groups.', 'C3 同時是四顆白子的最後一口氣。'),
  },
  {
    rows: ['.....', '.....', '..BBB', '...WW', '....W'],
    line: [17, 23, 22],
    lesson: bi(
      'These stones are connected, so they share their liberties. Block one exit and see where White goes.',
      '連在一起的棋子共用所有的氣。白棋有兩條出路，先堵住一條，看白棋會往哪裡跑。',
    ),
    defense: bi(
      'C2 cuts off the open board. White can only extend along the bottom.',
      '黑棋走 C2 堵住外側。白棋現在只能沿著底線爬。',
    ),
    prompt: bi(
      'Catch the corner group in two moves. White will try to escape.',
      '用兩手吃掉右下角的白棋。白棋會試著逃出去。',
    ),
    clue: bi('Force White to crawl along the bottom edge.', '先從上方擋住出口，逼白棋走到底邊。'),
    reply: bi('White ran to D1. Find the last open point.', '白棋往 D1 逃了。最後一口氣在哪裡？'),
    end: bi('C1 seals the edge. Four stones captured.', 'C1 封住底邊，四顆白子無路可逃。'),
  },
  {
    rows: ['BWB..', '.WB..', 'B....', '.....', '.....'],
    line: [11, 5, 0],
    lesson: bi(
      'White has two liberties. The black stone at A5 has just one. Can you let White take it and still win?',
      '白棋有兩口氣，A5 的黑棋卻只剩一口。讓白棋提掉它，還能反敗為勝嗎？',
    ),
    defense: bi(
      'B3 leaves just one liberty for White. Playing there will take the black stone at A5.',
      '黑棋走 B3，白棋只剩一口氣。下在這裡，白棋就能提掉 A5 的黑子。',
    ),
    prompt: bi(
      'Black is in trouble at A5. Capture White in two moves.',
      'A5 的黑棋只剩一口氣。能用兩手反過來吃掉白棋嗎？',
    ),
    clue: bi('Leave the stone at A5. Block White’s exit below B4.', '先別救 A5。從 B4 下方堵住白棋的出路。'),
    reply: bi(
      'White took A5. Where is White’s last liberty now?',
      '白棋吃掉了 A5，現在白棋的最後一口氣在哪裡？',
    ),
    end: bi(
      'Snapback! You gave up one stone at A5 to capture three.',
      '倒撲！在 A5 犧牲一子，換來三顆白子。',
    ),
  },
] as const
