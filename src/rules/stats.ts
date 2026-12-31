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

/** Every dice roll that feeds maximum Stamina. */
export function staminaDice(c: Character): DiceSource[] {
  const core = coreFor(c, 'stamina')
  const healthFrom = coreFor(c, 'health')
  const out: DiceSource[] = []
  if (core?.stamina.dice)
    out.push(diceSource(c, 'stamina:ancestry', `${core.name} base`, core.stamina.dice))
  const health = c.skills.health ?? 0
  if (healthFrom?.healthDice) {
    for (let i = 1; i <= health; i++)
      out.push(diceSource(c, `stamina:health${i}`, `Health rank ${i}`, healthFrom.healthDice))
  }
  if (c.backgrounds.includes('mysterious_past'))
    out.push(diceSource(c, 'stamina:mysterious_past', 'Mysterious Past', '2D4+4'))
  if (choice(c, 'gnome', 'gift') === 'stamina')
    out.push(diceSource(c, 'stamina:gnome', 'Gnome gift', '2D4'))
  if (choice(c, 'off_world', 'edge') === 'stamina')
    out.push(diceSource(c, 'stamina:offworld_edge', 'Off-World edge', '1D6'))
  if (choice(c, 'off_world', 'physiology') === 'stamina')
    out.push(diceSource(c, 'stamina:offworld_physiology', 'Off-World physiology', '1D6'))
  return out
}

export function maxStamina(c: Character): Stat & { dice: DiceSource[] } {
  const core = coreFor(c, 'stamina')
  const dice = staminaDice(c)
  const lines: StatLine[] = []
  if (core) lines.push({ label: `${core.name} (flat)`, value: core.stamina.flat })
  for (const d of dice)
    lines.push({ label: `${d.label} (${d.dice}${d.rolled ? '' : ', avg'})`, value: d.value })
  const health = c.skills.health ?? 0
  if (health >= 4) lines.push({ label: 'Health rank 4', value: 3 })
  if (health >= 5) lines.push({ label: 'Health rank 5', value: 6 })
  if (choice(c, 'off_world', 'form') === 'custom')
    lines.push({ label: 'Off-World custom form', value: -5 })
  if (choice(c, 'off_world', 'edge') === 'initiative')
    lines.push({ label: 'Off-World D20 initiative', value: -6 })
  const armor = armorOf(c)
  if (armor.stamina) lines.push({ label: `${armor.name} armor`, value: armor.stamina })
  return { ...stat(lines), dice }
}

export function speed(c: Character): Stat {
  const core = coreFor(c, 'speed')
  const lines: StatLine[] = []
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
  lines.push({ label: `${armor.name} armor`, value: armor.speed })
  const shield = shieldOf(c)
  if (shield) lines.push({ label: `${shield.name} shield`, value: shield.speed })
  if (c.backgrounds.includes('pathfinder')) lines.push({ label: 'Pathfinder', value: 1 })
  if ((c.skills.ride ?? 0) >= 3) lines.push({ label: 'Ride rank 3', value: 1 })
  if (choice(c, 'colossus', 'build') === 'stonekin') lines.push({ label: 'Stonekin', value: -1 })
  if (choice(c, 'off_world', 'edge') === 'action_skill')
    lines.push({ label: 'Off-World edge', value: -1 })
  if (bestBackpack(c) === 'backpack_haulers') lines.push({ label: 'Haulers backpack', value: -2 })
  const s = stat(lines)
  if (c.ancestries.includes('dwarf') && s.value < 4) {
    s.lines.push({ label: 'Dwarf: minimum 4', value: 4 - s.value })
    s.value = 4
  }
  return s
}

export function dodge(c: Character): Stat {
  const armor = armorOf(c)
  const lines: StatLine[] = [{ label: `${armor.name} armor`, value: armor.dodge }]
  const shield = shieldOf(c)
  if (shield) lines.push({ label: `${shield.name} shield`, value: shield.dodge })
  if (choice(c, 'colossus', 'build') === 'broadsides')
    lines.push({ label: 'Broadsides', value: -1 })
  return stat(lines)
}

export function armor(c: Character): Stat {
  const a = armorOf(c)
  const lines: StatLine[] = [{ label: `${a.name} armor`, value: a.armor }]
  const shield = shieldOf(c)
  if (shield) lines.push({ label: `${shield.name} shield`, value: shield.armor })
  if (c.backgrounds.includes('bodyguard')) lines.push({ label: 'Bodyguard', value: 1 })
  if (choice(c, 'colossus', 'build') === 'stonekin') lines.push({ label: 'Stonekin', value: 1 })
  return stat(lines)
}

export function maxMp(c: Character): Stat {
  const lines: StatLine[] = [{ label: 'Arcana × 10', value: (c.skills.arcana ?? 0) * 10 }]
  if (c.backgrounds.includes('mage_initiate')) lines.push({ label: 'Mage Initiate', value: 20 })
  if (choice(c, 'gnome', 'gift') === 'mp') lines.push({ label: 'Gnome gift', value: 10 })
  if (c.weapons.some(w => w.kind === 'ranged' && w.id === 'vendren_infused'))
    lines.push({ label: 'Mage Bolts', value: 20 })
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
    if (w.id === 'fist_no_weapon') return
    lines.push({
      label: w.id.replace(/_/g, ' '),
      value: /Two-Hand/.test(weaponProperty(c, i)) ? 2 : 1,
    })
  })
  const items = c.inventory.reduce((s, i) => s + i.carry * i.qty, 0)
  if (items) lines.push({ label: 'Inventory', value: items })
  const coins = c.coins.gold + c.coins.silver + c.coins.copper
  if (coins >= 1000) lines.push({ label: 'Coins (1 per 1,000)', value: Math.floor(coins / 1000) })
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
  stamina: OverStat & { dice: DiceSource[] }
  speed: OverStat
  dodge: OverStat
  armor: OverStat
  mp: OverStat
  ap: OverStat
  deftIre: OverStat
  brutalIre: OverStat
  dicePool: OverStat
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
    case 'ap':
      return used.has('AP')
    case 'ire':
      return used.has('Ire')
    case 'dicePool':
      return used.has('Dice Pool')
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
    stamina: { ...override(c, 'stamina', maxStamina(c)), dice: staminaDice(c) },
    speed: override(c, 'speed', speed(c)),
    dodge: override(c, 'dodge', dodge(c)),
    armor: override(c, 'armor', armor(c)),
    mp: override(c, 'mp', maxMp(c)),
    ap: override(c, 'ap', one('Volition × 3', (c.skills.volition ?? 0) * 3)),
    deftIre: override(c, 'deftIre', one('Acrobatics rank', c.skills.acrobatics ?? 0)),
    brutalIre: override(c, 'brutalIre', one('Brawn rank', c.skills.brawn ?? 0)),
    dicePool: override(
      c,
      'dicePool',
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
