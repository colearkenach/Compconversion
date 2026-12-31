import type { CombatAction, DamageType, StatusEffect } from './types'

/** The rulebook version this app's data comes from. Update when the data is refreshed. */
export const RULES_VERSION = 'Beta 3'

// Inversion RPG Beta 3, Getting Started (p. 9) and Chapter 2: Rules (pp. 98-107).

/** Successes for a total roll: every five points is one success. */
export const SUCCESS_TABLE = [
  { min: 20, successes: 4, label: '20 or higher' },
  { min: 15, successes: 3, label: '15 or higher' },
  { min: 10, successes: 2, label: '10 or higher' },
  { min: 5, successes: 1, label: '5 or higher' },
  { min: -Infinity, successes: 0, label: '4 or lower' },
]

/** Skill Points gained at each level (index 0 = level 1). */
export const LEVEL_TABLE = [25, 5, 5, 5, 8, 8, 8, 8, 12, 12, 12, 12]
export const MAX_LEVEL = 12

export const STATUS_EFFECTS: StatusEffect[] = [
  {
    name: 'Afflicted',
    effect: 'Take 1D6 damage at the start of your turn until end of scene. Stacks.',
  },
  { name: 'Blind', effect: '-3 to all skill checks.' },
  { name: 'Cover', effect: 'Half damage taken from all ranged attacks (apply before armor).' },
  {
    name: 'Deadly',
    effect: 'Entering or starting a turn in this space deals damage specified by ability/effect.',
  },
  {
    name: 'Difficult',
    effect: 'Entering difficult terrain costs 2 spaces of movement instead of 1.',
  },
  { name: 'Fatigue', effect: 'Decrease the size of dice rolled for skill checks by 1. Stacks.' },
  {
    name: 'Grappled',
    effect: 'Grappled targets move when either does, and ignore each other’s Dodge.',
  },
  {
    name: 'Immobile',
    effect: 'Can’t swift attack, Dodge, Brace Armor, or leave your current space.',
  },
  {
    name: 'Prone',
    effect: 'Knocked down. Can’t use Dodge or leave your space. 1 Action to stand.',
  },
  {
    name: 'Slow',
    effect: 'Speed is cut in half. 2 stacks of Slow removes Slow and grants Immobile.',
  },
  { name: 'Stun', effect: 'Lose 1 Action on your turn. Stacks.' },
  { name: 'Vigor', effect: '+1 Actions during your turn. Stacks.' },
]

/** Statuses that a character sheet tracks as stacking counters. */
export const STACKING_STATUSES = ['Afflicted', 'Fatigue', 'Stun', 'Vigor', 'Slow']

export const DAMAGE_TYPES: DamageType[] = [
  { name: 'Arcane', sources: 'Magic, Fey, and some old world tech.' },
  {
    name: 'Chaos',
    sources: 'Abyss born creatures, powerful abilities, and old world tech.',
    ignoresArmor: true,
  },
  { name: 'Cold', sources: 'Water, ice, and extreme cold weather.' },
  { name: 'Crushing', sources: 'Weapons, blunt objects, strong forces.' },
  { name: 'Electric', sources: 'Energy, electricity, and violent storms.' },
  { name: 'Fire', sources: 'Fire, extreme heat, and burning land.' },
  { name: 'Holy', sources: 'Divine, angelic, and radiant power.' },
  { name: 'Necrotic', sources: 'Demonic, death, and shadow power.' },
  { name: 'Piercing', sources: 'Weapons, pointed objects, sharp forces.' },
  { name: 'Poison', sources: 'Toxins, monsters, and plants.' },
  { name: 'Slashing', sources: 'Weapons, sharp objects, slicing forces.' },
  { name: 'Sonic', sources: 'Sound, wind, and force based abilities.' },
  { name: 'Stone', sources: 'Rocks, metal, and old world tech.' },
  {
    name: 'Stress',
    sources: 'Social skills, pressure, exploration, and some old world tech.',
    ignoresArmor: true,
  },
]

export const COMBAT_ACTIONS: CombatAction[] = [
  {
    name: 'Basic Attack',
    cost: '1 Action',
    description: 'Roll a combat skill check to hit. If you hit roll damage.',
  },
  {
    name: 'Brace Armor',
    cost: 'Free',
    description:
      'After damage dice are rolled, reduce your Armor by 1 until the end of the scene to set all damage dice of the attack to 1.',
  },
  {
    name: 'Change Gear',
    cost: '1 Action',
    description: 'Change what you have on hand or pull things from a container.',
  },
  {
    name: 'Diplomacy',
    cost: '2 Actions',
    description:
      'Ignores Dodge. Roll a social skill check and deal Stress damage equal to the total roll to one target in the scene per success on the skill check.',
  },
  {
    name: 'Delay',
    cost: '2 Actions',
    description:
      'Choose a combat action or ability that costs 2 Actions or less. You can use it anytime before your next turn without paying its Action cost.',
  },
  {
    name: 'Grapple',
    cost: '1 Action',
    description:
      'Make an action skill check to grapple. While grappled both of you take up the same space, ignore Dodge, are Slow, and move when either moves.',
  },
  {
    name: 'Move',
    cost: '1 Action',
    description:
      'Move up to your Speed spaces. You may take other actions during the movement (ex: Move 2 spaces, attack, move 2 more).',
  },
  {
    name: 'Run',
    cost: '2 Actions',
    description:
      'Move up to three times your Speed spaces. Until the start of your next turn you miss all attacks, and do not trigger Swift Attacks.',
  },
  {
    name: 'Scene Attack',
    cost: 'N/A',
    description:
      'Bonus damage to any attack that uses part of the scene to your advantage. +1D8 damage to the attack. If a skill check is required then instead +2D6 damage per success on the skill check.',
  },
  {
    name: 'Skill Check',
    cost: '1 Action',
    description:
      'If a specific task or challenge requires a skill check, it costs 1 Action to make that roll. Does not apply to Scene Attacks.',
  },
  {
    name: 'Swift Attack',
    cost: 'Free Action',
    description:
      'When someone makes a ranged attack in melee reach, or leaves your melee reach, you get a free basic melee attack against them.',
  },
]

export interface RuleSection {
  title: string
  page: number
  points: string[]
}

export const CORE_RULES: RuleSection[] = [
  {
    title: 'Dice Rolls',
    page: 99,
    points: [
      'When you try something that has a meaningful consequence or chance of failure, roll 1D12 and add a bonus based on your skills.',
      'Every five points of the total is one Success. The harder the challenge the more successes it needs. Successes add up until the challenge is overcome.',
      'A roll of 1 on the die is a failure regardless of bonus, and -1 Success (if applicable).',
      'Rounding: always round down unless told otherwise. Doubling or multiplying increases the dice rolled unless increasing a flat number.',
    ],
  },
  {
    title: 'Failing Skill Checks',
    page: 99,
    points: [
      'When you fail a skill check, the same roll cannot be attempted again until the situation changes, a short or long rest is taken, or you take 1 stack of Fatigue to attempt the roll one more time and add to your current successes.',
    ],
  },
  {
    title: 'Help',
    page: 99,
    points: [
      'Allies can Help with a skill check if it’s a challenge other people can assist with. For physical tasks they must also be close.',
      'An ally can only Help if they have the same or higher rank in the skill than you do. When an ally Helps, double your bonus to the roll.',
    ],
  },
  {
    title: 'Scenes & Initiative',
    page: 99,
    points: [
      'A scene is a complete encounter of fighting, talking, or exploring.',
      'High stakes or complex scenes use Initiative: a Volition skill check. Turns go in groups by number of successes, highest first. In a group all enemies go first, then players.',
    ],
  },
  {
    title: 'Short Rest',
    page: 100,
    points: [
      'Half an hour where your group slows down and composes themselves. You can take two short rests in a day.',
      'You may spend Skill Points during any rest. “Per rest” abilities reset on a short or long rest.',
      'Taking a rest in a dangerous place increases the difficulty of challenges in the area by +1 success needed.',
    ],
  },
  {
    title: 'Long Rest',
    page: 100,
    points: [
      'Eight hours of rest. A long rest heals your Stamina to full and resets “per day” abilities.',
      'All Fatigue is removed with a long rest that includes a meal and drinks (Filling Rations and Restful Sleep or better).',
    ],
  },
  {
    title: 'Fatigue',
    page: 100,
    points: [
      'Fatigue reduces the dice you roll for a skill check to one size smaller (D12 to D10, D10 to D8, etc). Minimum D4.',
      'Gain Fatigue for every 3 hours of exploration without a rest, for each long rest without water or food that day, and for resting in dangerous or intense weather.',
    ],
  },
  {
    title: 'Social Scenes',
    page: 100,
    points: [
      'The main skills are Bluff, Charm, Intimidate, and Negotiate. Most social checks need some amount of successes to convince the person.',
      'Some people have an Attitude that makes some skills grant bonus or negative successes, and a set amount of Patience.',
    ],
  },
  {
    title: 'Exploration',
    page: 100,
    points: [
      'Without a Swim or Fly speed you swim at half your Speed and can’t fly.',
      'Falling deals 1D6 Stress damage per 10 feet. Unspecified hazards deal 1D6 damage.',
      'Traveling unprotected through dangerous areas deals 1D6 Stress damage every 10 minutes or check outside of combat.',
    ],
  },
  {
    title: 'Carry Load',
    page: 101,
    points: [
      'You start with a carry load of 10 item space, increased by Brawn and equipment.',
      'Clothes and things that take one hand take 1 item space. Armor and two-handed things take 2. Everything else takes 1 unless it says otherwise.',
      'What you have on hand and anything you’re wearing counts. Every 1,000 coins take up 1 item space.',
      'You can drag twice as much as you can carry. Over your carry load you become Slow; over what you can drag you become Immobile.',
    ],
  },
  {
    title: 'Food & Sleep',
    page: 101,
    points: [
      'No Food: +1 Fatigue. Basic Rations: no bonus. Filling Rations: 1 reroll until your next rest. Extravagant Rations: 2 rerolls until your next rest.',
      'Poor Sleep: +1 Fatigue. Normal Sleep: no bonus. Restful Sleep: 1 reroll at the start of every scene today. Enhanced Sleep: 2 rerolls at the start of every scene today.',
    ],
  },
  {
    title: 'Travel Actions',
    page: 101,
    points: [
      'Once a day when traveling, each player chooses one travel action. Players choosing the same action add their successes together.',
      'Push On, Scout (Perception), Hunt (combat), Relax, Pore Over Maps (History), Search (knowledge: 2D12 silver per success), Study Trinket, Prepare, Perform, Practice, Bottle Magics (Arcana), Talk (social).',
    ],
  },
]

export const COMBAT_RULES: RuleSection[] = [
  {
    title: 'Actions & Rounds',
    page: 103,
    points: [
      'Each player and enemy has 1 turn per round in initiative order. Players have 2 Actions on their turn.',
      'A round is when everyone in the scene has taken a turn, roughly 10 seconds of in-game time.',
    ],
  },
  {
    title: 'Stamina',
    page: 103,
    points: [
      'Stamina represents the wounds you can shrug off and stress you can handle. 0 Stamina is not death: you’re exhausted and unable to take actions.',
      'Your turn in combat is skipped while at 0 Stamina. If you hit 0 during combat, after combat ends you are set to 0 regardless of later healing in that fight.',
      'While at 0 Stamina, if you take damage on three separate rounds during a combat scene (or three different times out of combat), you die. The count resets every time you are healed.',
    ],
  },
  {
    title: 'Attacking',
    page: 103,
    points: [
      'Roll a combat skill check (Offense, Defense, Health, or Guns). One or more successes is a hit.',
      'Melee attacks hit an adjacent space or your own space. Reach increases melee range by +1 (stacks). Ranged attacks specify a max range in spaces.',
      'A roll of 12 on the die when rolling to hit is a Critical Hit. Critical Hit Threshold lowers the number needed (12 to 11+, etc). It stacks.',
      'If an ability hits multiple people or an area, everyone chooses to Dodge separately. Abilities which ignore Dodge do not roll to hit unless they have “per success” effects.',
    ],
  },
  {
    title: 'Dodge',
    page: 104,
    points: [
      'After a roll to hit, before damage is rolled, spend 1 Dodge per success rolled to cause the attack to miss. Then reduce your max Dodge by 1 until the end of the scene.',
      'At the start of your turn your Dodge refills to max. If Dodge is ever negative, attacks against it gain +1 success per negative point.',
    ],
  },
  {
    title: 'Armor',
    page: 104,
    points: [
      'When you take damage, subtract your Armor. If Armor reduces the damage to 0 or less, you instead take 1 damage.',
      'At the end of combat your Armor refills to max. If Armor is ever negative, attacks against it gain +3 damage per negative point.',
      'Brace Armor: after damage dice are rolled, reduce your Armor by 1 until the end of the combat scene to set all damage dice of the attack to 1.',
    ],
  },
  {
    title: 'Combat Spaces',
    page: 104,
    points: [
      'Combat takes place on a grid of 5 foot spaces. A space holds 1 creature or object.',
      'Small and Medium occupy 1 space. Large occupy 2 to 4 (often 2x2). Giant occupy 5 to 9 (often 3x3). Anything larger is Monstrous: both a creature and terrain.',
    ],
  },
  {
    title: 'Resistance, Immunity & Vulnerable',
    page: 105,
    points: [
      'Resistance: half damage from that type (after Armor). Immunity: no damage from that type. You need it for all damage types of an attack.',
      'Vulnerable: double damage from that type (after Armor). You only need to be Vulnerable to one type of an attack.',
      'Vulnerable and Resistance to the same type cancel out. Vulnerable reduces Immunity to Resistance. None of these stack.',
      'All damage that happens at the start of someone’s turn ignores their Armor.',
    ],
  },
]

export const COMBAT_RESOURCES = [
  {
    name: 'Ability Points (AP)',
    formula: 'Volition rank x 3',
    text: 'Only available in a combat scene. Start full; refill to full after every full round you don’t use or spend AP.',
  },
  {
    name: 'Deft & Brutal Ire',
    formula: 'Acrobatics rank = max Deft Ire; Brawn rank = max Brutal Ire',
    text: 'Only available in a combat scene. Start at 0 and reset to 0 at the end of every scene. Two separate pools.',
  },
  {
    name: 'Dice Pool',
    formula: 'Perform rank x 2',
    text: 'Only available in a combat scene. Starts empty. When full, adding a die may instead increase 1 die in the pool by 1 size (max D12). Each style uses a different Perform skill.',
  },
  {
    name: 'Magic Points (MP)',
    formula: 'Arcana rank x 10',
    text: 'Start full at the start of the day, spent by abilities. Restore during short rests with an Arcana skill check (2x the total roll); a long rest restores all.',
  },
]

/** Base starting silver. Updated to 300 for the current rules (Beta 3 printed 1,200). */
export const STARTING_SILVER = 300

export const STARTING_WEALTH_RULES = [
  'You start with 300 silver. Gain +1D6 silver for each unspent Skill Point you have.',
  'Gain 1D6 x 10 silver for every Background you have, and every rank you have in History, Streetwise, and Wilderness.',
  'Gain 2D6 x 10 silver for every skill you have at rank 3 or higher, every rank you have in Perform, every Perform skill at rank 1 or higher, and every rank you have in Ride.',
  'Gain 200 silver for: having rank 3 in 1 or more knowledge skills; every language known past the first 3; having at least rank 1 in 8 different skills; not having any skills at rank 4 or higher.',
  'During character creation only, you can spend Skill Points to gain silver directly: 1,000 silver per Skill Point. Skill Points spent this way cannot be recovered.',
  'You start with a free set of Simple clothes. All clothes grant 3 Dodge and 0 Armor.',
]

export const CURRENCY = { copperPerSilver: 12, silverPerGold: 100 }
