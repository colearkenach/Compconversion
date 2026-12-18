// Single entry point for game data.
import adventuringGear from './generated/adventuring_gear.json'
import consumables from './generated/consumables.json'
import developments from './generated/developments.json'
import gearKits from './generated/gear_kits.json'
import magicItems from './generated/magic_items.json'
import mounts from './generated/mounts.json'
import techItems from './generated/tech_items.json'
import type {
  AdventuringGear,
  Consumable,
  Development,
  GearKit,
  MagicItem,
  Mount,
  TechItem,
} from './types'

export * from './ancestries'
export * from './equipment'
export * from './fightingStyles'
export * from './origins'
export * from './rules'
export * from './skills'
export type * from './types'

export const DEVELOPMENTS = developments as Development[]
export const MAGIC_ITEMS = magicItems as MagicItem[]
export const TECH_ITEMS = techItems as TechItem[]
export const CONSUMABLES = consumables as Consumable[]
export const GEAR_KITS = gearKits as GearKit[]
export const ADVENTURING_GEAR = adventuringGear as AdventuringGear[]
export const MOUNTS = mounts as Mount[]

const index = <T extends { id: string }>(list: T[]): Record<string, T> =>
  Object.fromEntries(list.map(x => [x.id, x]))
export const DEVELOPMENT_BY_ID = index(DEVELOPMENTS)
export const MAGIC_ITEM_BY_ID = index(MAGIC_ITEMS)
export const TECH_ITEM_BY_ID = index(TECH_ITEMS)
