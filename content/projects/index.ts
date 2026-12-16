import { bi, type Text } from '../profile'
import { speech } from './speech'
import { factory } from './factory'
import { layout } from './layout'
import { town } from './town'
import { research } from '../research'
export interface Project {
  slug: string
  art: string
  title: Text
  area: Text
  short: Text
  intro: Text
  role: Text
  story: { heading: Text; text: Text }[]
  demo?: 'tones' | 'line' | 'plan' | 'memory'
  tools: string
  cv: Text
}
export const projects: Project[] = [speech, factory, layout, town]
export const work = [
  ...projects.slice(0, 2),
  {
    slug: 'research',
    title: bi('Robot task completion', '機器人任務完成判斷'),
    art: 'placement',
    short: research.question,
    area: bi('Robotics · Ongoing research', '機器人 · 研究進行中'),
  },
  ...projects.slice(2),
]
