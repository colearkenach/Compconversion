import { ANCESTRY_BY_ID } from '@/data/ancestries'
import {
  ARMOR,
  SHIELDS,
  MELEE_DAMAGE_BY_RANK,
  MELEE_WEAPONS,
  RANGED_WEAPONS,
  GUNS,
} from '@/data/equipment'
import { TECH_ITEMS } from '@/data'
import { FIGHTING_STYLE_BY_ID } from '@/data/fightingStyles'
import type { Ancestry } from '@/data/types'
import type { Character, CoreAttribute, OverridableStat, TrackerKey } from './character'
import { diceAverage, diceMax } from './dice'
import { diceSource, type DiceSource } from './rolls'

export interface StatLine {
  label: string
  value: number
}

export interface Stat {
  value: number
  lines: StatLine[]
}

const sum = (lines: StatLine[]) => lines.reduce((s, l) => s + l.value, 0)
const stat = (lines: StatLine[]): Stat => ({
  value: sum(lines),
  lines: lines.filter(l => l.value !== 0 || lines.length === 1),
})

export function coreAncestry(c: Character): Ancestry | undefined {
  const id =
    c.coreAncestry && c.ancestries.includes(c.coreAncestry) ? c.coreAncestry : c.ancestries[0]
  return id ? ANCESTRY_BY_ID[id] : undefined
}

/** The ancestry a core attribute comes from. With Unique Ancestry each one can differ. */
export function coreFor(c: Character, attr: CoreAttribute): Ancestry | undefined {
  const id = c.coreFrom?.[attr]
  if (id && c.ancestries.includes(id)) return ANCESTRY_BY_ID[id]
  return coreAncestry(c)
}

/** Grid spaces to feet: each space is 5 feet. */
export const FEET_PER_SPACE = 5
export const feet = (spaces: number) => `${spaces * FEET_PER_SPACE} ft (${spaces})`

const choice = (c: Character, ancestry: string, id: string) =>
  c.ancestries.includes(ancestry) ? c.ancestryChoices[`${ancestry}.${id}`] : undefined

export function armorOf(c: Character) {
  return ARMOR.find(a => a.id === c.armorId) ?? ARMOR[0]
}

export function shieldOf(c: Character) {
  return c.shieldId ? SHIELDS.find(s => s.id === c.shieldId) : undefined
}

function bestBackpack(c: Character): 'backpack' | 'backpack_haulers' | null {
  const ids = new Set(c.inventory.map(i => i.id))
  if (ids.has('backpack_haulers')) return 'backpack_haulers'
  if (ids.has('backpack')) return 'backpack'
  return null
}

/** Every dice roll that feeds maximum Resolve. */
export function resolveDice(c: Character): DiceSource[] {
  const core = coreFor(c, 'resolve')
  const healthFrom = coreFor(c, 'health')
  const out: DiceSource[] = []
  if (core?.resolve.dice)
    out.push(diceSource(c, 'resolve:ancestry', `${core.name} base`, core.resolve.dice))
  const health = Math.min(4, c.skills.health ?? 0)
  if (healthFrom?.healthDice) {
    // Ranks 1-3 roll the ancestry's Health dice; rank 4 takes their max result.
    for (let i = 1; i <= Math.min(3, health); i++)
      out.push(diceSource(c, `resolve:health${i}`, `Health rank ${i}`, healthFrom.healthDice))
  }
  if (c.backgrounds.includes('mysterious_past'))
    out.push(diceSource(c, 'resolve:mysterious_past', 'Mysterious Past', '2D4+4'))
  if (choice(c, 'gnome', 'gift') === 'resolve')
    out.push(diceSource(c, 'resolve:gnome', 'Gnome trait', '2D4'))
  if (choice(c, 'off_world', 'edge') === 'resolve')
    out.push(diceSource(c, 'resolve:offworld_edge', 'Off World trait', '1D6'))
  if (choice(c, 'off_world', 'physiology') === 'resolve')
    out.push(diceSource(c, 'resolve:offworld_physiology', 'Off World trait', '1D6'))
  return out
}

/** Vendris deep scars chosen at creation (0-3). */
export function vendrisScars(c: Character): number {
  return Math.min(3, Math.max(0, Number(choice(c, 'vendris', 'scars') ?? 0) || 0))
}

export function maxResolve(c: Character): Stat & { dice: DiceSource[] } {
  const core = coreFor(c, 'resolve')
  const healthFrom = coreFor(c, 'health')
  const dice = resolveDice(c)
  const lines: StatLine[] = []
  if (core) lines.push({ label: `${core.name} (flat)`, value: core.resolve.flat })
  for (const d of dice)
    lines.push({ label: `${d.label} (${d.dice}${d.rolled ? '' : ', avg'})`, value: d.value })
  if ((c.skills.health ?? 0) >= 4 && healthFrom?.healthDice)
    lines.push({
      label: `Health rank 4 (max ${healthFrom.healthDice})`,
      value: diceMax(healthFrom.healthDice),
    })
  if (choice(c, 'off_world', 'form') === 'custom')
    lines.push({ label: 'Off World custom form', value: -5 })
  if (choice(c, 'off_world', 'edge') === 'initiative')
    lines.push({ label: 'Off World D20 initiative', value: -6 })
  const scars = vendrisScars(c)
  if (scars) lines.push({ label: `Vendris deep scars (${scars})`, value: -4 * scars })
  return { ...stat(lines), dice }
}

/** Die sizes ("4D6" -> [6, 6, 6, 6]) from a dice expression; flat numbers are ignored. */
export function diceList(expr: string): number[] {
  const out: number[] = []
  for (const m of expr.matchAll(/(\d*)\s*[dD]\s*(\d+)/g)) {
    const n = m[1] ? Number(m[1]) : 1
    for (let i = 0; i < n; i++) out.push(Number(m[2]))
  }
  return out
}

export interface StaminaPool {
  /** Die sizes, largest first. */
  dice: number[]
  lines: { label: string; dice: string }[]
  overridden: boolean
}

/** The Stamina dice pool from armor (or clothes) and shield, filled at the start of the day. */
export function staminaPool(c: Character): StaminaPool {
  const lines: { label: string; dice: string }[] = []
  let dice: number[] = []
  const a = armorOf(c)
  if (a.stamina) {
    lines.push({
      label: a.id === 'unarmored' ? 'Clothes / unarmored' : `${a.name} armor`,
      dice: a.stamina,
    })
    dice.push(...diceList(a.stamina))
  }
  const sh = shieldOf(c)
  if (sh?.stamina) {
    lines.push({ label: `${sh.name} shield`, dice: sh.stamina })
    if (/^-\s*1\s*Dice/i.test(sh.stamina)) {
      dice.sort((x, y) => y - x)
      dice.pop()
    } else dice.push(...diceList(sh.stamina))
  }
  const manual = c.staminaOverride?.trim()
  if (manual) {
    dice = diceList(manual)
    lines.push({ label: 'Set by hand', dice: manual })
  }
  dice.sort((x, y) => y - x)
  return { dice, lines, overridden: !!manual }
}

export const describeDice = (dice: number[]): string => {
  const counts = new Map<number, number>()
  for (const d of dice) counts.set(d, (counts.get(d) ?? 0) + 1)
  return (
    [...counts.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([d, n]) => `${n}D${d}`)
      .join(' + ') || 'none'
  )
}

export function speed(c: Character): Stat {
  const core = coreFor(c, 'speed')
  const lines: StatLine[] = []
  const spaces = (feetValue: number) => Math.round(feetValue / FEET_PER_SPACE)
  if (core) {
    let base = core.speed ?? 5
    if (core.id === 'off_world') {
      const form = choice(c, 'off_world', 'form')
      base =
        form === 'small'
          ? 4
          : form === 'custom'
            ? Math.min(6, Number(c.ancestryChoices['off_world.speed']) || 5)
            : 5
    }
    lines.push({ label: core.name, value: base })
  }
  const armor = armorOf(c)
  if (armor.speed) lines.push({ label: `${armor.name} armor`, value: spaces(armor.speed) })
  const shield = shieldOf(c)
  if (shield?.speed) lines.push({ label: `${shield.name} shield`, value: spaces(shield.speed) })
  if (c.backgrounds.includes('pathfinder')) lines.push({ label: 'Pathfinder', value: 1 })
  if ((c.skills.ride ?? 0) >= 4) lines.push({ label: 'Ride rank 4', value: 1 })
  if (choice(c, 'off_world', 'edge') === 'action_skill')
    lines.push({ label: 'Off World trait', value: -1 })
  if (bestBackpack(c) === 'backpack_haulers') lines.push({ label: 'Haulers backpack', value: -2 })
  const s = stat(lines)
  if (c.ancestries.includes('dwarf') && s.value < 4) {
    s.lines.push({ label: 'Dwarf: minimum 4', value: 4 - s.value })
    s.value = 4
  }
  return s
}

export function armor(c: Character): Stat {
  const a = armorOf(c)
  const lines: StatLine[] = [{ label: `${a.name} armor`, value: a.armor }]
  const shield = shieldOf(c)
  if (shield?.armor) lines.push({ label: `${shield.name} shield`, value: shield.armor })
  return stat(lines)
}

/** Free Brace Armor actions per scene: Fortify X on armor and shield, plus Bodyguard. */
export function freeBraces(c: Character): StatLine[] {
  const out: StatLine[] = []
  const fortify = (label: string, property: string) => {
    const m = property.match(/Fortify (\d+)/)
    if (m) out.push({ label, value: Number(m[1]) })
  }
  const a = armorOf(c)
  fortify(`${a.name} armor`, a.property)
  const sh = shieldOf(c)
  if (sh) fortify(`${sh.name} shield`, sh.property)
  if (c.backgrounds.includes('bodyguard')) out.push({ label: 'Bodyguard', value: 1 })
  return out
}

export function maxMp(c: Character): Stat {
  const lines: StatLine[] = [{ label: 'Arcana × 10', value: (c.skills.arcana ?? 0) * 10 }]
  if (c.backgrounds.includes('mage_initiate')) lines.push({ label: 'Mage Initiate', value: 20 })
  if (choice(c, 'gnome', 'gift') === 'mp') lines.push({ label: 'Gnome trait', value: 10 })
  if (c.weapons.some(w => w.kind === 'ranged' && w.id === 'vendren_bow'))
    lines.push({ label: 'Mage Bolts (Vendren Bow)', value: 20 })
  const scars = vendrisScars(c)
  if (scars)
    lines.push({
      label: `Vendris deep scars (${scars * 2}D6, avg)`,
      value: diceAverage(`${scars * 2}D6`),
    })
  return stat(lines)
}

export function carryLoad(c: Character): Stat {
  const lines: StatLine[] = [
    { label: 'Base', value: 10 },
    { label: 'Brawn × 2', value: (c.skills.brawn ?? 0) * 2 },
  ]
  if (c.backgrounds.includes('explorer')) lines.push({ label: 'Explorer', value: 3 })
  if (c.ancestries.includes('cypher')) lines.push({ label: 'Cypher storage unit', value: 1 })
  const bag = bestBackpack(c)
  if (bag === 'backpack') lines.push({ label: 'Backpack', value: 6 })
  if (bag === 'backpack_haulers') lines.push({ label: 'Haulers backpack', value: 12 })
  return stat(lines)
}

function weaponProperty(c: Character, i: number): string {
  const w = c.weapons[i]
  const list = w.kind === 'melee' ? MELEE_WEAPONS : w.kind === 'ranged' ? RANGED_WEAPONS : GUNS
  return list.find(x => x.id === w.id)?.property ?? ''
}

export function carried(c: Character): Stat {
  const lines: StatLine[] = []
  const a = armorOf(c)
  if (a.id !== 'unarmored') lines.push({ label: `${a.name} armor`, value: 2 })
  if (c.shieldId) lines.push({ label: 'Shield', value: 1 })
  c.weapons.forEach((w, i) => {
    if (w.id === 'fist_no_weapon' || w.id === 'improvised_weapon') return
    lines.push({
      label: w.id.replace(/_/g, ' '),
      value: /Two-Hand/.test(weaponProperty(c, i)) ? 2 : 1,
    })
  })
  const items = c.inventory.reduce((s, i) => s + i.carry * i.qty, 0)
  if (items) lines.push({ label: 'Inventory', value: items })
  const coins = c.coins.gold + c.coins.silver + c.coins.copper
  if (coins >= 500) lines.push({ label: 'Coins (1 per 500)', value: Math.floor(coins / 500) })
  return stat(lines)
}

export function techLevelUsed(c: Character): number {
  const remnantTech =
    c.ancestries.includes('remnant') && c.ancestryChoices['remnant.core'] === 'tech'
  return c.techItems.reduce((s, id) => {
    const lvl = TECH_ITEMS.find(t => t.id === id)?.techLevel ?? 0
    return s + (remnantTech ? Math.max(1, lvl - 1) : lvl)
  }, 0)
}

export function meleeDamage(c: Character) {
  return MELEE_DAMAGE_BY_RANK[Math.min(5, c.skills.offense ?? 0)]
}

export type OverStat = Stat & { overridden: boolean; computed: number }

export interface DerivedStats {
  resolve: OverStat & { dice: DiceSource[] }
  stamina: StaminaPool
  speed: OverStat
  armor: OverStat
  freeBraces: Stat
  mp: OverStat
  fp: OverStat
  deftIre: OverStat
  brutalIre: OverStat
  influence: OverStat
  carry: OverStat
  carried: Stat
  techCapacity: number
  techUsed: number
  meleeDamage: { oneHand: string; twoHand: string }
  size: string
}

/** Replace a computed stat with the player's own value, keeping the breakdown visible. */
function override<T extends Stat>(
  c: Character,
  key: OverridableStat,
  s: T
): T & { overridden: boolean; computed: number } {
  const v = c.overrides?.[key]
  if (v == null || Number.isNaN(Number(v))) return { ...s, overridden: false, computed: s.value }
  return {
    ...s,
    value: Number(v),
    lines: [
      ...s.lines,
      { label: `Set by hand (calculated ${s.value})`, value: Number(v) - s.value },
    ],
    overridden: true,
    computed: s.value,
  }
}

const one = (label: string, value: number): Stat => ({ value, lines: [{ label, value }] })

/** Which combat resources the character's talents use. */
export function resourcesInUse(c: Character): Set<string> {
  const used = new Set<string>()
  for (const t of c.talents) {
    const r = FIGHTING_STYLE_BY_ID[t.styleId]?.resource
    if (r) used.add(r)
  }
  return used
}

/** Whether a tracker is shown: the player's choice, else automatic. */
export function trackerVisible(c: Character, key: TrackerKey, s: DerivedStats): boolean {
  const choiceMade = c.trackers?.[key]
  if (choiceMade != null) return choiceMade
  const used = resourcesInUse(c)
  switch (key) {
    case 'mp':
      return s.mp.value > 0
    case 'fp':
      return used.has('FP')
    case 'ire':
      return used.has('Ire')
    case 'influence':
      return used.has('Influence')
  }
}

export function derivedStats(c: Character): DerivedStats {
  const core = coreFor(c, 'size')
  let size: string = core?.size ?? '—'
  const form = choice(c, 'off_world', 'form')
  if (core?.id === 'off_world')
    size =
      form === 'small' ? 'Small' : form === 'medium' ? 'Medium' : form === 'custom' ? 'Custom' : '—'
  return {
    resolve: { ...override(c, 'resolve', maxResolve(c)), dice: resolveDice(c) },
    stamina: staminaPool(c),
    speed: override(c, 'speed', speed(c)),
    armor: override(c, 'armor', armor(c)),
    freeBraces: stat(freeBraces(c)),
    mp: override(c, 'mp', maxMp(c)),
    fp: override(c, 'fp', one('Volition × 3', (c.skills.volition ?? 0) * 3)),
    deftIre: override(c, 'deftIre', one('Acrobatics rank', c.skills.acrobatics ?? 0)),
    brutalIre: override(c, 'brutalIre', one('Brawn rank', c.skills.brawn ?? 0)),
    influence: override(
      c,
      'influence',
      one('Highest Perform rank × 2', Math.max(0, ...c.performs.map(p => p.rank)) * 2)
    ),
    carry: override(c, 'carry', carryLoad(c)),
    carried: carried(c),
    techCapacity: (c.skills.technology ?? 0) * 2,
    techUsed: techLevelUsed(c),
    meleeDamage: meleeDamage(c),
    size,
  }
}
