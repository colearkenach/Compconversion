// Types for Inversion RPG game data. Hand-written tables live beside this file;
// long lists are extracted from the rulebook into ./generated (see
// scripts/rulebook/extract.py).

export type SkillCategory = 'combat' | 'social' | 'knowledge' | 'action'

export type SkillId =
  | 'offense'
  | 'defense'
  | 'health'
  | 'guns'
  | 'bluff'
  | 'charm'
  | 'intimidate'
  | 'negotiate'
  | 'arcana'
  | 'history'
  | 'streetwise'
  | 'technology'
  | 'wilderness'
  | 'acrobatics'
  | 'brawn'
  | 'finesse'
  | 'mechanics'
  | 'medicine'
  | 'perception'
  | 'perform'
  | 'ride'
  | 'stealth'
  | 'volition'

export interface Ability {
  name: string
  /** e.g. "Free Action • Once per Rest" */
  usage?: string
  range?: string
  requires?: string
  cost?: string
  /** Markdown-ish text: lines starting with "- " are bullets. */
  effect: string
}

export interface Skill {
  id: SkillId
  name: string
  category: SkillCategory
  summary: string
  notes: string[]
  /** Index 0 = rank 1. Empty string when the rank only adds +1. */
  ranks: string[]
  /** Rank-5 (or other) ability granted by the skill. */
  abilities?: Ability[]
}

export interface AncestryOption {
  id: string
  name: string
  text: string
}

export interface AncestryChoice {
  id: string
  label: string
  options: AncestryOption[]
}

export interface Ancestry {
  id: string
  name: string
  tagline: string
  summary: string
  size: 'Small' | 'Medium' | 'Large' | 'Varies'
  /** Speed in spaces (5 ft each); null when set by a choice. */
  speed: number | null
  /** Resolve at character creation. */
  resolve: { flat: number; dice: string }
  /** Dice added to max Resolve per Health rank. */
  healthDice: string
  languages: string[]
  /** Number of extra languages of the player's choice. */
  languageChoices: number
  startingSilver: number
  skillPoints?: number
  traits: string[]
  choices?: AncestryChoice[]
  ability: Ability
  names: string
  note?: string
}

export interface Background {
  id: string
  name: string
  roll: string
  text: string
  repeatable?: boolean
}

export interface Rumor {
  table: number
  roll: number
  text: string
}

export interface Language {
  name: string
  description: string
}

export interface StatusEffect {
  name: string
  effect: string
}

export interface DamageType {
  name: string
  sources: string
  ignoresArmor?: boolean
}

export interface CombatAction {
  name: string
  cost: string
  description: string
}

export interface ArmorItem {
  id: string
  name: string
  type: 'Cloth' | 'Light' | 'Heavy' | 'N/A'
  /** Stamina dice the armor gives, e.g. "4D6"; '' for none. */
  stamina: string
  armor: number
  /** Speed change in feet. */
  speed: number
  property: string
  cost: number | null
}

export interface ShieldItem {
  id: string
  name: string
  type: 'Light' | 'Heavy'
  /** Stamina dice added, e.g. "2D6"; "-1 Dice" removes a die; '' for none. */
  stamina: string
  armor: number
  /** Speed change in feet. */
  speed: number
  property: string
  cost: number
}

export interface Masterwork {
  id: string
  name: string
  material: string
  effect: string
  cost: number
}

export type WeaponTier = 'Basic' | 'Skilled' | 'Expert'

export interface MeleeWeapon {
  id: string
  name: string
  tier: WeaponTier
  type: string
  damage: string
  crit: string
  property: string
  cost: number | null
}

export interface RangedWeapon {
  id: string
  name: string
  tier: WeaponTier
  type: string
  damage: string
  crit: string
  /** e.g. "25 ft" */
  range: string
  property: string
  cost: number
}

export interface Gun {
  id: string
  name: string
  type: 'Pistol' | 'Rifle' | 'Shotgun'
  load: string
  damage: string
  closeRange: string
  range: string
  property: string
  cost: number
}

export interface Ammo {
  id: string
  name: string
  damage: string
  cost: number
}

export interface SpecialAmmo extends Ammo {
  /** Arrow, Bolt, Stone, Round, Cartridge, Shell or All. */
  type: string
  property: string
}

export interface Property {
  name: string
  text: string
}

export interface Consumable {
  id: string
  name: string
  type: string
  summary: string
  description: string
  cost: number | null
}

/** Beta 3 gear kits. Kept for old saves; Beta 4.2 has no kits. */
export interface GearKit {
  id: string
  name: string
  summary: string
  cost: number | null
}

export interface AdventuringGear {
  id: string
  name: string
  category: string
  carry: number
  summary: string
  description: string
  cost: number | null
  costText: string
}

export interface Mount {
  id: string
  name: string
  /** Ride rank needed. */
  ride: number
  loyalty: string
  size: string
  carry: number
  /** Feet. */
  speed: number
  description: string
  cost: number | null
}

export interface Development {
  id: string
  name: string
  category: string
  cost: number
  requires: string
  description: string
}

export interface MagicItem {
  id: string
  name: string
  slot: string
  attune: number | null
  flavor: string
  description: string
}

export interface TechItem {
  id: string
  name: string
  slot: string
  techLevel: number
  flavor: string
  description: string
}

export interface TalentAbility {
  name: string
  usage?: string
  range?: string
  requires?: string
  cost?: string
  effect: string
}

export interface Talent {
  id: string
  name: string
  cost: number
  /** Tier 1 (core), 2, or 3 (needs four Tier 2 talents). */
  tier: number | null
  /** Skill requirements, or "Four Tier 2 talents." */
  requires?: string
  links: string
  description: string
  abilities: TalentAbility[]
}

export type GunRank = 'pistol' | 'rifle' | 'shotgun' | 'mastery'

export interface RequirementOption {
  /** A skill rank, or a specific Guns rank (which has no number). */
  skill: SkillId | 'guns_pistol' | 'guns_rifle' | 'guns_shotgun'
  rank: number
  /** For Perform: the accepted instance names. Omitted = any Perform. */
  perform?: string[]
  /** For Perform: instance names that do not count (used for Bard). */
  performExclude?: string[]
  label: string
}

export interface StyleRequirement {
  /** Any one of these satisfies the requirement. */
  anyOf: RequirementOption[]
}

export type CombatResource = 'Ire' | 'MP' | 'FP' | 'Influence' | 'Resolve'

export interface Specialization {
  name: string
  text: string
}

/** Hand-written metadata for a fighting style. */
export interface FightingStyleInfo {
  id: string
  name: string
  tagline: string
  resource: CombatResource
  /** For Influence styles: which Perform drives the pool. */
  resourceNote?: string
  summary: string
  requirements: StyleRequirement[]
  specialRequirements?: string
  specializations: Specialization[]
  page: number
}

export interface FightingStyle extends FightingStyleInfo {
  /** Tier number -> talent names separated by " | ". */
  tree: Record<string, string>
  talents: Talent[]
}
