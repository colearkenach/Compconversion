import { RANK_COSTS, GUNS_RANK_COST, SKILL_BY_ID } from '@/data/skills'
import type { SkillId } from '@/data/types'
import type { Character, PerformSkill } from './character'

/** Total Skill Points to reach `rank` (0-5): 0, 1, 3, 6, 9, 12. */
export function rankCost(rank: number): number {
  let total = 0
  for (let i = 0; i < Math.min(5, Math.max(0, rank)); i++) total += RANK_COSTS[i]
  return total
}

/** Skill Points to go from `rank` to `rank + 1`, or null at max. */
export function nextRankCost(rank: number): number | null {
  return rank >= 5 ? null : RANK_COSTS[rank]
}

export function gunsRankCount(c: Pick<Character, 'guns'>): number {
  return [c.guns.pistol, c.guns.rifle, c.guns.shotgun, c.guns.mastery].filter(Boolean).length
}

export function gunsCost(c: Pick<Character, 'guns'>): number {
  return gunsRankCount(c) * GUNS_RANK_COST
}

/** Fixed modifiers to skill checks granted by backgrounds. */
export const BACKGROUND_SKILL_MODS: Record<string, Partial<Record<SkillId, number>>> = {
  farmer: { wilderness: 2 },
  knight: { ride: 2 },
  shopkeeper: { negotiate: 1, perception: -1 },
  thief: { finesse: 1, stealth: 1 },
  traveling_artist: { perform: 1 },
}

export interface SkillBonus {
  /** Total flat bonus to add to the die. */
  bonus: number
  /** Dice rolled (keep one): 2 at rank 4+, or at Guns rank 5. */
  dice: number
  parts: { label: string; value: number }[]
}

function backgroundMods(c: Character, skill: SkillId) {
  const parts: { label: string; value: number }[] = []
  // A background's bonus applies once even when the background is taken twice.
  for (const bg of new Set(c.backgrounds)) {
    const v = BACKGROUND_SKILL_MODS[bg]?.[skill]
    if (v) parts.push({ label: bg.replace(/_/g, ' '), value: v })
  }
  return parts
}

function perfectionist(c: Character, rank: number) {
  return c.backgrounds.includes('perfectionist') && rank < 2
    ? [{ label: 'Perfectionist', value: -1 }]
    : []
}

export function skillBonus(c: Character, skill: SkillId): SkillBonus {
  if (skill === 'guns') {
    // Each of the P, R and S ranks gives +1 to hit; rank 5 rolls 2 dice.
    const prs = [c.guns.pistol, c.guns.rifle, c.guns.shotgun].filter(Boolean).length
    return {
      bonus: prs,
      dice: c.guns.mastery ? 2 : 1,
      parts: [{ label: `Guns ranks P/R/S (${prs})`, value: prs }],
    }
  }
  if (skill === 'perform') {
    const best = [...c.performs].sort((a, b) => b.rank - a.rank)[0]
    return best ? performBonus(c, best) : { bonus: 0, dice: 1, parts: [] }
  }
  const rank = c.skills[skill] ?? 0
  const parts = [
    { label: `Rank ${rank}`, value: Math.min(rank, 3) },
    ...backgroundMods(c, skill),
    ...perfectionist(c, rank),
  ]
  return { bonus: parts.reduce((s, p) => s + p.value, 0), dice: rank >= 4 ? 2 : 1, parts }
}

export function performBonus(c: Character, p: PerformSkill): SkillBonus {
  const parts = [{ label: `Rank ${p.rank}`, value: Math.min(p.rank, 3) }]
  // Perform rank 3: +1 to all *other* Perform skills.
  if (c.performs.some(o => o.id !== p.id && o.rank >= 3))
    parts.push({ label: 'Other Perform at rank 3', value: 1 })
  parts.push(...backgroundMods(c, 'perform'), ...perfectionist(c, p.rank))
  return { bonus: parts.reduce((s, x) => s + x.value, 0), dice: p.rank >= 4 ? 2 : 1, parts }
}

/** Abilities unlocked by skill ranks. */
export function skillAbilities(c: Character) {
  const out: { skill: string; name: string; usage?: string; range?: string; effect: string }[] = []
  for (const id of Object.keys(c.skills) as SkillId[]) {
    const s = SKILL_BY_ID[id]
    if (!s?.abilities || id === 'perform' || id === 'guns') continue
    const rank = c.skills[id]
    // Arcana grants abilities at ranks 1, 4 and 5; the others at rank 5.
    const unlockRanks = s.ranks
      .map((t, i) => (/Gain the ability/i.test(t) ? i + 1 : 0))
      .filter(Boolean)
    s.abilities.forEach((a, i) => {
      const need = unlockRanks[i] ?? 5
      if (rank >= need) out.push({ skill: s.name, ...a })
    })
  }
  const perf = SKILL_BY_ID.perform
  if (c.performs.some(p => p.rank >= 5) && perf.abilities)
    out.push(...perf.abilities.map(a => ({ skill: 'Perform', ...a })))
  return out
}
