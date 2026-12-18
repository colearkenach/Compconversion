import type { Ammo, ArmorItem, Gun, MeleeWeapon, Property, RangedWeapon, ShieldItem } from './types'

// Inversion RPG Beta 3, Chapter 3: Equipment (pp. 108-137).

const id = (name: string) =>
  name
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

export const ARMOR: ArmorItem[] = [
  {
    id: 'unarmored',
    name: 'Unarmored',
    type: 'N/A',
    dodge: 3,
    armor: 0,
    speed: 0,
    property: 'Use when wearing clothes / no armor',
    cost: null,
  },
  {
    id: 'merchant',
    name: 'Merchant',
    type: 'Cloth',
    dodge: 4,
    armor: 1,
    speed: 1,
    property: '',
    cost: 250,
  },
  {
    id: 'pathfinder',
    name: 'Pathfinder',
    type: 'Cloth',
    dodge: 4,
    armor: 3,
    speed: 0,
    property: 'Vulnerable Electric and Fire',
    cost: 250,
  },
  {
    id: 'winter',
    name: 'Winter',
    type: 'Cloth',
    dodge: 3,
    armor: 2,
    speed: -1,
    property: 'Resist Cold',
    cost: 250,
  },
  {
    id: 'beast',
    name: 'Beast',
    type: 'Light',
    dodge: 4,
    armor: 2,
    speed: 2,
    property: 'Hunter',
    cost: 310,
  },
  {
    id: 'elven',
    name: 'Elven',
    type: 'Light',
    dodge: 6,
    armor: 0,
    speed: 2,
    property: '',
    cost: 850,
  },
  {
    id: 'leather',
    name: 'Leather',
    type: 'Light',
    dodge: 5,
    armor: 2,
    speed: 2,
    property: '',
    cost: 280,
  },
  {
    id: 'armored_coat',
    name: 'Armored Coat',
    type: 'Medium',
    dodge: 5,
    armor: 3,
    speed: 0,
    property: '+10 max Stamina',
    cost: 450,
    stamina: 10,
  },
  {
    id: 'chain',
    name: 'Chain',
    type: 'Medium',
    dodge: 3,
    armor: 4,
    speed: 0,
    property: '+12 max Stamina',
    cost: 525,
    stamina: 12,
  },
  {
    id: 'deep_forest',
    name: 'Deep Forest',
    type: 'Medium',
    dodge: 4,
    armor: 3,
    speed: 0,
    property: 'Forest Thorns',
    cost: 600,
  },
  {
    id: 'royal_guard',
    name: 'Royal Guard',
    type: 'Heavy',
    dodge: 5,
    armor: 5,
    speed: -1,
    property: '',
    cost: 850,
  },
  {
    id: 'reinforced_scale',
    name: 'Reinforced Scale',
    type: 'Heavy',
    dodge: 4,
    armor: 6,
    speed: -2,
    property: '',
    cost: 1000,
  },
  {
    id: 'tank_plating',
    name: 'Tank Plating',
    type: 'Heavy',
    dodge: 3,
    armor: 7,
    speed: -2,
    property: '',
    cost: 1500,
  },
]

export const ARMOR_PROPERTIES: Property[] = [
  { name: 'Forest Thorns', text: 'When you Brace Armor or Dodge deal 1D6 Poison to the attacker.' },
  {
    name: 'Hunter',
    text: 'Gain +1 to skill checks for 3 skills of your choice, or +2 for 1 skill, from: Acrobatics, Brawn, Medicine, Perception, Ride, Stealth, Volition. You may change your chosen skills during any rest.',
  },
]

/** Minimum Defense rank needed to use each armor/shield type. */
export const ARMOR_DEFENSE_RANK: Record<string, number> = {
  'N/A': 0,
  Cloth: 0,
  Light: 1,
  Medium: 3,
  Heavy: 5,
}
export const SHIELD_DEFENSE_RANK: Record<string, number> = { Light: 2, Heavy: 4 }

export const MASTERWORK_RULES =
  'Masterwork armor is crafted from special materials (Abyssal Beast, Abyssal Plating, Deep Forest Bark, Devotion Metal, Dragon Scale, Dwarven Legacy, Empire Cloth, Fey Silk, Phoenix Ashes, Rune Infused, Spider Metal, Star Melded) for +10,000s to +20,000s. Each armor can be made of 1 material. See the rulebook (pp. 114-115) for each material’s effect.'

export const SHIELDS: ShieldItem[] = [
  {
    id: 'buckler',
    name: 'Buckler',
    type: 'Light',
    dodge: 1,
    armor: 1,
    speed: 0,
    property: '',
    cost: 110,
  },
  {
    id: 'elven_shield',
    name: 'Elven',
    type: 'Light',
    dodge: 2,
    armor: 0,
    speed: 0,
    property: '',
    cost: 110,
  },
  {
    id: 'light_shield',
    name: 'Light',
    type: 'Light',
    dodge: 0,
    armor: 2,
    speed: 0,
    property: '',
    cost: 125,
  },
  {
    id: 'fractal',
    name: 'Fractal',
    type: 'Light',
    dodge: 0,
    armor: 0,
    speed: -1,
    property: 'Reinforced 3',
    cost: 140,
  },
  {
    id: 'spiked',
    name: 'Spiked',
    type: 'Light',
    dodge: -1,
    armor: 1,
    speed: 0,
    property: 'Weapon 3',
    cost: 125,
  },
  {
    id: 'vendren',
    name: 'Vendren',
    type: 'Light',
    dodge: -1,
    armor: 0,
    speed: -1,
    property: 'Mage 3',
    cost: 270,
  },
  {
    id: 'aegis',
    name: 'Aegis',
    type: 'Heavy',
    dodge: 0,
    armor: 0,
    speed: -1,
    property: 'Protection',
    cost: 600,
  },
  {
    id: 'ancient_glass',
    name: 'Ancient Glass',
    type: 'Heavy',
    dodge: 2,
    armor: 0,
    speed: 0,
    property: 'Reflect 6',
    cost: 500,
  },
  {
    id: 'colossus_shield',
    name: 'Colossus',
    type: 'Heavy',
    dodge: 0,
    armor: 2,
    speed: 0,
    property: 'Crushing Grip, Weapon 5',
    cost: 225,
  },
  {
    id: 'gladiator_shield',
    name: 'Gladiator',
    type: 'Heavy',
    dodge: 1,
    armor: 1,
    speed: 0,
    property: 'Fortify 2, Reflect 2, Shield Dodge',
    cost: 335,
  },
  {
    id: 'gnome_shield',
    name: 'Gnome',
    type: 'Heavy',
    dodge: 0,
    armor: 1,
    speed: -1,
    property: 'Mage 6',
    cost: 500,
  },
  {
    id: 'heavy_shield',
    name: 'Heavy',
    type: 'Heavy',
    dodge: 0,
    armor: 2,
    speed: 0,
    property: 'Defend, Fortify 2',
    cost: 375,
  },
  {
    id: 'tower',
    name: 'Tower',
    type: 'Heavy',
    dodge: -3,
    armor: 3,
    speed: -2,
    property: 'Tower Formation',
    cost: 750,
  },
  {
    id: 'zephyr',
    name: 'Zephyr',
    type: 'Heavy',
    dodge: 3,
    armor: -3,
    speed: 1,
    property: 'Negative Armor, Shield Dodge',
    cost: 750,
  },
]

export const SHIELD_PROPERTIES: Property[] = [
  {
    name: 'Crushing Grip',
    text: 'Add this shield’s Armor bonus as Crushing damage to your attacks.',
  },
  {
    name: 'Defend',
    text: 'When an adjacent ally is attacked, you may Brace Armor to take the attack instead.',
  },
  {
    name: 'Fortify X',
    text: 'Your first X Brace Armor actions in a scene do not reduce your Armor.',
  },
  {
    name: 'Mage X',
    text: 'When you are hit by an attack, and anytime you Brace Armor, restore XD4 MP.',
  },
  {
    name: 'Negative Armor',
    text: 'While using this shield you can have Negative Armor values. Negative Armor adds 3x its value to all damage taken.',
  },
  {
    name: 'Protection',
    text: 'After damage for an attack or ability is rolled, you may destroy this shield to make yourself and all allies in the scene immune to the attack.',
  },
  {
    name: 'Reflect X',
    text: 'When you Brace Armor deal X damage to the attacker and all enemies adjacent to the attacker.',
  },
  {
    name: 'Reinforced X',
    text: 'When you take X or more damage this gains +1 Armor until the end of the scene. Stacks.',
  },
  {
    name: 'Shield Dodge',
    text: 'When you spend Dodge to avoid an attack, you can immediately move 3 spaces. This movement does not trigger Swift Attacks.',
  },
  {
    name: 'Tower Formation',
    text: 'All adjacent allies gain +1 Armor. Double the bonus for any allies using shields.',
  },
  {
    name: 'Weapon X',
    text: 'When you Critical Hit with a melee attack, add +XD4 Slashing damage.',
  },
]

type MeleeRow = [string, string, string, string, string, number | null]
const melee = (tier: MeleeWeapon['tier'], rows: MeleeRow[]): MeleeWeapon[] =>
  rows.map(([name, type, damage, crit, property, cost]) => ({
    id: id(name),
    name,
    tier,
    type,
    damage,
    crit,
    property,
    cost,
  }))

export const MELEE_WEAPONS: MeleeWeapon[] = [
  ...melee('Basic', [
    [
      'Fist / No Weapon',
      'Unarmed',
      '+0 Crushing',
      '+Special',
      'Use when not using a weapon.',
      null,
    ],
    ['Axe', 'Axe', '+1 Slashing', '+1D8', '', 140],
    ['Club', 'Stave', '+3 Crushing', '+2', 'Two-Hand', 15],
    ['Dagger', 'Dagger', '+1 Piercing', '+2D4', 'Flair', 115],
    ['Hammer', 'Hammer', '+1 Crushing', '+1D8', '', 130],
    ['Iron Fist', 'Unarmed', '+1 Crushing', '+Special', 'Off-Hand', 115],
    ['Short Spear', 'Spear', '+1 Piercing', '+1D6', 'Throw 5', 150],
    ['Short Sword', 'Sword', '+1 Slashing', '+1D8', '', 175],
  ]),
  ...melee('Skilled', [
    ['Brute’s Knife', 'Dagger', '+2 Slashing', '+3D4', '', 350],
    ['Chain Whip', 'Whip', '+1 Crushing', '+2D6', 'Reach', 300],
    ['Dirk', 'Dagger', '+0 Piercing', '+6D4', 'Off-Hand', 325],
    ['Gladiator’s Spear', 'Spear', '+1 Piercing', '+1D8', 'Reach, Tactics, Throw 5, Two-Hand', 375],
    ['Gladiator’s Whip', 'Whip', '+1 Slashing', '+1D8', 'Reach, Tactics', 375],
    ['Great Axe', 'Axe', '+3 Slashing', '+2D12', 'Two-Hand', 400],
    ['Great Sword', 'Sword', '+2 Slashing', '+2D6', 'Honed, Two-Hand', 400],
    ['Hunting Spear', 'Spear', '+1 Piercing', '+2D8', 'Reach, Throw 20, Two-Hand', 250],
    ['Long Staff', 'Stave', '+0 Crushing', '+1D8', 'Parry, Reach, Two-Hand', 315],
    ['Long Sword', 'Sword', '+2 Slashing', '+1D10', 'Versatile', 350],
    ['Morning Star', 'Hammer', '+1 Slashing', '+1D12', 'Brute Force 2', 335],
    ['Rapier', 'Sword', '+0 Piercing', '+0', 'Flair, Parry', 400],
    ['Spiked Glove', 'Unarmed', '+2 Piercing', '+Special', 'Off-Hand', 275],
    ['Spiked Club', 'Stave', '+6 Piercing', '+6', 'Two-Hand', 200],
    ['Throwing Axe', 'Axe', '+1 Slashing', '+2D6', 'Throw 12', 250],
    ['War Hammer', 'Hammer', '+2 Crushing', '+2D8', 'Pounding, Two-Hand', 400],
  ]),
  ...melee('Expert', [
    ['Assassin’s Blade', 'Dagger', '+0 Piercing', '+6D6', 'Honed, Off-Hand', 1500],
    ['Dwarven Sword', 'Axe', '+3 Slashing', '+2D12', 'Brute Force 3', 1500],
    ['Elemental Chain', 'Whip', '+2 Crushing', '+2D10', 'Elemental Infusion', 1750],
    ['Exalted Cleaver', 'Axe', '+2 Slashing', '+4D10', 'Purpose, Two-Hand', 2000],
    ['Colossus Dagger', 'Sword', '+3 Crushing', '+2D12', 'Dense, Versatile', 2500],
    ['Colossus Fist', 'Hammer', '+4 Crushing', '+3D8', 'Impact, Pounding, Two-Hand', 3000],
    ['Gore Bringer', 'Unarmed', '+3 Slashing', '+Special', 'Off-Hand', 1450],
    ['Halberd', 'Spear', '+2 Slashing', '+3D12', 'Reach, Two-Hand, Verse: Axe', 1750],
    ['Lance', 'Spear', '+3 Piercing', '+2D10', 'Cavalry, Reach, Two-Hand', 1750],
    ['Mage Staff', 'Stave', '+1 Crushing', '+1D12', 'Enchanted', 2500],
    ['Soldier’s Blade', 'Sword', '+4 Slashing', '+2D8', 'Honed, Soldier’s Resolve', 3350],
  ]),
]

/** Minimum Offense rank needed for each weapon tier. */
export const WEAPON_TIER_RANK: Record<string, number> = { Basic: 0, Skilled: 2, Expert: 5 }

/** Base melee damage die by Offense rank (index = rank). */
export const MELEE_DAMAGE_BY_RANK = [
  { oneHand: '1D4', twoHand: '1D8' },
  { oneHand: '1D6', twoHand: '1D10' },
  { oneHand: '1D6', twoHand: '1D10' },
  { oneHand: '1D8', twoHand: '2D6' },
  { oneHand: '1D12', twoHand: '2D8' },
  { oneHand: '1D12', twoHand: '2D8' },
]

export const MELEE_TYPES: Property[] = [
  {
    name: 'Axe',
    text: '2+ successes: deal 1D4 damage per success to up to one target adjacent to the target. Mastery: on Critical Hit deal half damage to all enemies in melee range.',
  },
  {
    name: 'Dagger',
    text: '2+ successes: using Dodge against this attack costs +1 Dodge per success. Mastery: daggers gain Throw 3 and Honed properties.',
  },
  {
    name: 'Hammer',
    text: '2+ successes: push the target up to 1 space per success. Mastery: when you roll max on one or more damage dice, add +1D8 to the damage done.',
  },
  {
    name: 'Improvised Weapon',
    text: '2+ successes: none. Mastery: improvised weapon attacks gain the Area 1 property, and you do not take damage from this property.',
  },
  {
    name: 'Spear',
    text: '2+ successes: using Brace Armor against this attack costs +1 Armor per success. Mastery: spears gain Throw 10. When you use Throw on a spear, add +1D12 damage to your next melee attack.',
  },
  {
    name: 'Stave',
    text: '2+ successes: reduce target Speed by 1 until the end of their next turn per success. Mastery: +2 to the damage column bonus.',
  },
  {
    name: 'Sword',
    text: '2+ successes: heal 1 Stamina per success. Mastery: when you attack choose +2 to hit or +1D6 damage. With a Two-Hand sword, or a sword in each hand, gain both.',
  },
  {
    name: 'Unarmed',
    text: '2+ successes: grant your next attack with an Unarmed weapon +1 to hit per success. Mastery: when four total successes happen on any turn, at the end of the turn you may make a free basic attack with an Unarmed type weapon.',
  },
  {
    name: 'Whip',
    text: '2+ successes: pull the target up to 1 space closer per success; if already adjacent, move them to any adjacent space. Mastery: Reach +1, and deal +1D6 damage to adjacent targets.',
  },
]

export const MELEE_PROPERTIES: Property[] = [
  {
    name: 'Brute Force X',
    text: 'Reroll any damage dice that roll X or less. Repeat until they are not X or less.',
  },
  {
    name: 'Cavalry',
    text: 'While mounted double the Critical Hit damage dice of this weapon, and replace Two-Hand with Versatile.',
  },
  { name: 'Dense', text: 'You can use +Brawn rank in place of the listed damage bonus.' },
  {
    name: 'Elemental Infusion',
    text: 'Attacks and abilities gain +1 damage per damage type they have. On Critical Hit this weapon gains Cold, Electric, Fire, Sonic, or Stone damage until the end of the scene.',
  },
  {
    name: 'Enchanted',
    text: 'Any attack or ability that deals Arcane damage deals +XD4 damage where X is this weapon’s damage column bonus.',
  },
  { name: 'Flair', text: 'You can use +Finesse rank in place of the listed damage bonus.' },
  {
    name: 'Honed',
    text: 'Critical Hit Threshold increased by 1 (11+ if no other modifiers). Stacks.',
  },
  {
    name: 'Impact',
    text: 'When you Critical Hit you also reduce the target’s Armor by 2 until the end of the scene.',
  },
  {
    name: 'Off-Hand',
    text: 'At the end of your turn, if you did not attack with this weapon this turn, you may make a free basic attack with it with a +0 to hit.',
  },
  {
    name: 'Parry',
    text: 'Every time an attack Critical Hits you, or you Brace Armor against an attack, you may make a free basic melee attack in response.',
  },
  {
    name: 'Pounding',
    text: 'When this weapon Critical Hits you also push the target up to 2 additional spaces.',
  },
  {
    name: 'Purpose',
    text: 'You may pay +1 Actions when attacking to increase the Critical Hit Threshold by 3 for that attack.',
  },
  {
    name: 'Reach',
    text: 'Your melee range is 2 spaces instead of 1. Stacks (+1 space per stack).',
  },
  {
    name: 'Soldier’s Resolve',
    text: 'When you Critical Hit restore 1D4 Stamina now, and every time you take damage until the end of your next turn.',
  },
  { name: 'Tactics', text: 'A roll of 1 counts as a hit with 1 success.' },
  {
    name: 'Throw X',
    text: 'This weapon can be thrown up to X spaces to make an attack, which counts as a melee attack. Retrieve it as a free action by entering the space attacked or one adjacent.',
  },
  { name: 'Two-Hand', text: 'Requires 2 hands to use.' },
  {
    name: 'Versatile',
    text: 'Can be used with either 1 or 2 hands. With 2 hands it is treated as Two-Hand.',
  },
  {
    name: 'Verse: [Type]',
    text: 'This weapon also counts as this weapon type, and gains its 2+ success effects and mastery bonuses.',
  },
]

type RangedRow = [string, string, string, string, number, string, number]
const ranged = (tier: RangedWeapon['tier'], rows: RangedRow[]): RangedWeapon[] =>
  rows.map(([name, type, damage, crit, range, property, cost]) => ({
    id: id(name),
    name,
    tier,
    type,
    damage,
    crit,
    range,
    property,
    cost,
  }))

export const RANGED_WEAPONS: RangedWeapon[] = [
  ...ranged('Basic', [
    ['Bolas', 'Unarmed', 'D4 Crushing', '+2D6', 5, 'Disposable, Pinning', 50],
    ['Light Crossbow', 'Crossbow', 'D8 Slashing', '+2D8', 5, 'Off-Hand', 235],
    ['Short Bow', 'Bow', 'D10 Piercing', '+2D10', 15, 'Two-Hand', 215],
    ['Sling', 'Unarmed', 'D8 Crushing', '+2D6', 10, 'Ammo Versatility', 75],
  ]),
  ...ranged('Skilled', [
    ['Great Bow', 'Bow', 'D12 Crushing', '+2D12', 20, 'Two-Hand', 600],
    ['Grenade', 'Unarmed', '2D6 Fire', '+2D6', 5, 'Area 1, Disposable, Grenade', 150],
    ['Heavy Crossbow', 'Crossbow', '4D4 Slashing', '+8D4', 20, 'Long Load, Two-Hand', 750],
    ['Long Bow', 'Bow', 'D10 Piercing', '+2D10', 25, 'Long Shot, Two-Hand', 500],
    ['Repeating Bow', 'Crossbow', 'D10 Crushing', '+2D8', 10, 'Clip 4', 1000],
  ]),
  ...ranged('Expert', [
    [
      'Cypher Crossbow',
      'Crossbow',
      '2D12 Crushing',
      '+2D12',
      3,
      'Long Load, Old Ways, Two-Hand',
      2000,
    ],
    ['Gauntlet Bow', 'Crossbow', '1D4 Slashing', '+2D4', 5, 'No-Hand', 1200],
    ['Harpoon', 'Unarmed', '2D8 Piercing', '+2D8', 5, 'Pinning, Reel', 1400],
    ['Mortar', 'Unarmed', '4D6 Fire', '+4D6', 15, 'Area 3, Deploy, Grenade, Mortar', 2150],
    ['Old World Bow', 'Bow', '2D8 Piercing', '+0', 10, 'Auto Target, Two-Hand', 3000],
    ['Vendren Infused', 'Bow', '2D6 Arcane', '+4D8', 30, 'Mage Bolts, Two-Hand', 1750],
  ]),
]

export const RANGED_TYPES: Property[] = [
  {
    name: 'Bow',
    text: '2+ successes: increase the Range of this weapon by +1 per success until the end of the scene. Mastery: attacks within half max range gain +2 to hit and damage.',
  },
  {
    name: 'Crossbow',
    text: '2+ successes: you may gain Slow until the start of your next turn to give the attack +1D4 damage per success. Mastery: crossbows lose Two-Hand and gain Versatile; with two hands +1D6 damage.',
  },
  {
    name: 'Unarmed',
    text: '2+ successes: grant your next Unarmed attack +1 to hit per success. Mastery: when four total successes happen in a turn, make a free basic Unarmed attack at the end of the turn.',
  },
]

export const RANGED_PROPERTIES: Property[] = [
  {
    name: 'Ammo Versatility',
    text: 'Can use ammo for any type of weapon. -2 damage when not using Stones. Treat 1 reload of gun ammo as 1 scene worth of ammo.',
  },
  {
    name: 'Area X',
    text: 'Damages everyone within X spaces of the main target. If the attack hits they all take full damage; if it misses they take half.',
  },
  {
    name: 'Auto Target',
    text: 'When this weapon Critical Hits, the attack hits all enemies within Range.',
  },
  {
    name: 'Clip X',
    text: 'You may take X Stress when you attack to add +X to hit to that attack.',
  },
  {
    name: 'Deploy',
    text: 'Requires 2 hands. Must be deployed (2 Actions) to attack. You are Immobile while it is deployed. 1 Action to pick up.',
  },
  {
    name: 'Disposable',
    text: 'Single use weapon, doesn’t use ammo. When used you may equip another disposable item as a free action.',
  },
  {
    name: 'Grenade',
    text: 'Can optionally use Round, Cartridge, or Shell type ammo. Costs 1 reload of ammo to load an attack with ammo.',
  },
  { name: 'Long Load', text: 'You must reload after every attack. Reloading takes 1 Action.' },
  {
    name: 'Long Shot',
    text: 'Double this weapon’s range on your turn until you move during a turn.',
  },
  {
    name: 'Mage Bolts',
    text: '+20 max MP. Attacks cost 5 MP and deal +1D6 Arcane (no bonus if the cost can’t be paid). Critical Hits restore 10 MP.',
  },
  { name: 'Mortar', text: 'Costs 2 scenes of ammo instead of 1 whenever this weapon is used.' },
  {
    name: 'No-Hand',
    text: 'Takes 0 hands. Only 1 per hand you have. Doesn’t trigger Swift Attacks. When you hit with a melee attack, or Critical Hit with another weapon, make a free basic attack with this.',
  },
  {
    name: 'Old Ways',
    text: 'Fires in a cone. On a hit all others in the area that did not Dodge take the damage, but no effects of the attack.',
  },
  { name: 'Pinning', text: 'Target hit by this is Slow until the end of their next turn.' },
  {
    name: 'Reel',
    text: 'Target hit is pulled up to Range spaces closer. On Critical Hit you may instead push the target into anything else within Range, and have both take the damage.',
  },
]

type GunRow = [string, string, string, string, string, string, number]
const guns = (type: Gun['type'], rows: GunRow[]): Gun[] =>
  rows.map(([name, load, damage, closeRange, range, property, cost]) => ({
    id: id(name),
    name,
    type,
    load,
    damage,
    closeRange,
    range,
    property,
    cost,
  }))

export const GUNS: Gun[] = [
  ...guns('Pistol', [
    ['Ballistic', 'Mag 4', 'D8 Piercing', '4', '8', 'Penetration', 1250],
    ['DCM', 'Flux 10', 'D10 Electric', '3', '12', 'Two-Hand', 1400],
    ['Feather Shot', 'Bullet 6', 'D6 Slashing', '3', '6', 'Full Auto', 1150],
    ['Mill Spark', 'Mag 5', '2D4 Crushing', '3', '10', 'Versatile', 1400],
    ['Revolver', 'Bullet 6', 'D8 Piercing', '2', '6', 'High Impact', 1100],
    ['RF Protector', 'Mag 12', 'D6 Fire', '3', '8', 'Brute Force 2', 1200],
    ['Safe Keeper', 'Bullet 8', 'D6 Sonic', '3', '9', 'Empty', 1300],
    ['Quad Barrel', 'Mag 5', '2D4 Arcane', '1', '4', 'Quad Shot', 1500],
  ]),
  ...guns('Rifle', [
    ['Battle Rifle', 'Mag 5', '2D4 Piercing', '5', '15', 'Aim, Two-Hand', 1550],
    ['DSR', 'Flux 10', 'D10 Sonic', '-', '30', 'Perfected, Two-Hand', 1650],
    [
      'Flux Sniper',
      'Flux 2',
      '4D8 Crushing',
      '50',
      '-',
      'Brute Force 4, Perfected, Two-Hand. Can’t hit targets within 12 spaces.',
      1550,
    ],
    ['Heavy Beam', 'Flux 7', 'D10 Electric', '8', '15', 'Two-Hand', 1800],
    ['Recon Rifle', 'Bullet 10', 'D8 Piercing', '10', '-', 'Perfected, Two-Hand', 2000],
    ['RF Origin', 'Mag 7', 'D12 Crushing', '4', '10', 'Two-Hand, Unstable', 1750],
    ['SMG', 'Mag 6', 'D6 Slashing', '3', '12', 'Empty, Full Auto, Two-Hand', 1850],
    ['Wake Up Call', 'Mag 5', 'D8 Cold', '5', '20', 'Full Auto, Two-Hand', 2200],
  ]),
  ...guns('Shotgun', [
    ['Burst Gun', 'Bullet 3', '2D8 Crushing', '1', '4', 'High Impact, Two-Hand', 1550],
    ['Double Barrel', 'Bullet 2', 'D12 Piercing', '2', '5', 'Empty, Two-Hand', 1700],
    ['Heavy Support', 'Mag 3', 'D8 Slashing', '4', '8', 'Strong Blast', 1450],
    ['Hunter Shotgun', 'Mag 4', '3D4 Poison', '2', '6', 'Versatile', 1700],
    ['IFT', 'Flux 8', 'D10 Electric', '2', '4', 'Two-Hand', 1400],
    ['Repeater', 'Bullet 7', 'D10 Piercing', '2', '7', 'Rapid Fire, Two-Hand', 1500],
    ['RF Endeavor', 'Bullet 4', '2D8 Fire', '3', '12', 'Pump Action, Two-Hand', 1600],
    ['Twilight Hammer', 'Bullet 6', 'D12+D4 Arcane', '2', '9', 'Two-Hand', 1800],
  ]),
]

export const GUN_RULES = [
  'Guns do fixed damage, need unbroken line of sight, and use ammo tracked per reload.',
  'Load: Bullet (2 Actions to reload), Mag (1 Action), Flux (3 Actions; any unpaid action cost becomes that many stacks of Stun next turn). The number is attacks per reload.',
  'Attacks that hit in Close Range gain +1 success.',
]

export const GUN_TYPES: Property[] = [
  {
    name: 'Pistol',
    text: '+2D4 on Critical Hit. 2+ successes: your next gun attack this scene has its Close Range increased by +1 per success. Mastery: Critical Hits gain +1D4 more damage.',
  },
  {
    name: 'Rifle',
    text: '+2D6 on Critical Hit. 2+ successes: target’s next attack has -1 to hit per success. Mastery: Critical Hits gain +1D6 more damage.',
  },
  {
    name: 'Shotgun',
    text: '+2D8 on Critical Hit. 2+ successes: you may reroll 1 damage dice per success. Mastery: Critical Hits gain +1D8 more damage.',
  },
]

export const GUN_PROPERTIES: Property[] = [
  { name: 'Aim', text: 'Spend +1 Actions on an attack to add +3 to hit and +2D4 damage.' },
  {
    name: 'Brute Force X',
    text: 'Reroll any damage dice that roll X or less. Repeat until they’re not X or less.',
  },
  {
    name: 'Empty',
    text: 'If this has more than half its full load, you can use up all remaining attacks at once granting the attack +2D12 damage.',
  },
  {
    name: 'Full Auto',
    text: 'An attack may cost 3 attacks to roll damage twice and take the result of your choice.',
  },
  {
    name: 'High Impact',
    text: 'Critical Hit damage is increased: Pistol crit dice become D8s, Rifle D12s, Shotgun 2D8 per D8.',
  },
  {
    name: 'Off-Hand',
    text: 'If you did not attack with this weapon on your turn, make a free basic attack with it at the end of your turn with a +0 to hit.',
  },
  {
    name: 'Penetration',
    text: 'When you roll max on 1 or more damage dice, the damage is also dealt to 1 enemy adjacent to the target.',
  },
  { name: 'Perfected', text: 'Only has a Close Range or a Range.' },
  {
    name: 'Pump Action',
    text: 'Can only be used once per turn. Ignore this when you get 1 or fewer successes on an attack.',
  },
  { name: 'Quad Shot', text: 'Critical Hits gain +4D4 damage.' },
  {
    name: 'Rapid Fire',
    text: 'On a miss you can spend 2 additional attacks to reroll the roll to hit.',
  },
  {
    name: 'Strong Blast',
    text: 'After attacking push yourself back 2 spaces, and take 3 Stress damage.',
  },
  { name: 'Two-Hand', text: 'Requires 2 hands to use.' },
  {
    name: 'Unstable',
    text: 'When you Critical Hit, or reload, you and 1 enemy within Close Range lose 1 Armor, and you take 2D6 Stress damage.',
  },
  {
    name: 'Versatile',
    text: 'Can be used with either 1 or 2 hands. With 2 hands it is treated as Two-Hand.',
  },
]

export const BASIC_AMMO: Ammo[] = [
  { id: 'poor_quality', name: 'Poor Quality', damage: '-2', cost: 30 },
  { id: 'regular', name: 'Regular', damage: '+0', cost: 60 },
  { id: 'masterwork', name: 'Masterwork', damage: '+1D4', cost: 120 },
  { id: 'hunter', name: 'Hunter', damage: '+3', cost: 200 },
]

export const AMMO_TYPES = [
  { weapon: 'Bow', ammo: 'Arrows', bundle: '3 scenes' },
  { weapon: 'Crossbow', ammo: 'Bolts', bundle: '3 scenes' },
  { weapon: 'Unarmed', ammo: 'Stones', bundle: '3 scenes' },
  { weapon: 'Pistol', ammo: 'Rounds', bundle: '3 reloads' },
  { weapon: 'Rifle', ammo: 'Cartridges', bundle: '3 reloads' },
  { weapon: 'Shotgun', ammo: 'Shells', bundle: '3 reloads' },
]

export const CLOTHES = [
  { name: 'Simple clothes', cost: '12s' },
  { name: 'Comfortable/well made clothes', cost: '20s' },
  { name: 'Fashionable clothes', cost: '24 + 2D12s' },
  { name: 'High fashion/noble clothes', cost: '64s' },
]
