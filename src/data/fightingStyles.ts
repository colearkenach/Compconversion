import generated from './generated/fighting_styles.json'
import type {
  FightingStyle,
  FightingStyleInfo,
  RequirementOption,
  Specialization,
  StyleRequirement,
  Talent,
} from './types'

// Inversion RPG Beta 4.2, Chapter 5: Fighting Styles (pp. 246-299).
// Requirements and resources are written by hand from each style's Tier 1
// talent and the style table (p. 246); talents come from the rulebook extractor.

const r = (skill: RequirementOption['skill'], rank: number, label?: string): RequirementOption => ({
  skill,
  rank,
  label: label ?? `${skill[0].toUpperCase()}${skill.slice(1)} ${rank}`,
})
const perform = (
  names: string[] | undefined,
  rank: number,
  label: string,
  exclude?: string[]
): RequirementOption => ({
  skill: 'perform',
  rank,
  perform: names,
  performExclude: exclude,
  label,
})
const req = (...anyOf: RequirementOption[]): StyleRequirement => ({ anyOf })
const all = (...opts: RequirementOption[]): StyleRequirement[] => opts.map(o => req(o))

export const FIGHTING_STYLE_RULES = {
  intro:
    'Fighting styles are a way to spend Skill Points on combat abilities. They cost more than skill ranks, and have skill rank requirements. As long as you meet the requirements and can pay, you can buy talents in as many fighting styles as you want.',
  tiers:
    'Tier 1 talents must be taken first and give you the core abilities of the style; all their skill rank requirements must be met. Tier 2 talents need the style’s Tier 1 talent, in any order. Tier 3 talents build on Tier 1 and need four Tier 2 talents in the style.',
  requirements:
    'You cannot buy any talents in a fighting style until you meet the minimum skill ranks it requires.',
  abilities:
    'Most fighting style abilities have a resource cost instead of uses per rest. As long as you can pay the action and resource cost, you can use them as often as you like.',
  resources:
    'You do not need to track any resource unless your fighting style or abilities use it. Deft Ire = Acrobatics rank and Brutal Ire = Brawn rank; both start at 0 each combat scene. Focus Points = Volition × 3; start empty each combat scene and refill to full after every full round you don’t spend FP. Influence = Perform rank × 2 dice; starts empty each combat scene; if full, increase one die a size instead (max D12). MP = Arcana × 10; tracked outside combat, full at the start of the day, restored with the Recover Strength rest action.',
}

export const FIGHTING_STYLE_INFO: Omit<FightingStyleInfo, 'specializations' | 'summary'>[] = [
  {
    id: 'warrior',
    name: 'Warrior',
    tagline: 'Versatile combat master',
    resource: 'Ire',
    requirements: all(
      r('offense', 2),
      r('defense', 2),
      r('intimidate', 1),
      r('acrobatics', 3),
      r('brawn', 3),
      r('medicine', 1),
      r('perception', 1)
    ),
    page: 248,
  },
  {
    id: 'scholar',
    name: 'Scholar',
    tagline: 'Damage focused magic user',
    resource: 'MP',
    requirements: all(
      r('offense', 1),
      r('defense', 1),
      r('bluff', 1),
      r('arcana', 3),
      r('history', 2),
      r('finesse', 2),
      r('perception', 2),
      r('volition', 2)
    ),
    page: 252,
  },
  {
    id: 'bard',
    name: 'Bard',
    tagline: 'Singing supporter and healer',
    resource: 'Influence',
    resourceNote:
      'Influence uses the Perform chosen for the requirement (Sing, Poetry, Comedy, or a specific musical instrument).',
    requirements: [
      ...all(
        r('bluff', 2),
        r('charm', 2),
        r('intimidate', 2),
        r('negotiate', 2),
        r('medicine', 1),
        r('perception', 1),
        r('ride', 1),
        r('volition', 1)
      ),
      req(
        perform(undefined, 3, 'Perform (Sing, Poetry, Comedy, or a musical instrument) 3', [
          'Ritual',
          'Elemental Rite',
          'Painting',
          'Writing',
        ])
      ),
    ],
    page: 256,
  },
  {
    id: 'nomad',
    name: 'Nomad',
    tagline: 'Mobility focused opportunist',
    resource: 'FP',
    requirements: [
      req(r('offense', 2), r('guns_pistol', 1, 'Guns (Pistol)')),
      req(r('stealth', 2), r('ride', 2)),
      ...all(r('streetwise', 2), r('wilderness', 2), r('acrobatics', 2), r('volition', 3)),
    ],
    page: 260,
  },
  {
    id: 'rune_gunner',
    name: 'Rune Gunner',
    tagline: 'Arcane bullet enchanter',
    resource: 'MP',
    requirements: [
      req(r('offense', 2), r('guns_rifle', 1, 'Guns (Rifle)')),
      ...all(r('arcana', 3), r('history', 3)),
      req(
        perform(['Painting'], 3, 'Perform (Painting) 3'),
        perform(['Writing'], 3, 'Perform (Writing) 3')
      ),
    ],
    page: 264,
  },
  {
    id: 'engineer',
    name: 'Engineer',
    tagline: 'Machine summoner and protector',
    resource: 'FP',
    requirements: [
      req(r('offense', 2), r('guns_shotgun', 1, 'Guns (Shotgun)')),
      ...all(
        r('defense', 2),
        r('history', 2),
        r('finesse', 2),
        r('mechanics', 2),
        r('volition', 3)
      ),
    ],
    page: 268,
  },
  {
    id: 'abyssalist',
    name: 'Abyssalist',
    tagline: 'Health draining tank',
    resource: 'Resolve',
    requirements: all(
      r('offense', 2),
      r('defense', 2),
      r('health', 4),
      r('arcana', 1),
      r('brawn', 1),
      r('medicine', 2),
      r('perception', 1)
    ),
    page: 272,
  },
  {
    id: 'crusader',
    name: 'Crusader',
    tagline: 'Healer and protector',
    resource: 'Influence',
    resourceNote: 'Influence uses Perform (Ritual).',
    requirements: [
      ...all(
        r('offense', 3),
        r('defense', 2),
        r('health', 2),
        r('negotiate', 2),
        r('perception', 2)
      ),
      req(perform(['Ritual'], 3, 'Perform (Ritual) 3')),
    ],
    specialRequirements:
      'The Quick Start table (p. 75) lists Offense 2 and “Bluff or Negotiate 2”; this app follows the Tier 1 talent (Offense 3, Negotiate 2).',
    page: 276,
  },
  {
    id: 'dragon_monk',
    name: 'Dragon Monk',
    tagline: 'Dragon devoted healer',
    resource: 'Ire',
    requirements: all(
      r('wilderness', 3),
      r('acrobatics', 2),
      r('brawn', 2),
      r('medicine', 3),
      r('perception', 3),
      r('volition', 2)
    ),
    specialRequirements:
      'The Quick Start table (p. 75) lists Wilderness 2; this app follows the Tier 1 talent (Wilderness 3).',
    page: 284,
  },
  {
    id: 'firelord',
    name: 'Firelord',
    tagline: 'Master of fire and destruction',
    resource: 'FP',
    requirements: all(
      r('bluff', 2),
      r('streetwise', 3),
      r('wilderness', 2),
      r('medicine', 2),
      r('ride', 2),
      r('volition', 3)
    ),
    specialRequirements:
      'The Quick Start table (p. 75) lists Streetwise 2; this app follows the Tier 1 talent (Streetwise 3).',
    page: 288,
  },
  {
    id: 'shaper',
    name: 'Shaper',
    tagline: 'Master of earth and water',
    resource: 'Influence',
    resourceNote: 'Influence uses Perform (Elemental Rite).',
    requirements: [
      ...all(
        r('offense', 2),
        r('defense', 1),
        r('negotiate', 1),
        r('history', 1),
        r('wilderness', 2),
        r('acrobatics', 1),
        r('brawn', 1),
        r('medicine', 1),
        r('volition', 2)
      ),
      req(perform(['Elemental Rite'], 3, 'Perform (Elemental Rite) 3')),
    ],
    page: 292,
  },
  {
    id: 'storm_guard',
    name: 'Storm Guard',
    tagline: 'Master of storms and whips',
    resource: 'MP',
    requirements: all(
      r('offense', 3),
      r('health', 1),
      r('bluff', 1),
      r('charm', 1),
      r('intimidate', 2),
      r('arcana', 3),
      r('perception', 2)
    ),
    page: 296,
  },
]

interface GeneratedStyle {
  id: string
  name: string
  tree: Record<string, string>
  overview: string
  talents: Talent[]
}

const byId = new Map((generated as unknown as GeneratedStyle[]).map(s => [s.id, s]))

/** The "Choose one of the following" options of a style's Tier 1 talent. */
export function tierOneOptions(talents: Talent[]): Specialization[] {
  const t1 = talents.find(t => t.tier === 1)
  if (!t1) return []
  const lines = t1.description.split('\n')
  const at = lines.findIndex(l => /choose one of the following/i.test(l))
  if (at < 0) return []
  const out: Specialization[] = []
  for (const line of lines.slice(at + 1)) {
    const m = line.match(/^- ([^:]{2,40}): (.*)$/)
    if (!m) break
    out.push({ name: m[1], text: m[2] })
  }
  return out
}

export const FIGHTING_STYLES: FightingStyle[] = FIGHTING_STYLE_INFO.map(info => {
  const g = byId.get(info.id)
  const talents = g?.talents ?? []
  return {
    ...info,
    summary: g?.overview ?? '',
    specializations: tierOneOptions(talents),
    tree: Object.fromEntries(Object.entries(g?.tree ?? {}).sort(([a], [b]) => +a - +b)),
    talents: [...talents].sort((a, b) => (a.tier ?? 9) - (b.tier ?? 9)),
  }
})

export const FIGHTING_STYLE_BY_ID: Record<string, FightingStyle> = Object.fromEntries(
  FIGHTING_STYLES.map(s => [s.id, s])
)
