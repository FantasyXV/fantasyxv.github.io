import type { Study } from '../../content/studios'
import { instructions } from '../instructions/article'
import { ledger } from '../ledger/article'
import { fieldnotes } from '../fieldnotes/article'
import { hikari } from '../hikari/article'
import { piguardian } from '../piguardian/article'
import { benchmark } from '../benchmark/article'
import { dpasa } from '../search/article'
import { delivery } from '../delivery/article'
import type { Edition } from './page'
import { studio } from '../cinema/article'
import { digits } from '../digits/article'
export const chapters: Record<Study, Edition> = {
  delivery,
  dpasa,
  benchmark,
  piguardian,
  hikari,
  fieldnotes,
  ledger,
  instructions,
  studio,
  digits,
}
