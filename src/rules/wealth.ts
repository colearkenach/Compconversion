import { STARTING_SILVER } from '@/data/rules'
import { DEVELOPMENTS } from '@/data'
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

/**
 * Starting wealth (Beta 4.2, pp. 130-131) as a set of lines, some of them dice
 * rolls. Above level 1 the D6s become D8s, the 100 silver steps become 200, and
 * level and Development bonuses are added.
 */
export function startingWealth(
  c: Character,
  unspentSp: number
): { total: number; lines: WealthLine[] } {
  const high = c.level > 1
  const die = high ? 'D8' : 'D6'
  const step = high ? 200 : 100
  const lines: WealthLine[] = [{ label: 'Starting silver', value: STARTING_SILVER }]
  const dice = (key: string, label: string, count: number, multiplier = 1) => {
    if (count <= 0) return
    const roll = diceSource(c, `wealth:${key}`, label, `${count}${die}`)
    lines.push({ label, value: roll.value * multiplier, roll, multiplier })
  }

  const unspent = Math.max(0, unspentSp)
  dice('unspent', `Unspent Skill Points (${unspent} × 1${die})`, unspent)

  const ranks = (id: SkillId) => c.skills[id] ?? 0
  const smallCount =
    c.backgrounds.length + ranks('history') + ranks('streetwise') + ranks('wilderness')
  dice(
    'small',
    `Backgrounds and History, Streetwise, Wilderness ranks (${smallCount} × 1${die} × 5)`,
    smallCount,
    5
  )

  const standard = (Object.keys(c.skills) as SkillId[]).filter(
    id => id !== 'guns' && id !== 'perform'
  )
  const highSkills =
    standard.filter(id => ranks(id) >= 3).length + c.performs.filter(p => p.rank >= 3).length
  const performRanks = c.performs.reduce((s, p) => s + p.rank, 0)
  const performSkills = c.performs.filter(p => p.rank >= 1).length
  const big = highSkills + performRanks + performSkills + ranks('ride')
  dice('big', `Rank 3+ skills, Perform, and Ride (${big} × 2${die} × 5)`, big * 2, 5)

  if (KNOWLEDGE.some(id => ranks(id) >= 3))
    lines.push({ label: 'Rank 3 in a knowledge skill', value: step })
  const extraLangs = Math.max(0, knownLanguages(c).length - 2)
  if (extraLangs)
    lines.push({ label: `Languages past the first 2 (${extraLangs})`, value: step * extraLangs })
  const trained =
    standard.filter(id => ranks(id) >= 1).length +
    (c.performs.some(p => p.rank >= 1) ? 1 : 0) +
    (Object.values(c.guns).some(Boolean) ? 1 : 0)
  if (trained >= 8) lines.push({ label: 'Rank 1+ in 8 different skills', value: step })
  const anyHigh = standard.some(id => ranks(id) >= 4) || c.performs.some(p => p.rank >= 4)
  if (!anyHigh) lines.push({ label: 'No skill at rank 4 or higher', value: step })

  if (c.sharedStory) lines.push({ label: 'Shared story with another character', value: 150 })

  if (high) {
    lines.push({ label: `Level ${c.level} (125 × level)`, value: 125 * c.level })
    if (c.level >= 5) lines.push({ label: 'Level 5+ (125 × level)', value: 125 * c.level })
    if (c.level >= 9) lines.push({ label: 'Level 9+ (250 × level)', value: 250 * c.level })
    const devSp = c.developments.reduce(
      (s, id) => s + (DEVELOPMENTS.find(d => d.id === id)?.cost ?? 0),
      0
    )
    const sets = Math.floor(devSp / 3)
    if (sets) lines.push({ label: `Developments (${devSp} SP: 300 per 3)`, value: 300 * sets })
  }

  const core = coreFor(c, 'silver')
  if (core?.startingSilver)
    lines.push({ label: `${core.name} ancestry`, value: core.startingSilver })
  const shop = c.backgrounds.filter(b => b === 'shopkeeper').length
  if (shop) lines.push({ label: 'Shopkeeper', value: 300 * shop })

  return { total: lines.reduce((s, l) => s + l.value, 0), lines }
}
