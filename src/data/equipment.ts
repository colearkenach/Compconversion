import type {
  Ammo,
  ArmorItem,
  Gun,
  Masterwork,
  MeleeWeapon,
  Property,
  RangedWeapon,
  ShieldItem,
  SpecialAmmo,
} from './types'

// Inversion RPG Beta 4.2, Chapter 3: Equipment (pp. 156-181).

const id = (name: string) =>
  name
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

/** Speed values in the tables are feet; '' or '-' means no change. */
const ft = (v: string) => (v === '-' || v === '' ? 0 : parseInt(v.replace(/\s*ft$/, ''), 10))

export const ARMOR_RULES = [
  'Armor and Shields passively increase your Stamina and Armor, and may increase or decrease your Speed.',
  'You must wear armor to benefit from it and can only wear one set of armor at a time.',
  'Shields must be on hand to benefit from them.',
  'The Clothes / Unarmored entry is for when you aren’t wearing any armor.',
  '“-1 Dice” removes one die from your Stamina pool.',
]

type ArmorRow = [string, ArmorItem['type'], string, number, string, string, number | null]
const armor = (rows: ArmorRow[]): ArmorItem[] =>
  rows.map(([name, type, stamina, arm, speed, property, cost]) => ({
    id: name === 'Clothes or Unarmored' ? 'unarmored' : id(name),
    name,
    type,
    stamina,
    armor: arm,
    speed: ft(speed),
    property,
    cost,
  }))

export const ARMOR: ArmorItem[] = armor([
  ['Clothes or Unarmored', 'Cloth', '3D10', 0, '-', 'When wearing clothes or no armor.', null],
  ['Gladiator', 'Cloth', '3D12', 1, '-5 ft', '', 400],
  ['Merchant', 'Cloth', '5D8', 0, '+5 ft', '', 175],
  ['Spellcaster', 'Cloth', '3D8', 0, '-', 'Magic Cloth', 120],
  ['Armored Coat', 'Light', '4D6', 3, '-', '', 230],
  ['Beast', 'Light', '5D6', 2, '+10 ft', 'Bite Back', 200],
  ['Elven', 'Light', '7D6', 1, '+10 ft', '', 350],
  ['Leather', 'Light', '4D6', 2, '+10 ft', 'Hunter', 215],
  ['Deep Forest', 'Heavy', '4D6', 3, '-', 'Forest Thorns', 525],
  ['Royal Guard', 'Heavy', '6D6', 3, '-10 ft', '', 400],
  ['Scale', 'Heavy', '5D6', 2, '-', 'Fortify 2', 300],
  ['Tank Plating', 'Heavy', '', 4, '-10 ft', 'Tank Armor', 600],
])

type ShieldRow = [string, ShieldItem['type'], string, number, string, string, number]
const shields = (rows: ShieldRow[]): ShieldItem[] =>
  rows.map(([name, type, stamina, arm, speed, property, cost]) => ({
    id: id(name),
    name,
    type,
    stamina,
    armor: arm,
    speed: ft(speed),
    property,
    cost,
  }))

export const SHIELDS: ShieldItem[] = shields([
  ['Buckler', 'Light', '1D6', 0, '-', 'Fortify 1', 30],
  ['Elven', 'Light', '2D6', 0, '-', '', 40],
  ['Light', 'Light', '', 0, '-', 'Fortify 2', 30],
  ['Fractal', 'Light', '', 0, '-5 ft', 'Reinforced 4', 61],
  ['Gnome', 'Light', '-1 Dice', 0, '-5 ft', 'Mage 2', 80],
  ['Spiked', 'Light', '-1 Dice', 0, '-', 'Weapon 2', 45],
  ['Adventurer', 'Heavy', '2D6', 0, '-5 ft', 'Fortify 2', 175],
  ['Aegis', 'Heavy', '', 0, '-', 'Protection', 220],
  ['Ancient Glass', 'Heavy', '2D6', 0, '-5 ft', 'Reinforced 3', 241],
  ['Colossus', 'Heavy', '', 0, '-', 'Fortify 2, Weapon 4', 185],
  ['Gladiator', 'Heavy', '1D12', 0, '-', 'Shield Dodge', 425],
  ['Tower', 'Heavy', '-1 Dice', 1, '-', 'Fortify 2', 265],
  ['Vendren', 'Heavy', '', 0, '-5 ft', 'Fortify 2, Mage 4', 185],
  ['Zephyr', 'Heavy', '3D6', -2, '+5 ft', 'Shield Dodge', 315],
])

/** Armor & Shield Properties (p. 158). */
export const ARMOR_PROPERTIES: Property[] = [
  {
    name: 'Bite Back',
    text: 'When you Dodge you can set one of your spent Stamina dice aside, and add it to your next damage roll before you reduce it by 1 step and return it to your Stamina pool.',
  },
  { name: 'Forest Thorns', text: 'When you Brace Armor or Dodge deal 2D8 Poison to the attacker.' },
  {
    name: 'Fortify X',
    text: 'Your first X Brace Armor actions in a scene do not reduce your Armor.',
  },
  {
    name: 'Hunter',
    text: 'While wearing this armor gain +1 to 2 action skills of your choice. You may change this choice with the Tinker With rest action.',
  },
  { name: 'Mage X', text: 'When you Brace Armor or Dodge restore XD4 MP.' },
  {
    name: 'Magic Cloth',
    text: 'When you spend MP to deal damage gain Resistance to the damage types you dealt until the end of your next turn.',
  },
  {
    name: 'Protection',
    text: 'After damage for an attack or ability is rolled, you may destroy this shield to make yourself and all allies in the scene immune to the attack and its effects.',
  },
  {
    name: 'Reinforced X',
    text: 'When you take X or more damage this gains +1 Armor until the end of the scene. Stacks.',
  },
  {
    name: 'Shield Dodge',
    text: 'When you Dodge, you can immediately move 15 feet (3 spaces). This movement does not trigger Swift Attacks.',
  },
  {
    name: 'Tank Armor',
    text: 'When you Brace Armor it also applies to every damage roll made against you until the start of your next turn.',
  },
  {
    name: 'Weapon X',
    text: 'When you Critical Hit with a melee attack, add +XD4 Slashing damage.',
  },
]
/** Kept for older imports: shields share the armor property list in Beta 4.2. */
export const SHIELD_PROPERTIES = ARMOR_PROPERTIES

/** Minimum Defense rank needed to use each armor/shield type (p. 81). */
export const ARMOR_DEFENSE_RANK: Record<string, number> = {
  'N/A': 0,
  Cloth: 0,
  Light: 1,
  Heavy: 4,
}
export const SHIELD_DEFENSE_RANK: Record<string, number> = { Light: 2, Heavy: 3 }

export const MASTERWORK_RULES = [
  'Any armor or shield can have any masterwork applied to it, but only 1. Masterworks require specific special materials, and a skilled armorer or smith four weeks.',
  'The cost covers a skilled crafter who has the material, and is in addition to the base cost if buying a new item. If you have the special material, cut the price in half. The material is used up.',
  'Player crafted: with a relevant Perform skill and the material, pay one fourth the cost for supplies and reach 24 successes before six weeks pass (checks twice a week, once per long rest). A failed attempt costs 1,000s in supplies to retry.',
]

type MasterworkRow = [string, string, string, number]
export const MASTERWORKS: Masterwork[] = (
  [
    ['Abyss Hunter', 'Abyss Animal', 'Abyss Stalker', 16000],
    ['Abyss Plated', 'Abyss Ship Armor', '+1 Armor, Old World Enchanted', 20000],
    ['Blessing Fused', 'Devotion Metal', 'Light of Justice', 20000],
    ['Dragon', 'Dragon Scales', '+2 Armor, Dragon', 40000],
    ['Empire Woven', 'Ancient Empire Cloth', '+10 ft Speed, Old World Tailored', 16000],
    ['Fey Soaked', 'Fey Infused Silk', 'Arcane Armor', 16000],
    ['Myth Forged', 'Mythic Steel', '+1D6 Stamina, Legacy', 16000],
    ['Phoenix', 'Phoenix Ashes', 'Rebirth Fire', 40000],
    ['Rune Infused', 'Rune Leather', 'Rune Infusion', 20000],
    ['Spider Metal', 'Spider Metal', '+2D6 Stamina, +2 Armor', 16000],
    ['Star Melded', 'Pure Star Iron', 'Starlight', 25000],
    ['Weather Treated', '-', 'Weather Protection', 6000],
  ] as MasterworkRow[]
).map(([name, material, effect, cost]) => ({ id: id(name), name, material, effect, cost }))

export const MASTERWORK_PROPERTIES: Property[] = [
  {
    name: 'Abyss Stalker',
    text: 'You can choose to occupy 0 spaces in combat, and can occupy the same spaces as others. At the end of your turn deal Chaos damage equal to your current Stamina to enemies who occupy the same space as you.',
  },
  {
    name: 'Arcane Armor',
    text: 'When a combat scene starts increase your max MP by 10x your Armor, then reduce your Armor to 0. At the start of your turn, if you’re at or below half your max MP, restore 10 MP. Half of all damage you take reduces your MP instead of your Resolve.',
  },
  {
    name: 'Dragon',
    text: 'Combat skill checks against you require a result 2 higher per success (e.g. 1 success per 7 rolled instead of 5).',
  },
  {
    name: 'Legacy',
    text: 'Gain the ancestry ability of the person whose legend this is made from, then double its uses per rest. If you have the ability already, instead triple the per rest uses of all your ancestry abilities.',
  },
  {
    name: 'Light of Justice',
    text: 'When you Brace Armor heal yourself or an ally in the scene 2D6 Resolve.',
  },
  {
    name: 'Old World Enchanted',
    text: 'Once per rest the first time you hit 0 Armor it resets to full.',
  },
  {
    name: 'Old World Tailored',
    text: 'You gain the benefits of Brace Armor against Critical Hits without having to pay the Armor cost.',
  },
  {
    name: 'Rebirth Fire',
    text: 'Once per rest the first time you hit 0 Resolve you heal to full.',
  },
  {
    name: 'Rune Infusion',
    text: 'When you Brace Armor restore 3D6 MP to yourself or an ally in the scene, or deal 2D8 Arcane to the attacker.',
  },
  {
    name: 'Starlight',
    text: 'When you Dodge or Brace Armor the attacker also spends the same amount of Stamina dice or Armor, gaining negative Stamina or Armor if necessary.',
  },
  {
    name: 'Weather Protection',
    text: 'Does not work on shields. Counts as being protected from weather: immune to the effects of intense weather, and Resist damage from elemental and dragon weather effects.',
  },
]

export const MASTERWORK_MATERIALS: Property[] = [
  {
    name: 'Abyss Animal',
    text: 'Hides, skins, and bodies from animals who live and hunt in the Abyss.',
  },
  {
    name: 'Abyss Ship Armor',
    text: 'Pulled off of the old world war hoards and ships floating in the Abyss.',
  },
  {
    name: 'Ancient Empire Cloth',
    text: 'Cloth made in the ancient empire found in old world city ruins.',
  },
  {
    name: 'Devotion Metal',
    text: 'A glowing metal from before the old world, said to be gifted to crusaders by gods and demons. Found in the deep dark below the oldest ruins.',
  },
  {
    name: 'Dragon Scales',
    text: 'Scales from the body of a dragon. Ageless and nearly indestructible.',
  },
  {
    name: 'Fey Infused Silk',
    text: 'Silks and cloths woven from fonts of pure magic found in the Fey.',
  },
  {
    name: 'Mythic Steel',
    text: 'Metals and materials recovered from the gear of legendary heroes and the final resting place of mythic people.',
  },
  {
    name: 'Phoenix Ashes',
    text: 'The ashes released by a phoenix in a grand burst when it is reborn.',
  },
  {
    name: 'Pure Star Iron',
    text: 'Used in the construction of the ancient empire’s most powerful tech.',
  },
  {
    name: 'Spider Metal',
    text: 'A durable and light material made by the mutated cyborg spiders which build their nests in old world ruins.',
  },
]

// ---------------------------------------------------------------- Melee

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
    ['Fist / No Weapon', 'Unarmed', '+0 Crushing', '-', 'Use when not using a weapon.', null],
    [
      'Improvised Weapon',
      'Improvised Weapon',
      'Offense + Volition',
      '-',
      'Use when using something as an improvised weapon.',
      null,
    ],
    ['Axe', 'Axe', '+1 Slashing', '+1D8', '', 40],
    ['Club', 'Stave', '+3 Crushing', '+2', 'Two-Hand', 2],
    ['Dagger', 'Dagger', '+1 Piercing', '+2D4', '', 25],
    ['Hammer', 'Hammer', '+1 Crushing', '+1D8', '', 35],
    ['Iron Fist', 'Unarmed', '+1 Crushing', '+Special', 'Off-Hand', 20],
    ['Short Spear', 'Spear', '+1 Piercing', '+1D6', 'Throw 5', 30],
    ['Shortsword', 'Sword', '+1 Slashing', '+1D8', '', 40],
  ]),
  ...melee('Skilled', [
    ['Armed Chain', 'Whip', '+1 Crushing', '+2D6', 'Reach', 90],
    ['Brute’s Knife', 'Dagger', '+2 Slashing', '+3D4', '', 115],
    ['Dirk', 'Dagger', '+0 Piercing', '+6D4', 'Off-Hand', 100],
    ['Gladiator’s Spear', 'Spear', '+0 Piercing', '+1D12', 'Reach, Tactics, Two-Hand', 130],
    ['Gladiator’s Whip', 'Whip', '+0 Slashing', '+1D12', 'Reach, Tactics', 130],
    ['Greataxe', 'Axe', '+3 Slashing', '+2D12', 'Two-Hand', 130],
    ['Greatsword', 'Sword', '+2 Slashing', '+2D6', 'Honed, Two-Hand', 130],
    ['Hunting Spear', 'Spear', '+1 Piercing', '+2D8', 'Reach, Throw 20, Two-Hand', 75],
    ['Long Staff', 'Stave', '+0 Crushing', '+1D8', 'Parry, Reach, Two-Hand', 90],
    ['Longsword', 'Sword', '+2 Slashing', '+1D10', 'Versatile', 115],
    ['Morningstar', 'Hammer', '+1 Piercing', '+1D12', 'Brute Force 2', 175],
    ['Rapier', 'Sword', '+0 Piercing', '+0', 'Flair, Parry', 150],
    ['Spiked Club', 'Stave', '+6 Piercing', '+6', 'Two-Hand', 120],
    ['Spiked Glove', 'Unarmed', '+2 Piercing', '+Special', 'Off-Hand', 80],
    ['Throwing Axe', 'Axe', '+1 Slashing', '+2D6', 'Throw 12', 75],
    ['Warhammer', 'Hammer', '+2 Crushing', '+2D8', 'Pounding, Two-Hand', 130],
  ]),
  ...melee('Expert', [
    ['Abyss Born Fist', 'Hammer', '+4 Crushing', '+3D8', 'Impact, Pounding, Two-Hand', 1000],
    ['Assassin’s Blade', 'Dagger', '+0 Piercing', '+6D6', 'Honed, Off-Hand', 1350],
    ['Dwarven Sword', 'Axe', '+3 Slashing', '+2D12', 'Brute Force 3', 1750],
    ['Elemental Chain', 'Whip', '+2 Crushing', '+2D10', 'Elemental Infusion', 1750],
    ['Exalted Cleaver', 'Axe', '+2 Slashing', '+4D10', 'Purpose, Two-Hand', 1750],
    ['Colossus Dagger', 'Sword', '+3 Piercing', '+2D12', 'Dense, Versatile', 1000],
    ['Gore Bringer', 'Unarmed', '+3 Slashing', '+Special', 'Off-Hand', 700],
    ['Halberd', 'Spear', '+2 Slashing', '+3D12', 'Reach, Two-Hand, Verse: Axe', 1350],
    ['Lance', 'Spear', '+3 Piercing', '+2D10', 'Cavalry, Reach, Two-Hand', 1750],
    ['Mage Staff', 'Stave', '+1 Slashing', '+1D12', 'Enchanted', 1350],
    ['Soldier’s Blade', 'Sword', '+4 Slashing', '+2D8', 'Honed, Soldier’s Resolve', 1750],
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

export const UNARMED_CRIT_RULE =
  'Unarmed weapons deal +XD6 damage on a Critical Hit, where X is your Acrobatics or Brawn rank (your choice).'

/** Weapon type effects: per success, and mastery (from Offense). */
export const MELEE_TYPES: Property[] = [
  {
    name: 'Axe',
    text: 'Per success: deal 1D4 damage per success to up to one other target within melee reach. Mastery: on Critical Hit deal half damage to all other enemies in melee range.',
  },
  {
    name: 'Dagger',
    text: 'Per success: using Dodge against this attack costs +1 Stamina die per success. Mastery: daggers gain the Throw 3 and Honed properties.',
  },
  {
    name: 'Hammer',
    text: 'Per success: you may push the target up to 5 feet (1 space) per success. Mastery: when you roll max on one or more damage dice, add +1D8 to the damage done.',
  },
  {
    name: 'Improvised Weapon',
    text: 'Per success: none. Mastery: improvised weapon attacks gain the Area 1 property. You and your allies do not take damage from your uses of improvised weapons.',
  },
  {
    name: 'Spear',
    text: 'Per success: using Brace Armor against this attack costs +1 Armor per success. Mastery: spears gain Throw 10. When you use Throw on a spear, add +1D8 damage to your next attack that uses Throw this scene.',
  },
  {
    name: 'Stave',
    text: 'Per success: reduce the target’s Speed by 5 feet (1 space) per success until the end of their next turn. Mastery: +2 to the damage column bonus, and another +2 damage to Critical Hits.',
  },
  {
    name: 'Sword',
    text: 'Per success: +1 damage per success. Mastery: before rolling to hit choose +2 to hit or +1D6 damage. With a Two-Hand sword, or at least 2 swords on hand, gain both.',
  },
  {
    name: 'Unarmed',
    text: 'Per success: grant your next attack this scene +1 to hit per success. Mastery: when 4 total successes happen on any turn, at the end of that turn you may make a free 1 success basic attack.',
  },
  {
    name: 'Whip',
    text: 'Per success: you may pull the target up to 5 feet (1 space) per success; if adjacent you may move them into other adjacent spaces. Mastery: whips gain Reach, and deal +1D6 damage to adjacent targets.',
  },
]

export const MELEE_PROPERTIES: Property[] = [
  {
    name: 'Area X',
    text: 'On a hit, everyone within X spaces (X*5 feet) of the target also takes the damage and effects of the attack. On a miss they only take half damage instead.',
  },
  {
    name: 'Brute Force X',
    text: 'Reroll any damage dice that roll X or less. Repeat until no longer X or less.',
  },
  {
    name: 'Cavalry',
    text: 'While mounted double the Crit bonus damage of this weapon, and replace the Two-Hand property with Versatile.',
  },
  {
    name: 'Dense',
    text: 'You can use your Brawn rank in place of the listed damage column bonus.',
  },
  {
    name: 'Elemental Infusion',
    text: 'Your attacks and abilities gain +1 damage for each of its damage types. When you Critical Hit, this gains one of Cold, Electric, Fire, Sonic, or Stone until the end of the scene.',
  },
  {
    name: 'Enchanted',
    text: 'Any attack or ability that deals Arcane damage gains +XD4 damage where X is the damage column bonus of this weapon.',
  },
  {
    name: 'Flair',
    text: 'You can use your Finesse rank in place of the listed damage and crit column bonus.',
  },
  {
    name: 'Honed',
    text: 'Critical Threshold increased by 1 (11+ if no other modifiers). Stacks with other copies.',
  },
  {
    name: 'Impact',
    text: 'When you Critical Hit also reduce the target’s Armor by 2 until the end of the scene (after Dodge choice, before damage roll).',
  },
  {
    name: 'Off-Hand',
    text: 'If you did not attack with this weapon on your turn, then at the end of your turn you may make a free 1 success basic attack with this weapon.',
  },
  {
    name: 'Parry',
    text: 'If you Dodge or Brace Armor a Critical Hit, you may make a free 1 success basic attack with this weapon after their attack.',
  },
  {
    name: 'Pounding',
    text: 'On a Critical Hit you may push the target 15 feet (3 spaces), or add +15 feet to any push the attack already had.',
  },
  {
    name: 'Purpose',
    text: 'You may pay +1 Actions for an attack or ability that uses this weapon, to increase the attack’s Critical Threshold by 3 (9+ if no other modifiers).',
  },
  { name: 'Reach', text: '+5 feet (1 space) of melee range. Stacks with other copies.' },
  {
    name: 'Soldier’s Resolve',
    text: 'When you Critical Hit heal 1D4 Resolve now, and increase this amount by +1D4 until the end of the scene. Stacks.',
  },
  { name: 'Tactics', text: 'A roll of 1 on a roll to hit counts as a hit with 1 success.' },
  {
    name: 'Throw X',
    text: 'This can be thrown up to X spaces (X*5 feet) to make an attack, which counts as a melee attack regardless of distance. Retrieve it as a free action by entering the space you attacked. After a throw, you may equip another Throw X item as a free action.',
  },
  { name: 'Two-Hand', text: 'Requires two hands to use. Takes up 2 on hand slots.' },
  {
    name: 'Versatile',
    text: 'Can be used with either 1 or 2 hands, taking up that many on hand slots. Treated as a Two-Hand weapon when used with 2 hands.',
  },
  {
    name: 'Verse: [Weapon Type]',
    text: 'This weapon also counts as a [Weapon Type] weapon. It has the success effect and mastery bonus of all its weapon types.',
  },
]

// ---------------------------------------------------------------- Ranged

type RangedRow = [string, string, string, string, string, string, number]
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
    ['Bolas', 'Unarmed', 'D4 Crushing', '+Special', '25 ft', 'Disposable, Pinning', 20],
    ['Light Crossbow', 'Crossbow', 'D8 Slashing', '+2D8', '25 ft', 'Off-Hand', 75],
    ['Shortbow', 'Bow', 'D10 Piercing', '+2D10', '50 ft', 'Two-Hand', 75],
    ['Sling', 'Unarmed', 'D8 Crushing', '+Special', '50 ft', 'Ammo Versatility', 55],
  ]),
  ...ranged('Skilled', [
    ['Arcane Crystal', 'Unarmed', '3D8 Arcane', '-', '25 ft', 'Area 1, Disposable, Blinding', 175],
    ['Greatbow', 'Bow', 'D12 Crushing', '+3D12', '50 ft', 'Two-Hand', 225],
    ['Grenade', 'Unarmed', '2D8 Fire', '+Special', '25 ft', 'Area 1, Disposable, Grenade', 75],
    ['Heavy Crossbow', 'Crossbow', '4D4 Slashing', '+8D4', '50 ft', 'Long Load, Two-Hand', 300],
    ['Long Bow', 'Bow', 'D10 Piercing', '+2D10', '100 ft', 'Long Shot, Two-Hand', 225],
    ['Repeating Bow', 'Crossbow', 'D8 Crushing', '+2D8', '50 ft', 'Clip 4', 315],
  ]),
  ...ranged('Expert', [
    ['Cypher Crossbow', 'Crossbow', '3D6 Crushing', '+6D6', '15 ft', 'Long Load, Old Ways', 1750],
    ['Gauntlet Bow', 'Crossbow', '1D6 Slashing', '+2D6', '25 ft', 'No-Hand', 1000],
    ['Harpoon', 'Unarmed', '2D8 Piercing', '+Special', '20 ft', 'Pinning, Reel', 1350],
    [
      'Mortar',
      'Unarmed',
      '4D8 Fire',
      '+Special',
      '50 ft',
      'Area 3, Deploy, Grenade, Mortar, Two-Hand',
      2450,
    ],
    ['Old World Bow', 'Bow', '2D8 Piercing', '+0', '25 ft', 'Auto Target, Two-Hand', 1750],
    ['Vendren Bow', 'Bow', '2D6 Arcane', '+2D6', '100 ft', 'Mage Bolts, Two-Hand', 1350],
  ]),
]

export const RANGED_RULES = [
  'Ranged weapons do fixed damage instead of depending on your Offense rank.',
  'Ranged weapons require ammunition, tracked by scene: if you use an ammo at least once in a scene, reduce your stock of it by 1 at the end of the scene. They do not come with any ammo.',
]

export const RANGED_TYPES: Property[] = [
  {
    name: 'Bow',
    text: 'Per success: increase the range of this weapon by +5 feet (1 space) per success until the end of the scene. Mastery: attacks made within half the max range gain +1D4 to hit and damage.',
  },
  {
    name: 'Crossbow',
    text: 'Per success: you may gain Slow until the end of your next turn to give this attack +1D4 damage per success. Mastery: crossbows lose Two-Hand and gain Versatile; used with two hands they gain +1D6 damage.',
  },
  {
    name: 'Unarmed',
    text: 'Per success: grant your next attack this scene +1 to hit per success. Mastery: when 4 total successes happen on any turn, at the end of that turn you may make a free 1 success basic attack.',
  },
]

export const RANGED_PROPERTIES: Property[] = [
  {
    name: 'Ammo Versatility',
    text: 'Can use ammo of any type. -2 damage when not using ammo that matches weapon type. Treat 1 reload of gun ammo as 1 scene of ranged weapon ammo.',
  },
  {
    name: 'Area X',
    text: 'On a hit, everyone within X spaces (X*5 feet) of the target also takes the damage and effects of the attack. On a miss they only take half damage instead.',
  },
  { name: 'Auto Target', text: 'When you Critical Hit, the attack hits all enemies in range.' },
  {
    name: 'Blinding',
    text: 'This weapon can’t Critical Hit. On a hit everyone damaged by the attack gains Blind until the end of their next turn.',
  },
  {
    name: 'Clip X',
    text: 'You may take X Stress when you roll to hit to add +X to hit and damage to the attack.',
  },
  {
    name: 'Deploy',
    text: 'This must be deployed to attack with. Deploying costs 2 Actions. You are Immobile while deployed. 1 Action to cancel the deploy and pick up the weapon.',
  },
  {
    name: 'Disposable',
    text: 'Single use weapon that does not require, but can still use, ammo to attack. When used, if you have another disposable item, you may equip it as a free action.',
  },
  {
    name: 'Grenade',
    text: 'This can optionally use any gun ammo. It costs 1 reload of gun ammo to load an attack with gun ammo.',
  },
  {
    name: 'Long Load',
    text: 'You must reload after every hit with this weapon. Reloading takes 1 Action.',
  },
  {
    name: 'Long Shot',
    text: 'You may pay +1 Actions for an attack or ability that uses this weapon, to double the range of the attack or ability.',
  },
  {
    name: 'Mage Bolts',
    text: 'While on hand +20 max MP. You may pay +5 MP when making an attack to add +1D6 Arcane damage. When you Critical Hit restore 10 MP.',
  },
  { name: 'Mortar', text: 'This has twice the ammo cost.' },
  {
    name: 'No-Hand',
    text: 'Takes 0 hands to use; you may have one equipped per on hand slot without taking up the slot. Attacks with it do not trigger Swift Attacks. When you hit with a melee attack, or Critical Hit with another weapon, you may make a free 1 success basic attack with this.',
  },
  {
    name: 'Off-Hand',
    text: 'If you did not attack with this weapon on your turn, then at the end of your turn you may make a free 1 success basic attack with this weapon.',
  },
  { name: 'Old Ways', text: 'This attacks in a cone spread (15 ft cone: 6 spaces).' },
  { name: 'Pinning', text: 'Targets hit by this are Slow until the end of their next turn.' },
  {
    name: 'Reel',
    text: 'Target hit by this is pulled up to X feet closer to you where X is this weapon’s range. On a Critical Hit you may instead pull the target into any space in range.',
  },
  { name: 'Two-Hand', text: 'Requires two hands to use. Takes up 2 on hand slots.' },
  {
    name: 'Versatile',
    text: 'Can be used with either 1 or 2 hands, taking up that many on hand slots. Treated as a Two-Hand weapon when used with 2 hands.',
  },
]

// ---------------------------------------------------------------- Guns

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
    ['Ballistic', 'Mag 4', 'D8 + D4 Stone', '20 ft', '40 ft', 'Penetration', 1325],
    ['DCM', 'Flux 12', 'D12 + D4 Electric', '15 ft', '60 ft', 'Two-Hand', 1275],
    ['Feather Shot', 'Bullet 6', 'D6 + D4 Slashing', '15 ft', '30 ft', 'Full Auto', 1100],
    ['Mill Spark', 'Mag 5', '3D4 Crushing', '15 ft', '50 ft', 'Versatile', 1275],
    ['Revolver', 'Bullet 6', 'D12 Piercing', '10 ft', '30 ft', 'High Impact', 1100],
    ['RF Protector', 'Mag 10', 'D6 + D4 Fire', '15 ft', '40 ft', 'Brute Force 2', 1150],
    ['Safekeeper', 'Bullet 8', 'D6 + D4 Sonic', '15 ft', '45 ft', 'Empty', 1200],
    ['Quad Barrel', 'Mag 5', '4D4 Arcane', '5 ft', '20 ft', 'Quad Shot', 1350],
  ]),
  ...guns('Rifle', [
    ['Battle Rifle', 'Mag 5', '2D4 + D6 Stone', '25 ft', '75 ft', 'Aim, Two-Hand', 1375],
    ['DSR', 'Flux 10', 'D10 + D6 Sonic', '-', '150 ft', 'Perfected, Two-Hand', 1450],
    [
      'Flux Sniper',
      'Flux 2',
      '4D8 + D6 Piercing',
      '250 ft',
      '-',
      'Brute Force 4, Perfected, Sniper, Two-Hand',
      2000,
    ],
    ['Heavy Beam', 'Flux 7', 'D10 + D6 Acid', '40 ft', '75 ft', 'Two-Hand', 1550],
    ['Recon Rifle', 'Bullet 8', 'D8 + D6 Stone', '80 ft', '-', 'Perfected, Two-Hand', 1700],
    ['RF Origin', 'Mag 7', 'D12 + D6 Crushing', '20 ft', '50 ft', 'Two-Hand, Unstable', 1525],
    ['SMG', 'Mag 6', '2D6 Slashing', '15 ft', '60 ft', 'Empty, Full Auto, Two-Hand', 1600],
    ['Wake Up Call', 'Mag 5', 'D8 + D6 Cold', '30 ft', '100 ft', 'Full Auto, Two-Hand', 1850],
  ]),
  ...guns('Shotgun', [
    ['Burst Gun', 'Bullet 3', '3D8 Crushing', '5 ft', '20 ft', 'High Impact, Two-Hand', 1175],
    [
      'Double Barrel',
      'Bullet 2',
      'D12 + D8 Piercing',
      '10 ft',
      '25 ft',
      'Brute Force 2, Empty, Two-Hand',
      1275,
    ],
    ['Heavy Support', 'Mag 3', '2D8 Slashing', '20 ft', '40 ft', 'Strong Blast', 1100],
    ['Hunter', 'Mag 4', '5D4 Poison', '10 ft', '30 ft', 'Versatile', 1275],
    ['IFT', 'Flux 8', '2D6 + D8 Electric', '10 ft', '20 ft', 'Two-Hand', 1075],
    ['Repeater', 'Bullet 7', 'D10 + D8 Stone', '10 ft', '35 ft', 'Rapid Fire, Two-Hand', 1150],
    ['RF Endeavor', 'Bullet 4', '2D10 + D8 Fire', '15 ft', '60 ft', 'Pump Action, Two-Hand', 1200],
    ['Twilight Hammer', 'Bullet 6', '7D4 Arcane', '10 ft', '45 ft', 'Two-Hand', 1600],
  ]),
]

export const GUN_RULES = [
  'Guns are old world weapons that deal fixed damage, and need ammo tracked by reload. Guns do not come with any ammo loaded.',
  'Load is the number of attacks a gun can make before it has to be reloaded. Bullet: reloads bullet by bullet, 2 Actions. Mag: a small device full of ammo, 1 Action. Flux: an old world energy source the size of a large brick, 3 Actions; any action cost that can’t be paid the turn you reload turns into that many stacks of Stun.',
  'Guns have a Close Range (CR) in addition to their range. Attacks made within Close Range gain +1 success on a hit.',
  'Critical Hit damage by type: Pistol +2D4, Rifle +2D6, Shotgun +2D8.',
]

export const GUN_TYPES: Property[] = [
  {
    name: 'Pistol',
    text: '+2D4 on Critical Hit. Per success: your next attack with a gun this scene has its Close Range and Range increased by +5 feet (1 space) per success. Mastery: Critical Hits gain +1D4 damage.',
  },
  {
    name: 'Rifle',
    text: '+2D6 on Critical Hit. Per success: target’s next attack this scene has -1 to hit per success. Mastery: Critical Hits gain +1D6 damage.',
  },
  {
    name: 'Shotgun',
    text: '+2D8 on Critical Hit. Per success: you may reroll 1 damage dice of this attack per success. Mastery: Critical Hits gain +1D8 damage.',
  },
]

export const GUN_PROPERTIES: Property[] = [
  {
    name: 'Aim',
    text: 'You may pay +1 Actions for an attack or ability that uses this weapon to add +3 to hit and +2D4 to damage.',
  },
  {
    name: 'Brute Force X',
    text: 'Reroll any damage dice that roll X or less. Repeat until no longer X or less.',
  },
  {
    name: 'Empty',
    text: 'When you make an attack, if this has more than half of its full load, you can use all remaining load to gain +2D12 damage.',
  },
  {
    name: 'Full Auto',
    text: 'Full auto attacks cost 3 load, and may reroll the entire damage roll up to 3 times. If you can’t pay the full load cost, instead reroll up to 2 times.',
  },
  {
    name: 'High Impact',
    text: 'Critical Hit bonus damage dice are increased: Pistols replace D4s with D10s, Rifles replace D6s with D12s, Shotguns replace each D8 with 2D8.',
  },
  {
    name: 'Off-Hand',
    text: 'If you did not attack with this weapon on your turn, then at the end of your turn you may make a free 1 success basic attack with this weapon.',
  },
  {
    name: 'Penetration',
    text: 'When you roll max on one or more damage dice, the attack also hits and damages up to 1 other person within 5 ft (1 space) of the target.',
  },
  { name: 'Perfected', text: 'Only has a Close Range or Range.' },
  {
    name: 'Pump Action',
    text: 'Can only be used once per turn. You may ignore this property when you miss with an attack.',
  },
  { name: 'Quad Shot', text: 'Critical Hits with this weapon gain +4D4 damage.' },
  { name: 'Rapid Fire', text: 'You can spend 2 additional load to reroll a roll to hit.' },
  {
    name: 'Sniper',
    text: 'Treat yourself as Blind (-3 to hit) when attacking someone within 60 feet (12 spaces).',
  },
  {
    name: 'Strong Blast',
    text: 'After attacking push yourself back 10 feet (2 spaces), and take 3 Stress.',
  },
  { name: 'Two-Hand', text: 'Requires two hands to use. Takes up 2 on hand slots.' },
  {
    name: 'Unstable',
    text: 'When you Critical Hit, or reload, you and 1 enemy within Close Range lose 1 Stamina die and 1 Armor.',
  },
  {
    name: 'Versatile',
    text: 'Can be used with either 1 or 2 hands, taking up that many on hand slots. Treated as a Two-Hand weapon when used with 2 hands.',
  },
]

// ---------------------------------------------------------------- Ammo

export const AMMO_RULES = [
  'The cost of ammo is for a bundle of 3 scenes (ranged weapons) or 3 reloads (guns).',
  'Each unique ammo takes up 1 item space regardless of how many scenes or reloads of it you carry. The same ammo of a different ammo type counts as unique.',
  'Basic ammo can be bought in any type; special ammo has a specific type.',
  'Flux Cells: All, Round, Cartridge, and Shell type ammo can be bought as Flux cells. Instead of 3 reloads you buy 3 Flux Cells, which take up 2 item space (not 1) and can be used in any gun with Flux load.',
]

export const BASIC_AMMO: Ammo[] = [
  { id: 'poor_quality', name: 'Poor Quality', damage: '-2', cost: 6 },
  { id: 'regular', name: 'Regular', damage: '+0', cost: 12 },
  { id: 'high_quality', name: 'High Quality', damage: '+1D4', cost: 24 },
  { id: 'hunter', name: 'Hunter', damage: '+3', cost: 60 },
  { id: 'masterwork', name: 'Masterwork', damage: '+3D4', cost: 240 },
]

export const AMMO_TYPES = [
  { weapon: 'Bow', ammo: 'Arrows', bundle: '3 scenes' },
  { weapon: 'Crossbow', ammo: 'Bolts', bundle: '3 scenes' },
  { weapon: 'Unarmed', ammo: 'Stones', bundle: '3 scenes' },
  { weapon: 'Pistol', ammo: 'Rounds', bundle: '3 reloads' },
  { weapon: 'Rifle', ammo: 'Cartridges', bundle: '3 reloads' },
  { weapon: 'Shotgun', ammo: 'Shells', bundle: '3 reloads' },
]

type SpecialAmmoRow = [string, string, string, string, number]
export const SPECIAL_AMMO: SpecialAmmo[] = (
  [
    ['Accelerating', 'Arrow', '+1', '-2 to hit, Accelerate', 75],
    ['Accurate Cartridge', 'Cartridge', '+2', '+1 to hit', 75],
    ['Assassin', 'All', '+1D4 Poison', '+2 to hit', 175],
    ['Blessed', 'Round', '+1D6 Holy', '+1D6 to hit, Blessing', 425],
    ['Bloodthirsty', 'Bolt', '+3', 'Hunger 3', 90],
    ['Crystal', 'Stone', '+2', 'Shatter', 75],
    ['Demon Cartridge', 'Cartridge', '+0', 'Demonic', 175],
    ['Dwarven', 'Bolt', '+5', '-2 to hit, Giant Hunter', 125],
    ['Elven', 'Arrow', '+3', '+1 to hit, Giant Hunter', 125],
    ['Explosive', 'Shell', '+2 Sonic', 'Area 2', 125],
    ['Fairy', 'Arrow', '+1D6 Sonic', 'Teleport', 125],
    ['Fey Flower', 'Stone', '+1D6 Cold', 'Garden', 125],
    ['Gnome', 'Stone', '+1D6 Arcane', 'Teleport', 125],
    ['Goliath', 'Bolt', '+3', 'Slam 2', 125],
    ['Heavy', 'Bolt', '+3 Stone', 'Heavy', 175],
    ['Hellfire', 'Shell', '+2 Fire', 'Furnace', 75],
    ['Hollow', 'Round', '+2D4 + 4', '-3 to hit', 175],
    ['Ignition', 'Stone', '+1 Fire', 'Fire Starter', 75],
    ['Lightning', 'Round', '+2 Electric', 'Arcing', 75],
    ['Medic', 'Stone', '+3 Acid', 'Restorative Mist', 125],
    ['Old Tech', 'All', '+4 Stone', 'Eternal', 2400],
    ['Oversized', 'Bolt', '-4', 'Oversized', 175],
    ['Pressure', 'Round', '+2D8 + 4', 'Reckless 6', 175],
    ['Queen’s Guard', 'Shell', '+3', 'Guardian', 525],
    ['Rock Salt', 'Shell', '-6 Stone', 'Long Range', 125],
    ['Rubber Cartridge', 'Cartridge', '-4', 'Knockout', 90],
    ['Silvered', 'All', '+3', 'Ignore all Immunity and Resistance', 1000],
    ['Slug', 'Shell', '+0', '+3 to hit, Slam 1', 90],
    ['Spiral Cartridge', 'Cartridge', '+2D4 + 1 Piercing', 'Hunger 3', 125],
    ['Spread', 'Shell', '-2', 'Widespread', 125],
    ['Starmetal', 'All', '+1D12 + 4 Stone', 'Star Touched', 4000],
    ['Tracer', 'All', '+1', 'Tracking', 75],
    ['Trick Shot', 'Arrow', '+2', 'Trick Shot', 90],
    ['Vampire', 'Round', '+0', 'Vamp', 525],
    ['Wild Shot', 'All', '+1D4', 'Cluster', 90],
    ['Wizard Shot', 'All', '+2 Arcane', 'Wizard', 125],
  ] as SpecialAmmoRow[]
).map(([name, type, damage, property, cost]) => ({
  id: id(name),
  name,
  type,
  damage,
  property,
  cost,
}))

export const AMMO_PROPERTIES: Property[] = [
  { name: 'Accelerate', text: 'Add half the spaces between you and the target to hit and damage.' },
  {
    name: 'Arcing',
    text: 'On a Critical Hit deal 2D6 Electric to up to 2 other targets in the scene.',
  },
  {
    name: 'Area X',
    text: 'On a hit, everyone within X spaces (X*5 feet) of the target also takes the damage and effects of the attack. On a miss they only take half damage instead.',
  },
  {
    name: 'Blessing',
    text: 'If you roll a 6 on one or more damage dice, add +2D6 Holy to the attack.',
  },
  {
    name: 'Cluster',
    text: '+2D4 Critical Hit damage. On a Critical Hit increase this bonus by +1D4 until the end of the scene.',
  },
  {
    name: 'Demonic',
    text: 'If you roll max on one or more damage dice, the target loses 1 Stamina die.',
  },
  {
    name: 'Eternal',
    text: 'This ammo is indestructible, can be reused, and is assumed to be retrieved at the end of every scene it was spent if possible.',
  },
  {
    name: 'Fire Starter',
    text: 'The space below the target becomes Difficult Terrain until the end of the scene. If anyone takes Fire damage in that space, it becomes Deadly Terrain that deals 1D6 Fire until the end of the scene.',
  },
  {
    name: 'Furnace',
    text: 'On a Critical Hit in Close Range deal 3D6 Fire to all enemies in Close Range.',
  },
  {
    name: 'Garden',
    text: 'On a miss grow a massive Fey flower in an unoccupied space in the scene. It takes up 1 space, is 10 feet tall, and provides Cover to all adjacent until the end of the scene. You can always choose to miss on purpose.',
  },
  { name: 'Giant Hunter', text: 'On any attack you may take a -1 to hit to add +1D4 to damage.' },
  { name: 'Guardian', text: 'On a Critical Hit restore 1 Armor to an ally in the scene.' },
  { name: 'Heavy', text: 'Range is cut in half. On a Critical Hit grant the attack +1 success.' },
  {
    name: 'Hunger X',
    text: 'When you attack someone at half Resolve or less, gain +X to hit and damage.',
  },
  {
    name: 'Knockout',
    text: 'On a Critical Hit target is knocked Prone. If already Prone instead add +1D6 to the Critical Hit damage.',
  },
  { name: 'Long Range', text: '+15 ft to Close Range and Range.' },
  {
    name: 'Oversized',
    text: 'Attack cannot Critical Hit. Target spends 1 Stamina die when hit by an attack (before choosing to Dodge).',
  },
  { name: 'Reckless X', text: 'Take X Stress when you attack.' },
  {
    name: 'Restorative Mist',
    text: 'On a miss heal an ally in the scene 1D8 Resolve (you can always choose to miss on purpose). Cracked open outside of combat, spend 1 scene or reload of it to heal yourself and all nearby allies 2D8 Resolve.',
  },
  {
    name: 'Shatter',
    text: 'On a miss, deal 0 damage and all effects of the attack or ability to the target and everyone within 5 feet (1 space) of them.',
  },
  { name: 'Slam X', text: 'On hit push the target X spaces (X*5 feet).' },
  {
    name: 'Star Touched',
    text: 'On a Critical Hit the attack loses all damage types and becomes Chaos type damage instead (ignores Armor).',
  },
  {
    name: 'Teleport',
    text: 'This teleports directly to the target. The attack ignores Cover, and you don’t need unbroken line of sight to hit.',
  },
  {
    name: 'Tracking',
    text: 'On hit the target can’t make Stealth checks, and if Invisible can still be targeted until the end of the scene.',
  },
  {
    name: 'Trick Shot',
    text: 'On 1 success, or a miss, the attack also hits another target of your choice within 15 feet (3 spaces) of the original target.',
  },
  { name: 'Vamp', text: 'Attacks you make that are not Dodged heal you 1D4 Resolve per success.' },
  { name: 'Widespread', text: 'Using Dodge against this attack costs +1 Stamina die per success.' },
  {
    name: 'Wizard',
    text: 'On a Critical Hit restore 3D6 MP to yourself or anyone else in the scene.',
  },
]

/** Clothes (p. 131). Wearing clothes or no armor gives 3D10 Stamina. */
export const CLOTHES = [
  { name: 'Simple clothes', cost: '2s' },
  { name: 'Comfortable / well made clothes', cost: '4s' },
  { name: 'Fashionable clothes', cost: '8 + 1D6s' },
  { name: 'High fashion clothes', cost: '20s' },
  { name: 'Noble / old world clothes', cost: '40s' },
]
