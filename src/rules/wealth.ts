import { STARTING_SILVER } from '@/data/rules'
import type { SkillId } from '@/data/types'
import type { Character } from './character'
import { knownLanguages } from './budget'
import { diceSource, type DiceSource } from './rolls'
import { coreFor } from './stats'

export interface WealthLine {
  label: string
  /** Silver from this line (rolled total, or average when not rolled). */
  value: number
  roll?: DiceSource
  multiplier?: number
}

const KNOWLEDGE: SkillId[] = ['arcana', 'history', 'streetwise', 'technology', 'wilderness']

/** Starting wealth (p. 9 / p. 158) as a set of lines, some of them dice rolls. */
export function startingWealth(
  c: Character,
  unspentSp: number
): { total: number; lines: WealthLine[] } {
  const lines: WealthLine[] = [{ label: 'Starting silver', value: STARTING_SILVER }]
  const dice = (key: string, label: string, count: number, die: string, multiplier = 1) => {
    if (count <= 0) return
    const roll = diceSource(c, `wealth:${key}`, label, `${count}${die}`)
    lines.push({ label, value: roll.value * multiplier, roll, multiplier })
  }

  dice(
    'unspent',
    `Unspent Skill Points (${Math.max(0, unspentSp)} × 1D6)`,
    Math.max(0, unspentSp),
    'D6'
  )

  const ranks = (id: SkillId) => c.skills[id] ?? 0
  const smallCount =
    c.backgrounds.length + ranks('history') + ranks('streetwise') + ranks('wilderness')
  dice(
    'small',
    `Backgrounds and History/Streetwise/Wilderness ranks (${smallCount} × 1D6 × 10)`,
    smallCount,
    'D6',
    10
  )

  const standard = (Object.keys(c.skills) as SkillId[]).filter(
    id => id !== 'guns' && id !== 'perform'
  )
  const highSkills =
    standard.filter(id => ranks(id) >= 3).length + c.performs.filter(p => p.rank >= 3).length
  const performRanks = c.performs.reduce((s, p) => s + p.rank, 0)
  const performSkills = c.performs.filter(p => p.rank >= 1).length
  const big = highSkills + performRanks + performSkills + ranks('ride')
  dice('big', `Rank 3+ skills, Perform, and Ride (${big} × 2D6 × 10)`, big * 2, 'D6', 10)

  if (KNOWLEDGE.some(id => ranks(id) >= 3))
    lines.push({ label: 'Rank 3 in a knowledge skill', value: 200 })
  const extraLangs = Math.max(0, knownLanguages(c).length - 3)
  if (extraLangs)
    lines.push({ label: `Languages past the first 3 (${extraLangs})`, value: 200 * extraLangs })
  const trained =
    standard.filter(id => ranks(id) >= 1).length +
    (c.performs.some(p => p.rank >= 1) ? 1 : 0) +
    (Object.values(c.guns).some(Boolean) ? 1 : 0)
  if (trained >= 8) lines.push({ label: 'Rank 1+ in 8 different skills', value: 200 })
  const anyHigh = standard.some(id => ranks(id) >= 4) || c.performs.some(p => p.rank >= 4)
  if (!anyHigh) lines.push({ label: 'No skill at rank 4 or higher', value: 200 })

  if (c.spToSilver)
    lines.push({
      label: `Skill Points converted (${c.spToSilver} × 1,000)`,
      value: c.spToSilver * 1000,
    })
  const core = coreFor(c, 'silver')
  if (core?.startingSilver)
    lines.push({ label: `${core.name} ancestry`, value: core.startingSilver })
  if (
    c.ancestries.includes('off_world') &&
    c.ancestryChoices['off_world.custom_trait'] === 'silver'
  )
    lines.push({ label: 'Off-World trait', value: 100 })
  const shop = c.backgrounds.filter(b => b === 'shopkeeper').length
  if (shop) lines.push({ label: 'Shopkeeper', value: 1000 * shop })

  return { total: lines.reduce((s, l) => s + l.value, 0), lines }
}
