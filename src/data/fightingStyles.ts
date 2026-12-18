import generated from './generated/fighting_styles.json'
import type {
  FightingStyle,
  FightingStyleInfo,
  RequirementOption,
  StyleRequirement,
  Talent,
} from './types'

// Inversion RPG Beta 3, Chapter 7: Fighting Styles (pp. 284-395).
// Requirements, resources and specializations are written by hand from each
// style's overview page; talents and trees come from the rulebook extractor.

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
  tiers:
    'Talent trees have 7 rows (tiers 0-6), read top to bottom. A talent’s tier is how many other talents in that tree you need before you can buy it.',
  requirements:
    'You cannot buy any talents in a fighting style until you meet the minimum skill ranks it requires.',
  singleChoice:
    'Some talents are Single Choice: taking one locks out other specific talents on the same tier.',
  dependencies:
    'Some talents have Dependencies: they require specific other talents in the tree first.',
  resources:
    'You do not need to track any resource unless your fighting style or abilities use it. AP = Volition × 3, refills after a full round without spending AP. Deft Ire = Acrobatics rank, Brutal Ire = Brawn rank; both start at 0 each scene. Dice Pool = Perform rank × 2, starts empty each scene; if full, increase one die a size instead (max D12). MP = Arcana × 10, refills each day; restore during short rests with an Arcana check.',
}

export const FIGHTING_STYLE_INFO: FightingStyleInfo[] = [
  {
    id: 'warrior',
    name: 'Warrior',
    tagline: 'Versatile combat master',
    resource: 'Ire',
    summary:
      'Warriors have multiple ways to make extra attacks, specialize in specific weapons, and get more out of each action they take. They benefit from being the target of enemies.',
    requirements: all(
      r('offense', 2),
      r('defense', 2),
      r('intimidate', 1),
      r('acrobatics', 3),
      r('brawn', 3),
      r('medicine', 1)
    ),
    specializations: [
      {
        name: 'Assassin',
        text: 'A glass cannon that picks people off with precise high damage strikes.',
      },
      {
        name: 'Warlord',
        text: 'Takes full advantage of Ire to use offensive and defensive abilities at the same time.',
      },
      {
        name: 'Paragon',
        text: 'A juggernaut that shrugs off countless attacks as they fail to pierce its defenses.',
      },
    ],
    page: 287,
  },
  {
    id: 'scholar',
    name: 'Scholar',
    tagline: 'Damage focused magic user',
    resource: 'MP',
    summary:
      'Scholars are ranged and damage focused. They have the largest MP pool of all fighting styles.',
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
    specializations: [
      {
        name: 'Wizards',
        text: 'Able to stretch their abilities to strike massive areas while retaining their full effects.',
      },
      {
        name: 'Arcanist',
        text: 'Able to siphon power from their own abilities to build powerful defenses, and to infuse their magic directly into their weapon attacks.',
      },
      {
        name: 'Mages',
        text: 'Turn their abilities into powerful piercing beams striking everything in their path.',
      },
    ],
    page: 297,
  },
  {
    id: 'nomad',
    name: 'Nomad',
    tagline: 'Mobility focused opportunist',
    resource: 'AP',
    summary:
      'Nomads are damage focused. They gain bonuses for using multiple weapons at the same time, and when moving during combat. They can choose not to specialize; at the bottom of the tree a talent unlocks all specializations.',
    requirements: [
      req(r('offense', 2), r('guns_pistol', 1, 'Guns (Pistol)')),
      req(r('mechanics', 2), r('ride', 2)),
      ...all(r('streetwise', 2), r('wilderness', 2), r('acrobatics', 2), r('volition', 3)),
    ],
    specializations: [
      { name: 'Gunslinger', text: 'Focused on ranged attacks.' },
      { name: 'Bladeslinger', text: 'Focused on melee attacks.' },
    ],
    page: 307,
  },
  {
    id: 'rune_gunner',
    name: 'Rune Gunner',
    tagline: 'Arcane bullet enchanter',
    resource: 'MP',
    summary:
      'A damage dealer whose core mechanic is enhancing ranged attacks with special effects and damage. Rune Gunners can go all-in on one super powerful attack, or slow down and enhance every attack with a little something extra.',
    requirements: [
      req(r('offense', 2), r('guns_rifle', 1, 'Guns (Rifle)')),
      ...all(r('arcana', 3), r('history', 3)),
      req(
        perform(['Painting'], 3, 'Perform (Painting) 3'),
        perform(['Writing'], 3, 'Perform (Writing) 3')
      ),
    ],
    specializations: [
      { name: 'Artist', text: 'Can make better use of Forms.' },
      { name: 'Writer', text: 'Can make better use of Sigils.' },
    ],
    page: 313,
  },
  {
    id: 'engineer',
    name: 'Engineer',
    tagline: 'Machine summoner',
    resource: 'AP',
    summary:
      'A summoner that focuses on using summons to distract enemies away from allies. Engineers have two levels of specialization.',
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
    specializations: [
      { name: 'Mech Engie', text: 'Focuses on self buffs.' },
      { name: 'Tech Engie', text: 'Focuses on electric damage.' },
      { name: 'AE Engie', text: 'Focuses on having multiple summons.' },
      {
        name: 'Grand Engineering',
        text: 'Slow but hard hitting, high health summons that take more actions.',
      },
      {
        name: 'Masterful Engineering',
        text: 'Summons that can come out instantly and cost less to summon.',
      },
    ],
    page: 321,
  },
  {
    id: 'crusader',
    name: 'Crusader',
    tagline: 'Healer and protector',
    resource: 'Dice Pool',
    resourceNote: 'Dice Pool uses Perform (Religion).',
    summary:
      'A support focused fighting style. Depending on specialization Crusaders are powerful healers, juggernauts of defense, or focused damage dealers.',
    requirements: [
      ...all(
        r('offense', 2),
        r('defense', 2),
        r('health', 2),
        r('negotiate', 2),
        r('perception', 2)
      ),
      req(perform(['Religion'], 3, 'Perform (Religion) 3')),
    ],
    specialRequirements:
      'To become a Crusader you must complete the four Articles of Faith (see the rulebook, p. 334). Note: the Quick Start on p. 67 lists “Bluff or Negotiate 2” and “Perform (Ritual)”; this app follows the style page.',
    specializations: [
      { name: 'Paladin', text: 'Able to grant allies improved defense.' },
      { name: 'Cleric', text: 'Powerful healer.' },
      { name: 'Templar', text: 'Vicious single target damage.' },
    ],
    page: 333,
  },
  {
    id: 'bard',
    name: 'Bard',
    tagline: 'Singing support buffer',
    resource: 'Dice Pool',
    resourceNote:
      'Dice Pool uses the Perform chosen for the requirement (Sing, Poetry, Comedy, or a specific instrument).',
    summary:
      'Bards focus on dealing sonic damage, and playing songs that grant boons to allies. Bards gain a bonus when they perform skill checks in combat.',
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
        perform(undefined, 3, 'Perform (Sing, Poetry, Comedy, or Specific Musical Instrument) 3', [
          'Religion',
          'Elemental Rite',
          'Painting',
          'Writing',
        ])
      ),
    ],
    specializations: [
      {
        name: 'Poets',
        text: 'Focus less on supporting allies and more on their own damage and effects. Several bonuses for dealing Sonic damage.',
      },
      {
        name: 'Musicians',
        text: 'Focus on granting buffs and boons to allies. They take fewer actions, but their actions affect all allies or enemies at the same time.',
      },
    ],
    page: 345,
  },
  {
    id: 'dragon_monk',
    name: 'Dragon Monk',
    tagline: 'Dragon devoted healer',
    resource: 'Ire',
    summary:
      'A support focused fighting style with strong healing. Each Dragon Monk is dedicated to a different type of Dragon, and it shapes their abilities.',
    requirements: all(
      r('wilderness', 2),
      r('acrobatics', 2),
      r('brawn', 2),
      r('medicine', 3),
      r('perception', 3),
      r('volition', 2)
    ),
    specialRequirements:
      'You can’t take the final Tier 6 talent until you have fought or talked with a Dragon, and earned the Dragon’s blessing.',
    specializations: [
      { name: 'Blood Dragons', text: 'Focus on dealing damage.' },
      { name: 'Shadow Dragons', text: 'Focus on healing and movement.' },
      { name: 'Stone Dragons', text: 'Focus on damage prevention.' },
    ],
    page: 355,
  },
  {
    id: 'abyssalist',
    name: 'Abyssalist',
    tagline: 'Health draining tank',
    resource: 'Stamina',
    summary: 'Abyssalists are damage focused and use their own Stamina as a resource.',
    requirements: all(
      r('offense', 2),
      r('defense', 2),
      r('health', 4),
      r('arcana', 1),
      r('brawn', 1),
      r('medicine', 2),
      r('perception', 1)
    ),
    specializations: [
      {
        name: 'Eldritch Knights',
        text: 'A magic user that doesn’t draw from Fey magic or Arcane knowledge but instead pulls magic directly from their life force.',
      },
      {
        name: 'Progenitors',
        text: 'A plague spreading warrior who drains their own health to corrupt their enemies.',
      },
      {
        name: 'Berserker',
        text: 'A fighter who forgoes any self preservation and gladly gives themselves to the rage and fury of combat.',
      },
    ],
    page: 363,
  },
  {
    id: 'shaper',
    name: 'Shaper',
    tagline: 'Master of earth and water',
    resource: 'Dice Pool',
    resourceNote: 'Dice Pool uses Perform (Elemental Rite).',
    summary:
      'A support focused fighting style. Shapers focus on manipulating the position of everyone in the scene, and changing the terrain to suit their needs.',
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
    specializations: [
      {
        name: 'Hydromancer',
        text: 'Focus on ranged combat, moving enemies around, and restoring health to allies.',
      },
      {
        name: 'Geomancer',
        text: 'Focus on melee combat, changing the terrain in the encounter, and dealing damage.',
      },
    ],
    page: 371,
  },
  {
    id: 'storm_guard',
    name: 'Storm Guard',
    tagline: 'Master of storms and whips',
    resource: 'MP',
    summary:
      'Storm Guard are damage focused, dealing Electric damage with melee attacks that reach across the battlefield.',
    requirements: all(
      r('offense', 3),
      r('health', 1),
      r('bluff', 1),
      r('charm', 1),
      r('intimidate', 2),
      r('arcana', 3),
      r('perception', 2)
    ),
    specializations: [
      {
        name: 'Thunderlord',
        text: 'Casts big expensive abilities with melee strikes between uses.',
      },
      {
        name: 'Elemental Commander',
        text: 'Fight with pure melee prowess enhanced by electric power.',
      },
      {
        name: 'Stormcaller',
        text: 'Uses a constant stream of lower damage, but highly debilitating, abilities.',
      },
    ],
    page: 379,
  },
  {
    id: 'firelord',
    name: 'Firelord',
    tagline: 'Master of fire and fist',
    resource: 'AP',
    summary:
      'A protector focused on dealing Fire damage. Some Firelord abilities can summon allies in combat.',
    requirements: all(
      r('streetwise', 2),
      r('wilderness', 2),
      r('bluff', 2),
      r('medicine', 2),
      r('ride', 2),
      r('volition', 3)
    ),
    specializations: [
      {
        name: 'Ember Defender',
        text: 'Punish enemies for attacking allies, and build walls of fire to protect others.',
      },
      {
        name: 'Burn Overlord',
        text: 'A summoner focused on a very small number of intelligent living flame summons.',
      },
      {
        name: 'Pyro Master',
        text: 'Focuses on dealing fire damage and spreading fire to everyone and themselves.',
      },
    ],
    page: 387,
  },
]

interface GeneratedStyle {
  id: string
  tree: Record<string, string>
  talents: Talent[]
}

const byId = new Map((generated as GeneratedStyle[]).map(s => [s.id, s]))

export const FIGHTING_STYLES: FightingStyle[] = FIGHTING_STYLE_INFO.map(info => {
  const g = byId.get(info.id)
  return { ...info, tree: g?.tree ?? {}, talents: g?.talents ?? [] }
})

export const FIGHTING_STYLE_BY_ID: Record<string, FightingStyle> = Object.fromEntries(
  FIGHTING_STYLES.map(s => [s.id, s])
)
