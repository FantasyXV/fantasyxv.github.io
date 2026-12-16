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
  preview?: { intro: Text; action: Text; field?: Text }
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
        'The block is on the target. Is it time for the robot to stop?',
        '積木碰到目標區，機器人就該停手了嗎？',
      ),
      action: bi('Test a placement', '試放積木'),
    },
  },
  ...projects.slice(2),
]
