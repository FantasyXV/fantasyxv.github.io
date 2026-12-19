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
  preview?: { intro: Text; action: Text; field?: Text; highlight?: Text }
  story: { heading: Text; text: Text; image?: { file: string; alt: Text; width: number; height: number } }[]
  demo?: 'tones' | 'line' | 'plan' | 'memory'
  tools: string
  cv?: Text
}
export const projects: Project[] = [speech, factory, layout, town]
type Cover = Pick<Project, 'slug' | 'title' | 'art' | 'area' | 'short' | 'preview'>
export const work: Cover[] = [
  ...projects.slice(0, 2),
  {
    slug: 'research',
    title: bi('Robot task completion', '機器人任務完成判斷'),
    art: 'placement',
    short: research.question,
    area: bi('Robotics · Ongoing research', '機器人 · 研究進行中'),
    preview: {
      intro: bi(
        'At NTUST I test whether a vision-language model can tell when a robot should stop moving.',
        '我在臺科大研究視覺語言模型能否看出，機器人什麼時候該停手。',
      ),
      highlight: bi(
        'I evaluate and fine-tune vision-language models for robot manipulation at NTUST.',
        '我在臺科大針對機器人操作任務評估並微調視覺語言模型。',
      ),
      action: bi('Test a placement', '試放積木'),
    },
  },
  ...projects.slice(2),
]
