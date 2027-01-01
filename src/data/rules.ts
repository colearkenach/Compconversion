import type { CombatAction, DamageType, StatusEffect } from './types'

/** The rulebook version this app's data comes from. Update when the data is refreshed. */
export const RULES_VERSION = 'Beta 4.2'

// Inversion RPG Beta 4.2, Chapter 2: Core Rules (pp. 134-153).

/** Successes for a total roll: every five points is one success, with no cap. */
export const SUCCESS_TABLE = [
  { min: 20, successes: 4, label: '20 or higher (+1 per 5 more)' },
  { min: 15, successes: 3, label: '15 or higher' },
  { min: 10, successes: 2, label: '10 or higher' },
  { min: 5, successes: 1, label: '5 or higher' },
  { min: -Infinity, successes: 0, label: '4 or lower' },
]

/** Skill Points gained at each level (index 0 = level 1). */
export const LEVEL_TABLE = [25, 5, 5, 5, 8, 8, 8, 8, 12, 12, 12, 12]
export const MAX_LEVEL = 12

/** Dice sizes from largest to smallest: the "die steps" (p. 135). */
export const DIE_STEPS = [12, 10, 8, 6, 4] as const

export const STATUS_EFFECTS: StatusEffect[] = [
  { name: 'Blind', effect: '-3 to all skill checks.' },
  {
    name: 'Cover',
    effect:
      'Half damage taken from all ranged attacks (apply before Armor). Granted by effects that grant Cover, and any large and sturdy terrain or objects.',
  },
  {
    name: 'Deadly',
    effect:
      'Terrain effect. Entering or starting your turn in this space deals damage specified by the ability or effect.',
  },
  {
    name: 'Difficult',
    effect:
      'Terrain effect. Entering difficult terrain costs 10 ft (2 spaces) of movement instead of 5 ft.',
  },
  { name: 'Disoriented', effect: 'Bonus to all skill checks becomes +0 and can’t be increased.' },
  {
    name: 'Entangled',
    effect:
      'Can’t move or be moved out of your space except by what is entangling you. Can be broken with a 2 success action skill check.',
  },
  { name: 'Fatigue', effect: 'Decrease the size of dice rolled for skill checks by 1. Stacks.' },
  { name: 'Haste', effect: '+1 Action on your turn. Stacks.' },
  {
    name: 'Immobile',
    effect: 'Can’t Brace Armor, Dodge, make Swift Attacks, or move out of your space.',
  },
  {
    name: 'Prone',
    effect:
      'Knocked down. Can’t Dodge, and are Slow until you stand up. Lasts until you stand up. Costs 1 Action to stand.',
  },
  {
    name: 'Slow',
    effect:
      'Speed is cut in half. If already Slow, gaining Slow again grants you Immobile instead.',
  },
  {
    name: 'Start of Turn',
    effect:
      'Any effect that deals ongoing damage at the start of someone’s turn. Lasts until the end of the scene, and ignores Armor. Stacks.',
  },
  {
    name: 'Stun',
    effect:
      '-1 Action on your turn. Stacks. Stacks of Stun are removed after the turn it removes an action.',
  },
]

/** Statuses that a character sheet tracks as stacking counters. */
export const STACKING_STATUSES = ['Fatigue', 'Haste', 'Start of Turn', 'Stun']

export const DAMAGE_TYPES: DamageType[] = [
  {
    name: 'Acid',
    sources: 'Corrosive fluid, old world fuel rods, Fey cursed waters, and destructive chemicals.',
  },
  { name: 'Arcane', sources: 'Magic, Fey, old world tech, and relics.' },
  {
    name: 'Chaos',
    sources: 'Abyss creatures, powerful abilities, old world tech, and the eldritch.',
    ignoresArmor: true,
  },
  { name: 'Cold', sources: 'Water, ice, weather, and elementals.' },
  { name: 'Crushing', sources: 'Weapons, blunt objects, strong forces, and the environment.' },
  { name: 'Electric', sources: 'Energy, tech, storms, and elementals.' },
  { name: 'Fire', sources: 'Fire, heat, lava, and elementals.' },
  {
    name: 'Holy',
    sources: 'Divine entities, radiant powers, angels, and prayer and ritual blessed objects.',
  },
  {
    name: 'Necrotic',
    sources: 'Demonic entities, dead powers, undead, and worship and ritual cursed objects.',
  },
  { name: 'Piercing', sources: 'Weapons, pointed objects, sharp forces, and the environment.' },
  { name: 'Poison', sources: 'Animals, toxins, plants, and monsters.' },
  { name: 'Slashing', sources: 'Weapons, bladed objects, slicing forces, and the environment.' },
  { name: 'Sonic', sources: 'Sound, wind, pressures, and elementals.' },
  { name: 'Stone', sources: 'Rocks, metals, tech, and elementals.' },
  {
    name: 'Stress',
    sources: 'Social skills, exploration, mental forces, and old world tech.',
    ignoresArmor: true,
  },
]

export const COMBAT_ACTIONS: CombatAction[] = [
  {
    name: 'Basic Attack',
    cost: '1 Action',
    description: 'Roll a combat skill check to hit. If you hit, roll damage.',
  },
  {
    name: 'Brace Armor',
    cost: 'Armor',
    description:
      'After damage dice are rolled, reduce your Armor by 1 until the end of the scene and set all damage dice to their lowest possible side. Your remaining Armor still reduces the damage.',
  },
  {
    name: 'Change Gear',
    cost: '1 Action',
    description: 'Change what you have on hand or pull something from a nearby container.',
  },
  {
    name: 'Delay',
    cost: '2 Actions',
    description:
      'Choose an action or ability that costs 1 Action or less. You can use it anytime before your next turn on other people’s turns.',
  },
  {
    name: 'Diplomacy',
    cost: '2 Actions',
    description:
      'Can’t be Dodged. Roll a social skill check, and deal Stress damage equal to the total roll to one target in the scene per success.',
  },
  {
    name: 'Dodge',
    cost: 'Stamina Dice',
    description:
      'When you are hit, you may spend 2 Stamina dice per success on an incoming attack to Dodge the attack, causing it to miss you. You don’t roll the dice you spend.',
  },
  {
    name: 'Grapple',
    cost: '1 Action',
    description:
      'Roll an action skill check. On 2+ successes you give someone within 5 ft the Entangled status effect. They move with you when you move.',
  },
  {
    name: 'Move',
    cost: '1 Action',
    description: 'Move up to your Speed. You may take other actions during the movement.',
  },
  {
    name: 'Scene Attack',
    cost: 'N/A',
    description:
      'Bonus damage to any attack or ability that uses the scene to your advantage: +2D4 damage, or +2D6 damage per success if a skill check is required. It still rolls to hit. Flanking counts.',
  },
  {
    name: 'Skill Check & Interact',
    cost: '1 Action',
    description:
      'Make a skill check in combat (not for Scene Attacks), interact with something, or perform any simple action that isn’t specified.',
  },
  {
    name: 'Sprint',
    cost: '2 Actions',
    description:
      'Move up to twice your Speed. Until the start of your next turn, you miss with all attacks and do not trigger Swift Attacks.',
  },
  {
    name: 'Swift Attack',
    cost: 'N/A',
    description:
      'When someone makes a ranged attack in your melee reach, or fully leaves your melee reach, you get a free 1 success basic melee attack against them.',
  },
]

export interface RuleSection {
  title: string
  page: number
  points: string[]
}

export const CORE_RULES: RuleSection[] = [
  {
    title: 'Skill Checks',
    page: 135,
    points: [
      'When you try something with a chance of failure, roll 1D12 and add a bonus based on your skills. Every five points of the total is one success.',
      'A roll of 1 is a failure regardless of bonus, and -1 success (if applicable). Successes from multiple rolls add up until the challenge is overcome.',
      'Rounding: always round down. Doubling or multiplying doubles the dice rolled unless told otherwise.',
      'Die steps go D12 > D10 > D8 > D6 > D4 (max D12, min D4).',
    ],
  },
  {
    title: 'Failing Skill Checks',
    page: 135,
    points: [
      'A failed challenge can’t be attempted again until the situation, challenge, or your tools change, a long rest is taken, or you take 1 Fatigue to attempt the roll one last time (once per challenge).',
      'You can always choose to fail any skill check or roll, and treat it as rolling 1 on all dice.',
    ],
  },
  {
    title: 'Scenes & Initiative',
    page: 135,
    points: [
      'A scene is a complete encounter of fighting, talking, or exploring.',
      'If a scene has high stakes, involves combat, is complex, or is time sensitive, roll Initiative: a Volition skill check. Highest successes go first; on ties enemies go first.',
    ],
  },
  {
    title: 'Resolve',
    page: 136,
    points: [
      'Resolve is how much you can shrug off or ignore. Damage you take reduces your Resolve, which can’t go below 0.',
      '0 Resolve is not death: you’re exhausted and your turn in combat is skipped. If you’re healed from 0, you can take your turn this round. Your space counts as unoccupied Difficult terrain.',
      'If your Resolve was ever 0 during combat, gain 1 Fatigue after combat ends.',
      'Dying: while at 0 Resolve, if you take damage on 3 separate rounds in combat (or 3 separate times out of combat), you die. The count resets every time you heal.',
    ],
  },
  {
    title: 'Stamina',
    page: 137,
    points: [
      'Stamina is a pool of dice. At the start of the day put dice in front of you equal to your Stamina. The Recover Strength rest action, or a long rest, refills it.',
      'Spend 1 Stamina die to add it to any roll you make (once per roll), even after the roll if nothing else has happened.',
      'After spending a die, reduce it by 1 step (D12 > D10 > D8 > D6 > D4) and return it to your pool. A spent D4 is removed until the pool is refilled.',
      'If Stamina is ever negative, attacks and skill checks against you gain +1 success per point of negative Stamina.',
    ],
  },
  {
    title: 'Helping',
    page: 137,
    points: [
      'When someone Helps, they spend one of their Stamina dice and add it to the roll. Both people must be able to perform the action, and both pay any cost or consequence.',
    ],
  },
  {
    title: 'Fatigue',
    page: 137,
    points: [
      'Fatigue reduces the dice you roll for skill checks by one size per stack (minimum D4). It is only removed by a full and hearty meal and a restful sleep.',
      'Gain Fatigue for dropping to 0 Resolve in combat, a full day without food or drink, skipping sleep on a long rest (2), every three exploration scenes without a rest, and each scene in dangerous conditions without protection.',
    ],
  },
  {
    title: 'Social Scenes',
    page: 138,
    points: [
      'Social checks need some amount of successes to convince the person.',
      'Attitude changes how people respond to skills; Patience is how long they listen; Reputation is what factions have heard about the group.',
    ],
  },
  {
    title: 'Carry Load & Coins',
    page: 139,
    points: [
      'You start with a carry load of 10 item space. Over your carry load you are Slow. You can drag twice your carry load, and are Immobile dragging more.',
      'Clothes and one-handed things take 1 item space. Armor and two-handed things take 2. Everything else takes 1 unless it says otherwise.',
      'You can have two things on hand. Every 500 coins take up 1 item space (round down).',
      '12 copper = 1 silver. 1 gold = 100 silver. Traders buy equipment for a tenth of its listed cost.',
    ],
  },
  {
    title: 'Exploration',
    page: 140,
    points: [
      'Falling deals 1D6 Stress per 10 ft. Unspecified hazards deal 2D6 Stress. Being knocked into a wall deals 2D6 Stress.',
      'Hostile sites have a Site Rank, added to successes needed for skill checks and to Treasure Rolls.',
      'Dim light and darkness count as Blind (-3). You swim at half Speed and can’t fly without a Fly Speed.',
    ],
  },
  {
    title: 'Sleep & Rest Quality',
    page: 140,
    points: [
      'No Rest (skip sleep on a long rest): 2 Fatigue. Poor Rest: 1 Fatigue. Normal Rest: no effect.',
      'Restful Sleep: clears all Fatigue with a hearty meal. Enhanced Sleep: +1 to skill checks until the end of the day, and clears all Fatigue with a hearty meal.',
    ],
  },
  {
    title: 'Short Rest',
    page: 142,
    points: [
      'Half an hour of light work, a meal break, or sitting down to recover. You can take two short rests in a day.',
      'Take one rest action. Eat a ration to take more: Rations +1, Filling +2, Extravagant +3.',
      'Skill Points can be spent during any rest. Armor restores to full.',
    ],
  },
  {
    title: 'Long Rest',
    page: 142,
    points: [
      'Ten hours. Take three rest actions. Taking a long rest ends the day.',
      'Fully restores your Resolve, Stamina, MP, and all uses of “per rest” and “per day” abilities.',
      'A long rest in a Hostile Site raises the difficulty of challenges in the area by +1 success needed.',
    ],
  },
]

export interface RestAction {
  name: string
  effect: string
}

export const REST_ACTIONS: RestAction[] = [
  {
    name: 'Recover Abilities',
    effect: 'Restore all uses of your “per rest” abilities and effects.',
  },
  {
    name: 'Recover Resolve',
    effect: 'Roll a Medicine check and heal Resolve equal to the total roll to anyone in the rest.',
  },
  {
    name: 'Recover Strength',
    effect:
      'Refill your Stamina pool to max. If you have MP also roll an Arcana check and restore MP equal to twice the total roll.',
  },
  {
    name: 'Tinker With',
    effect:
      'Change the effect, target, or other part of an item, ability, or effect you have that says it can be changed during a rest.',
  },
  {
    name: 'Prepare for Battle',
    effect:
      'Add a D4 to your Stamina pool in your next combat today. Roll a combat skill check and increase the dice size once per success.',
  },
  {
    name: 'Motivate Others',
    effect:
      'Roll a social skill check. For each success someone else in the rest adds +1D6 to all rolls they make during this rest.',
  },
  {
    name: 'Fill a Book',
    effect:
      'Roll a knowledge skill check and increase the silver value of a book or datapad by twice the total roll. It gives +1 to a knowledge check of your choice per 100 silver value.',
  },
  {
    name: 'Study an Item',
    effect:
      'If you have a Magic or Tech Item, make a skill check to figure it out, and add your successes to the total needed.',
  },
  {
    name: 'Pick Locks',
    effect:
      'Apply your Finesse rank to the total successes on all locks or lockpicking checks in the room or area you are resting in.',
  },
  {
    name: 'Uplift Others',
    effect:
      'Roll a Perform check. For each success someone else in the rest repeats the effects of one rest action they have already taken.',
  },
  {
    name: 'Care for Mount',
    effect:
      'Restore your mount’s Loyalty to full (costs 1 ration), or repair a vehicle (30 silver per point of durability).',
  },
  {
    name: 'Steel Yourself',
    effect:
      'Roll a Volition check. Gain 2 rerolls per success, usable on any roll until your next short or long rest.',
  },
]

export const TRAVEL_ACTIONS: RestAction[] = [
  {
    name: 'Push On',
    effect:
      'Skip taking a break and push forward. Roll an extra time for travel today. Counts as everyone taking only this action.',
  },
  { name: 'Prepare', effect: 'Your next travel action is treated as rolling double.' },
  {
    name: 'Relax',
    effect: 'Gain the benefit of 3 rest actions of your choice (not Study an Item).',
  },
  {
    name: 'Scout',
    effect: 'Roll a Perception check. All other travel actions today gain +1D6 per success.',
  },
  {
    name: 'Hunt',
    effect:
      'Roll a combat skill check and gain 1 basic ration per success, or 1 filling ration per 2 successes.',
  },
  {
    name: 'Talk',
    effect:
      'Share a story, rumor, or details about yourself. Roll a social skill check and grant everyone +1D6 max Resolve per success until the end of this adventure.',
  },
  {
    name: 'Search',
    effect:
      'Roll a knowledge skill check and gain 4D6 silver per success, or search for a safe place to rest (2 successes, 3 in dangerous areas).',
  },
  {
    name: 'Study an Item',
    effect: 'Make a skill check to figure out a Magic or Tech Item.',
  },
  {
    name: 'Bottle Magic',
    effect:
      'Roll an Arcana check and create a Simple Mana Potion that restores 2D6 MP per success.',
  },
  {
    name: 'Study Maps',
    effect:
      'If you have maps of the area, roll a History check and gain +1 travel rolls per success.',
  },
  {
    name: 'Practice',
    effect:
      'Roll an action skill check of your choice, and gain +1 to that skill until the end of the day.',
  },
  {
    name: 'Perform',
    effect: 'Roll a Perform check and grant anyone in the rest +1 travel action per success.',
  },
]

export const COMBAT_RULES: RuleSection[] = [
  {
    title: 'Initiative, Actions & Rounds',
    page: 148,
    points: [
      'Initiative is a Volition skill check, grouped by successes. Players with the same successes choose their order.',
      'A round is when everyone has taken a turn (about 10 seconds). Players have 2 Actions on their turn.',
    ],
  },
  {
    title: 'Grid Spaces & Size',
    page: 148,
    points: [
      'Each grid space is 5 ft. Small and Medium occupy 1 space. Large occupy 2 to 4 (often 2x2). Giant occupy 5 to 9 (often 3x3). Anything larger is Monstrous.',
      'Small creatures can share a space with 1 Medium or larger creature, or 2 other Small creatures, and can occupy enemies’ spaces.',
      'Large creatures may gain Stun to take up 1 space instead. Giants may gain Stun to take up 2x2.',
    ],
  },
  {
    title: 'Push & Pull',
    page: 149,
    points: [
      'Forced movement does not trigger Swift Attacks. Knocked into a wall or a person, the target takes 2D6 Stress and the movement ends (allies take no damage).',
    ],
  },
  {
    title: 'Attacking',
    page: 150,
    points: [
      'Roll a combat skill check. One or more successes is a hit. Melee reaches 5 ft; Reach adds +5 ft (stacks). Ranged attacks need line of sight.',
      'Rays cover their range in a straight line. Cones widen by 1 space for every space out.',
      'A 12 on the die to hit is a Critical Hit. Critical Threshold lowers the number needed (12 to 11+, etc) and stacks.',
    ],
  },
  {
    title: 'Dodge',
    page: 153,
    points: [
      'When you are hit, you may spend 2 Stamina dice per success on the attack to Dodge it, causing it to miss. You don’t roll the dice you spend.',
      'Dodge after the roll to hit, but before any damage is rolled.',
      'The rules on p. 150 instead say Dodge costs 1 + the total successes in Stamina dice. This app follows pp. 152–153 (2 per success).',
    ],
  },
  {
    title: 'Armor & Brace Armor',
    page: 150,
    points: [
      'When you take damage, subtract your current Armor. Armor restores to full at the end of each combat scene, short rest, and long rest. Start of turn damage ignores Armor.',
      'If Armor is ever negative, attacks against you gain +1D6 damage per negative Armor.',
      'Brace Armor: after damage dice are rolled, spend 1 Armor (until the end of the scene) to set all damage dice to their lowest side. Your remaining Armor still applies.',
    ],
  },
  {
    title: 'Resistance, Immunity & Vulnerable',
    page: 151,
    points: [
      'Resistance: half damage from that type (after Armor). Immunity: no damage. You need it for all damage types of an attack; partial Immunity counts as Resistance.',
      'Vulnerable: double damage from that type (after Armor). One type is enough.',
      'Vulnerable and Resistance cancel out. Vulnerable reduces Immunity to Resistance. None of these stack.',
    ],
  },
]

export const COMBAT_RESOURCES = [
  {
    name: 'Stamina',
    formula: 'Dice from your armor and shield',
    text: 'A pool of dice that fills at the start of the day. Spend dice to add to rolls, Help, and Dodge. Refills with Recover Strength or a long rest.',
  },
  {
    name: 'Deft & Brutal Ire',
    formula: 'Acrobatics rank = max Deft Ire; Brawn rank = max Brutal Ire',
    text: 'Only available in a combat scene. Both start at 0 and reset to 0 at the end. Two separate pools.',
  },
  {
    name: 'Focus Points (FP)',
    formula: 'Volition rank x 3',
    text: 'Only available in a combat scene. Starts empty, and refills to full after every full round in combat you don’t spend FP.',
  },
  {
    name: 'Influence',
    formula: 'Perform rank x 2',
    text: 'Only available in a combat scene. A pool of dice that starts empty and resets at the end. When full, adding a die may instead grow one die by a size (max D12). Each style uses a different Perform skill.',
  },
  {
    name: 'Magic Points (MP)',
    formula: 'Arcana rank x 10',
    text: 'Tracked in and out of combat. Starts full at the start of the day. Restore during rests with Recover Strength (an Arcana check, twice the total roll); a long rest restores all.',
  },
]

/** Base starting silver (p. 130). */
export const STARTING_SILVER = 300

export const STARTING_WEALTH_RULES = [
  'You start with 300 silver. Gain +1D6 silver for each unspent Skill Point you have.',
  'Gain 1D6 x 5 silver for every Background you have, and every rank you have in History, Streetwise, and Wilderness.',
  'Gain 2D6 x 5 silver for every skill at rank 3 or higher, every rank in Perform, every Perform skill at rank 1 or higher, and every rank in Ride.',
  'Gain 100 silver for each: rank 3 in any knowledge skill; every language known past the first 2; rank 1 in 8 or more skills; no skill at rank 4 or higher.',
  'Gain 150 silver when you share your story with the group.',
  'You start with Simple clothes. Wearing clothes or no armor gives 3D10 Stamina and 0 Armor.',
]

export const CURRENCY = { copperPerSilver: 12, silverPerGold: 100 }
