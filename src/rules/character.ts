import type { SkillId } from '@/data/types'

export const CHARACTER_SCHEMA = 3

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
  /** Current Resolve (hit points); null = full. */
  resolve: number | null
  /** Die sizes left in the Stamina pool; null = full pool. */
  stamina: number[] | null
  /** Current Armor; null = full. */
  armor: number | null
  mp: number | null
  fp: number | null
  deftIre: number
  brutalIre: number
  /** Influence dice (sizes). */
  influence: number[]
  statuses: Record<string, number>
  /** Rounds you took damage while at 0 Resolve. */
  dying: number
  /** Brace Armor actions used this scene (for Fortify). */
  braces: number
  /** Short rests taken today (two per day). */
  shortRests: number
}

/** Which ancestry each core attribute comes from (Unique Ancestry lets you mix them). */
export type CoreAttribute = 'resolve' | 'speed' | 'health' | 'size' | 'silver'
export const CORE_ATTRIBUTES: { key: CoreAttribute; label: string }[] = [
  { key: 'resolve', label: 'Base Resolve' },
  { key: 'speed', label: 'Speed' },
  { key: 'health', label: 'Health dice' },
  { key: 'size', label: 'Size' },
  { key: 'silver', label: 'Starting silver' },
]

/** Stats a player can set by hand on a finished sheet. */
export type OverridableStat =
  | 'resolve'
  | 'speed'
  | 'armor'
  | 'mp'
  | 'fp'
  | 'carry'
  | 'deftIre'
  | 'brutalIre'
  | 'influence'

/** Trackers that can be shown or hidden on the sheet; null = automatic. */
export type TrackerKey = 'mp' | 'fp' | 'ire' | 'influence'

export interface CustomBackground {
  id: string
  name: string
  text: string
}

export interface BudgetLogEntry {
  at: number
  label: string
  sp: number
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
  /** Portrait as a data URL (resized before saving). */
  portrait: string | null
  level: number
  rumors: RumorEntry[]
  /** Background ids; Gunslinger, Knight and Teacher may repeat. */
  backgrounds: string[]
  ancestries: string[]
  /** Which ancestry provides Resolve, Speed and Health dice when there are several. */
  coreAncestry: string | null
  /** Per-attribute source ancestry; falls back to coreAncestry, then the first ancestry. */
  coreFrom: Partial<Record<CoreAttribute, string>>
  customBackgrounds: CustomBackground[]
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
  /** Took the shared story step of starting wealth (+150s). */
  sharedStory: boolean
  rolls: Record<string, StoredRoll>
  overrides: Partial<Record<OverridableStat, number>>
  /** Stamina pool set by hand, e.g. "4D6 + 1D8"; null = from armor and shield. */
  staminaOverride: string | null
  trackers: Partial<Record<TrackerKey, boolean>>
  /** Purchases made while over the Skill Point budget, oldest first. */
  budgetLog: BudgetLogEntry[]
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
    resolve: null,
    stamina: null,
    armor: null,
    mp: null,
    fp: null,
    deftIre: 0,
    brutalIre: 0,
    influence: [],
    statuses: {},
    dying: 0,
    braces: 0,
    shortRests: 0,
  }
}

export function newCharacter(name = 'New Character'): Character {
  const now = Date.now()
  return {
    schema: CHARACTER_SCHEMA,
    id: uid(),
    name,
    player: '',
    portrait: null,
    level: 1,
    rumors: [
      { text: '', isTrue: true },
      { text: '', isTrue: false },
      { text: '', isTrue: false },
    ],
    backgrounds: [],
    ancestries: [],
    coreAncestry: null,
    coreFrom: {},
    customBackgrounds: [],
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
    sharedStory: true,
    rolls: {},
    overrides: {},
    staminaOverride: null,
    trackers: {},
    budgetLog: [],
    current: newCurrent(),
    notes: '',
    appearance: '',
    created: now,
    updated: now,
  }
}

type Loose = Record<string, unknown>
const rename = (o: unknown, from: string, to: string) => {
  if (!o || typeof o !== 'object') return
  const r = o as Loose
  if (from in r) {
    if (!(to in r)) r[to] = r[from]
    delete r[from]
  }
}

/**
 * Schema 2 (Beta 3) to 3 (Beta 4.2): Stamina became Resolve, AP became Focus
 * Points, the Dice Pool became Influence, Dodge is now spent from the Stamina
 * dice pool, and Skill Points can no longer be traded for silver.
 */
function migrateToBeta42(c: Loose) {
  const cur = (c.current ?? {}) as Loose
  if ('stamina' in cur && !Array.isArray(cur.stamina) && !('resolve' in cur)) {
    cur.resolve = cur.stamina
    delete cur.stamina
  }
  rename(cur, 'ap', 'fp')
  rename(cur, 'dicePool', 'influence')
  delete cur.dodge
  c.current = cur
  for (const k of ['overrides', 'trackers'] as const) {
    rename(c[k], 'stamina', 'resolve')
    rename(c[k], 'ap', 'fp')
    rename(c[k], 'dicePool', 'influence')
    if (c[k] && typeof c[k] === 'object') delete (c[k] as Loose).dodge
  }
  rename(c.coreFrom, 'stamina', 'resolve')
  if (c.rolls && typeof c.rolls === 'object') {
    const rolls = { ...(c.rolls as Loose) }
    for (const k of Object.keys(rolls))
      if (k.startsWith('stamina:')) {
        rolls[`resolve:${k.slice(8)}`] = rolls[k]
        delete rolls[k]
      }
    c.rolls = rolls
  }
  delete c.spToSilver
}

/** Fill in any missing fields (older saves, hand-edited imports). */
export function normalizeCharacter(raw: unknown): Character {
  const base = newCharacter()
  const c = (raw && typeof raw === 'object' ? { ...(raw as Loose) } : {}) as Partial<Character>
  if (typeof c.schema !== 'number' || c.schema < 3) {
    const loose = c as Loose
    for (const k of ['current', 'overrides', 'trackers', 'coreFrom'])
      if (loose[k] && typeof loose[k] === 'object') loose[k] = { ...(loose[k] as Loose) }
    migrateToBeta42(loose)
  }
  const out: Character = { ...base, ...c, schema: CHARACTER_SCHEMA } as Character
  out.id = typeof c.id === 'string' && c.id ? c.id : base.id
  out.skills = { ...emptySkills(), ...(c.skills ?? {}) }
  out.guns = { ...base.guns, ...(c.guns ?? {}) }
  out.current = { ...newCurrent(), ...(c.current ?? {}) }
  out.current.statuses = { ...(c.current?.statuses ?? {}) }
  if (!Array.isArray(out.current.influence)) out.current.influence = []
  if (out.current.stamina != null && !Array.isArray(out.current.stamina)) out.current.stamina = null
  if (typeof out.staminaOverride !== 'string') out.staminaOverride = null
  if (typeof out.sharedStory !== 'boolean') out.sharedStory = true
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
    'customBackgrounds',
    'budgetLog',
  ] as const) {
    if (!Array.isArray(out[k])) (out as unknown as Record<string, unknown>)[k] = base[k]
  }
  for (const k of ['coreFrom', 'overrides', 'trackers', 'rolls'] as const) {
    const v = out[k]
    if (!v || typeof v !== 'object' || Array.isArray(v))
      (out as unknown as Record<string, unknown>)[k] = {}
  }
  // Schema 1 had a pronouns field; it was dropped from the sheet.
  delete (out as unknown as Record<string, unknown>).pronouns
  if (typeof out.portrait !== 'string') out.portrait = null
  out.level = Math.min(12, Math.max(1, Number(out.level) || 1))
  return out
}
