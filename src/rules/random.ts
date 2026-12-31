import { ANCESTRIES } from '@/data/ancestries'
import { BACKGROUNDS } from '@/data/origins'
import { SKILLS, SKILL_CATEGORIES, RANK_COSTS, GUNS_RANK_COST } from '@/data/skills'
import type { SkillId } from '@/data/types'
import type { Character } from './character'
import { skillPointBudget } from './budget'
import type { Rng } from './dice'

const pick = <T>(list: T[], rng: Rng): T => list[Math.floor(rng() * list.length)]

/** A random background the character doesn't already have (or a repeatable one). */
export function randomBackground(c: Character, rng: Rng = Math.random): string | undefined {
  const options = BACKGROUNDS.filter(
    b =>
      !c.backgrounds.includes(b.id) ||
      (b.repeatable && c.backgrounds.filter(x => x === b.id).length < 2)
  )
  return options.length ? pick(options, rng).id : undefined
}

/** A random ancestry (the book's D12 ancestry table) the character doesn't already have. */
export function randomAncestry(c: Character, rng: Rng = Math.random): string | undefined {
  const options = ANCESTRIES.filter(a => !c.ancestries.includes(a.id))
  return options.length ? pick(options, rng).id : undefined
}

export interface RandomSkillStep {
  skill: string
  rank: number
  cost: number
}

/**
 * Quick start option 7, "Random": roll 1D4 for a skill category, then a skill in it, and take
 * its next rank. Repeat until out of Skill Points or the next rank of the rolled skill can't be
 * afforded. Perform is rerolled (it needs a name). Mutates the character; returns the steps taken.
 */
export function randomSkills(c: Character, rng: Rng = Math.random): RandomSkillStep[] {
  const steps: RandomSkillStep[] = []
  for (let guard = 0; guard < 500; guard++) {
    const remaining = skillPointBudget(c).remaining
    if (remaining <= 0) break
    const cat = pick(SKILL_CATEGORIES, rng)
    const skill = pick(
      SKILLS.filter(s => s.category === cat.id),
      rng
    )
    if (skill.id === 'perform') continue
    if (skill.id === 'guns') {
      const next = (['pistol', 'rifle', 'shotgun', 'mastery'] as const).find(k => !c.guns[k])
      if (!next || GUNS_RANK_COST > remaining) break
      c.guns[next] = true
      steps.push({
        skill: 'Guns',
        rank: Object.values(c.guns).filter(Boolean).length,
        cost: GUNS_RANK_COST,
      })
      continue
    }
    const id = skill.id as SkillId
    const rank = c.skills[id] ?? 0
    if (rank >= 5) continue
    const cost = RANK_COSTS[rank]
    if (cost > remaining) break
    c.skills[id] = rank + 1
    steps.push({ skill: skill.name, rank: rank + 1, cost })
  }
  return steps
}
