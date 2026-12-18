import type { SkillId } from '@/data/types'

export const CHARACTER_SCHEMA = 1

export interface RumorEntry {
  text: string
  isTrue: boolean
}

export interface PerformSkill {
  id: string
  name: string
  rank: number
}

export interface GunsRanks {
  pistol: boolean
  rifle: boolean
  shotgun: boolean
  mastery: boolean
}

export interface TalentPick {
  styleId: string
  talentId: string
}

export interface MagicItemEntry {
  id: string
  attuned: boolean
}

export type WeaponKind = 'melee' | 'ranged' | 'gun'

export interface WeaponEntry {
  kind: WeaponKind
  id: string
  note?: string
}

export interface InventoryEntry {
  /** Catalog id (adventuring gear, kits, consumables) or empty for custom items. */
  id?: string
  name: string
  qty: number
  carry: number
  note?: string
}

/** A stored dice roll. Only used while `dice` still matches what the rules ask for. */
export interface StoredRoll {
  dice: string
  total: number
}

export interface CurrentState {
  stamina: number | null
  dodge: number | null
  armor: number | null
  mp: number | null
  ap: number | null
  deftIre: number
  brutalIre: number
  dicePool: number[]
  statuses: Record<string, number>
}

export interface Coins {
  gold: number
  silver: number
  copper: number
}

export interface Character {
  schema: number
  id: string
  name: string
  player: string
  pronouns: string
  level: number
  rumors: RumorEntry[]
  /** Background ids; Gunslinger, Knight and Teacher may repeat. */
  backgrounds: string[]
  ancestries: string[]
  /** Which ancestry provides Stamina, Speed and Health dice when there are several. */
  coreAncestry: string | null
  /** `${ancestryId}.${choiceId}` -> option id (or a number as text, for custom speed). */
  ancestryChoices: Record<string, string>
  skills: Record<SkillId, number>
  guns: GunsRanks
  performs: PerformSkill[]
  /** Languages chosen beyond the fixed ancestry ones. */
  languages: string[]
  developments: string[]
  talents: TalentPick[]
  magicItems: MagicItemEntry[]
  techItems: string[]
  armorId: string
  shieldId: string | null
  weapons: WeaponEntry[]
  inventory: InventoryEntry[]
  coins: Coins
  /** Skill Points spent on silver at creation (1,000s each). */
  spToSilver: number
  rolls: Record<string, StoredRoll>
  current: CurrentState
  notes: string
  appearance: string
  created: number
  updated: number
}

export const SKILL_IDS: SkillId[] = [
  'offense',
  'defense',
  'health',
  'guns',
  'bluff',
  'charm',
  'intimidate',
  'negotiate',
  'arcana',
  'history',
  'streetwise',
  'technology',
  'wilderness',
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

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function emptySkills(): Record<SkillId, number> {
  return Object.fromEntries(SKILL_IDS.map(s => [s, 0])) as Record<SkillId, number>
}

export function newCurrent(): CurrentState {
  return {
    stamina: null,
    dodge: null,
    armor: null,
    mp: null,
    ap: null,
    deftIre: 0,
    brutalIre: 0,
    dicePool: [],
    statuses: {},
  }
}

export function newCharacter(name = 'New Character'): Character {
  const now = Date.now()
  return {
    schema: CHARACTER_SCHEMA,
    id: uid(),
    name,
    player: '',
    pronouns: '',
    level: 1,
    rumors: [
      { text: '', isTrue: true },
      { text: '', isTrue: false },
      { text: '', isTrue: false },
    ],
    backgrounds: [],
    ancestries: [],
    coreAncestry: null,
    ancestryChoices: {},
    skills: emptySkills(),
    guns: { pistol: false, rifle: false, shotgun: false, mastery: false },
    performs: [],
    languages: [],
    developments: [],
    talents: [],
    magicItems: [],
    techItems: [],
    armorId: 'unarmored',
    shieldId: null,
    weapons: [],
    inventory: [{ name: 'Simple clothes', qty: 1, carry: 1, note: 'Free at character creation' }],
    coins: { gold: 0, silver: 0, copper: 0 },
    spToSilver: 0,
    rolls: {},
    current: newCurrent(),
    notes: '',
    appearance: '',
    created: now,
    updated: now,
  }
}

/** Fill in any missing fields (older saves, hand-edited imports). */
export function normalizeCharacter(raw: unknown): Character {
  const base = newCharacter()
  const c = (raw && typeof raw === 'object' ? raw : {}) as Partial<Character>
  const out: Character = { ...base, ...c, schema: CHARACTER_SCHEMA } as Character
  out.id = typeof c.id === 'string' && c.id ? c.id : base.id
  out.skills = { ...emptySkills(), ...(c.skills ?? {}) }
  out.guns = { ...base.guns, ...(c.guns ?? {}) }
  out.current = { ...newCurrent(), ...(c.current ?? {}) }
  out.current.statuses = { ...(c.current?.statuses ?? {}) }
  out.coins = { ...base.coins, ...(c.coins ?? {}) }
  for (const k of [
    'rumors',
    'backgrounds',
    'ancestries',
    'performs',
    'languages',
    'developments',
    'talents',
    'magicItems',
    'techItems',
    'weapons',
    'inventory',
  ] as const) {
    if (!Array.isArray(out[k])) (out as unknown as Record<string, unknown>)[k] = base[k]
  }
  out.level = Math.min(12, Math.max(1, Number(out.level) || 1))
  return out
}
