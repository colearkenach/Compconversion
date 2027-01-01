import { ANCESTRIES } from '@/data/ancestries'
import { BACKGROUNDS } from '@/data/origins'
import { SKILLS, RANK_COSTS } from '@/data/skills'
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

const KNOWLEDGE_ROLL: SkillId[] = ['arcana', 'history', 'streetwise', 'technology', 'wilderness']
const ACTION_ROLL: SkillId[] = [
  'acrobatics',
  'brawn',
  'finesse',
  'mechanics',
  'medicine',
  'perception',
  'perform',
  'ride',
  'stealth',
  'volition',
]
const WELL_ROUNDED_BASE: SkillId[] = [
  'offense',
  'defense',
  'health',
  'bluff',
  'charm',
  'intimidate',
  'negotiate',
]

/** Roll on the quick start skill table (p. 74): D10 1-5 knowledge, 6-10 action, then a D10. */
export function rollQuickStartSkill(rng: Rng = Math.random): SkillId {
  const d10 = () => 1 + Math.floor(rng() * 10)
  return d10() <= 5 ? KNOWLEDGE_ROLL[Math.ceil(d10() / 2) - 1] : ACTION_ROLL[d10() - 1]
}

/**
 * Quick start "Well Rounded" (p. 74): spend 1 Skill Point on Offense, Defense, Health and each
 * social skill, then roll on the skill table and spend 3 Skill Points on the rolled skill.
 * Repeat until out of Skill Points. Perform is rerolled (it needs a name). Mutates the
 * character; returns the ranks bought.
 */
export function randomSkills(c: Character, rng: Rng = Math.random): RandomSkillStep[] {
  const steps: RandomSkillStep[] = []
  const name = (id: SkillId) => SKILLS.find(s => s.id === id)?.name ?? id
  const buy = (id: SkillId): number => {
    const rank = c.skills[id] ?? 0
    if (rank >= 5) return 0
    const cost = RANK_COSTS[rank]
    if (cost > skillPointBudget(c).remaining) return 0
    c.skills[id] = rank + 1
    steps.push({ skill: name(id), rank: rank + 1, cost })
    return cost
  }
  for (const id of WELL_ROUNDED_BASE) if ((c.skills[id] ?? 0) === 0) buy(id)
  for (let guard = 0; guard < 500 && skillPointBudget(c).remaining > 0; guard++) {
    const id = rollQuickStartSkill(rng)
    if (id === 'perform' || (c.skills[id] ?? 0) >= 5) continue
    let spent = 0
    while (spent < 3) {
      const cost = buy(id)
      if (!cost) break
      spent += cost
    }
    if (!spent && skillPointBudget(c).remaining < 3) break
  }
  return steps
}
