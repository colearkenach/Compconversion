import type { Background, Language, Rumor } from './types'

// Inversion RPG Beta 3, Chapter 1: Rumors (p. 11), Backgrounds (pp. 12-13),
// Languages (p. 95).

export const RUMOR_RULES = [
  'Rumors are small stories and local gossip about your character. When your name comes up in a tavern, these are what people bring up.',
  'At character creation you gain three Rumors. Once you have three, choose one at random to be true; the other two are false.',
  'Rumors should be small achievements, details about, or stories from your past. The interesting part of a Rumor is the story that comes with it.',
]

const rumorTables: string[][] = [
  [
    'Wanted for heartbreak',
    'Starts bar fights regularly',
    'Traveled to another world',
    'Steals from open market',
    'Kidnapped a poet',
    'Fake arm/leg/appendage',
    'Bribed local sheriff/guard',
    'Survived (…) blindfolded',
    'Hides their real talents',
    'Grave robber',
    'Attend/host secret meetings',
    'Robbed former group and left them stranded',
  ],
  [
    'Wanted for treason',
    'Battlefield cowardice',
    'Smuggles contraband',
    'Large gambling debts',
    'Loves the wrong person',
    'Secretly a mother/father',
    'Card/dice/game cheat',
    'Repeat pickpocket/thief',
    'Embarrassing hobby',
    'More famous/successful kin',
    'Sleeps around vigorously',
    'Parent/family member died in mysterious/strange way',
  ],
  [
    'Wanted for murder',
    'Can’t hold their liquor',
    'Banished from hometown',
    'Afraid of cat/dog/other pet',
    'Kidnapped a cleric',
    'Framed an innocent man',
    'Burned house down',
    'Secret/Embarrassing twin',
    'Blessed/cursed by fey',
    'Suspicious of tech or magic',
    'Hoarder/has a secret stash',
    'Turned in a friend/family for the reward',
  ],
]

export const RUMORS: Rumor[] = rumorTables.flatMap((table, t) =>
  table.map((text, i) => ({ table: t + 1, roll: i + 1, text }))
)

export const BACKGROUND_RULES = {
  extraBackgroundCost: 3,
  text: [
    'Backgrounds are the broad strokes of your backstory: what your character did before they set off on an adventure. They grant a bonus, starting equipment, or passive effect.',
    'At character creation you gain one Background. You can buy more Backgrounds for 3 Skill Points each. Backgrounds can only be taken during character creation. Each Background can only be taken once unless it specifies otherwise.',
    'For a random Background, roll 1D12 on each of the two tables and choose between them.',
  ],
}

export const BACKGROUNDS: Background[] = [
  {
    id: 'archaeologist',
    name: 'Archaeologist',
    roll: 'A1',
    text: '+1 to History and Technology checks. Start with a Shovel, Crowbar, 5 Memory Gem (consumable), and a copy of Ruins & Rubble: A Reference (kit).',
  },
  {
    id: 'bodyguard',
    name: 'Bodyguard',
    roll: 'A2',
    text: '+1 base Armor (functions like regular Armor).',
  },
  {
    id: 'chemist',
    name: 'Chemist',
    roll: 'A3',
    text: 'Start with Potion consumables of your choice with total value of 1,200s or less.',
  },
  {
    id: 'doctor',
    name: 'Doctor',
    roll: 'A4',
    text: 'Start with 2 Doctor’s Tonic: a unique potion that heals 3D6 Stamina and grants Vigor until the end of their next turn. Doctor’s Tonics refill each long rest.',
  },
  {
    id: 'diplomat',
    name: 'Diplomat',
    roll: 'A5',
    text: 'Swap your Ancestry’s Core Attributes and/or Ability for those of another Ancestry.',
  },
  {
    id: 'explorer',
    name: 'Explorer',
    roll: 'A6',
    text: '+3 max carry load. Gain 2 rerolls to any roll this scene when starting a scene at 10+ carry load. Start with Grappling Hook, Flint & Steel, and Portable Ram.',
  },
  {
    id: 'farmer',
    name: 'Farmer',
    roll: 'A7',
    text: '+2 to Wilderness checks. Gain Vigor during rain, intense weather, or on farmland.',
  },
  {
    id: 'gladiator',
    name: 'Gladiator',
    roll: 'A8',
    text: 'You do not roll to hit on your first turn in a combat scene. Treat all attacks you make during your first turn in a combat scene as 2 success hits.',
  },
  {
    id: 'gunslinger',
    name: 'Gunslinger',
    roll: 'A9',
    text: 'Start with 1 Pistol type Gun. This can be taken twice to instead start with 2 Pistols, 1 Rifle, or 1 Shotgun type Gun.',
    repeatable: true,
  },
  {
    id: 'hunter',
    name: 'Hunter',
    roll: 'A10',
    text: 'Subtract 150 silver from the cost of any Ammunition that costs 200 silver or more.',
  },
  {
    id: 'knight',
    name: 'Knight',
    roll: 'A11',
    text: '+2 to Ride checks. Start with a Horse or Ram mount. This can be taken twice to instead start with 2 of the above mounts, or an Elk or Motorcycle mount.',
    repeatable: true,
  },
  { id: 'mage_initiate', name: 'Mage Initiate', roll: 'A12', text: '+20 maximum MP.' },
  {
    id: 'marksman',
    name: 'Marksman',
    roll: 'B1',
    text: 'Your Critical Hits restore 1D12 Stamina to one ally in the scene.',
  },
  { id: 'mysterious_past', name: 'Mysterious Past', roll: 'B2', text: '+2D4+4 maximum Stamina.' },
  {
    id: 'pathfinder',
    name: 'Pathfinder',
    roll: 'B3',
    text: '+1 Speed. Once per rest when rolling initiative set your Initiative to 3 successes.',
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    roll: 'B4',
    text: 'Gain +3 Skill Points. -1 to all skill checks for skills below rank 2.',
  },
  {
    id: 'religious',
    name: 'Religious',
    roll: 'B5',
    text: 'Twice per adventure you may replace any D12 dice you roll with a result of 12.',
  },
  {
    id: 'scavenger',
    name: 'Scavenger',
    roll: 'B6',
    text: 'All food and sleep grants you +1 rerolls in addition to its normal effects.',
  },
  {
    id: 'scientist',
    name: 'Scientist',
    roll: 'B7',
    text: 'You or an ally may ignore Tech Level requirements for 1 Tech Item.',
  },
  {
    id: 'shopkeeper',
    name: 'Shopkeeper',
    roll: 'B8',
    text: '+1,000 starting silver. +1 to Negotiate checks. -1 to Perception and Stealth checks.',
  },
  {
    id: 'teacher',
    name: 'Teacher',
    roll: 'B9',
    text: 'Choose a skill when taking this Background. When an ally rolls that skill, they may use your bonus instead. This can be taken twice.',
    repeatable: true,
  },
  {
    id: 'thief',
    name: 'Thief',
    roll: 'B10',
    text: '+1 to Finesse and Stealth checks. Start with the Bounty Development (page 269).',
  },
  {
    id: 'translator',
    name: 'Translator',
    roll: 'B11',
    text: 'Gain 3 additional languages of your choice.',
  },
  {
    id: 'traveling_artist',
    name: 'Traveling Artist',
    roll: 'B12',
    text: '+1 to Perform checks. When rolling Perform checks to gain silver roll an extra +1D8.',
  },
]

export const BACKGROUND_BY_ID: Record<string, Background> = Object.fromEntries(
  BACKGROUNDS.map(b => [b.id, b])
)

export const LANGUAGE_COST = 2

export const LANGUAGES: Language[] = [
  {
    name: 'Abyssal',
    description:
      'Language used by creatures native to the Abyss (the space between worlds). Parts of the language can’t be pronounced properly without at least 2 mouths or tentacles.',
  },
  {
    name: 'Battalion',
    description:
      'Most common among those who revere battle, settled creatures, Orcs, and warrior focused cultures. Extensive vocabulary for strategy, combat, and honor.',
  },
  {
    name: 'Codec',
    description: 'Machine language used by robots, computers, AI, and advanced technology.',
  },
  {
    name: 'Common',
    description: 'The most common language in use by nearly everyone and everything.',
  },
  {
    name: 'Cryptic',
    description: 'Spoken by the dead and undead. Can be spoken with just grunts and shambling.',
  },
  {
    name: 'Draconic',
    description:
      'Dragon language. It depends heavily on tone, inflection, and locking eyesight. Kobolds speak a simplified variant replacing some aspects with basic hand gestures.',
  },
  {
    name: 'Dwarven',
    description:
      'Dwarf language. Sounds nearly the same when spoken, whispered, or yelled. Has clear and distinct sounds that travel and echo well without losing clarity.',
  },
  {
    name: 'Elven',
    description:
      'Elf language. A faster enchanted variant is spoken by Fey entities and people of pure magic.',
  },
  {
    name: 'Ether',
    description:
      'Language of ethereal creatures, ghosts, undead without a physical form, spirits, and other supernatural essences. Impossible to scream without the voice of a ghost.',
  },
  {
    name: 'Forik',
    description:
      'Spoken by Gnomes and intelligent or clever forest creatures. A variation ten times as slow is spoken by talking trees, ancient forest dwellers, and mountain creatures.',
  },
  {
    name: 'Gargan',
    description:
      'Language of giants, rock golems, Colossus, and creatures who live near or with them. Very hard to not sound angry, confident, or imposing while speaking it.',
  },
  {
    name: 'Human',
    description:
      'Ancient dead language of the fallen ancient empire and the oldest AI systems. Sometimes called old common. Spoken by ancient tech and scholars.',
  },
  {
    name: 'Inexplicit',
    description:
      'The varied uncommon languages of the countless cultures and creatures in the Abyss. Represents your study of a wide range of rare, infrequent, or local languages found across the many stars.',
  },
  {
    name: 'Ozan',
    description:
      'Most common among larger creatures, nomadic cultures, Trolls, and high intellect isolated creatures. Extensive vocabulary for food, poetry, and hobbies.',
  },
  {
    name: 'Primordial',
    description:
      'Language of Elementals. Has the smallest vocabulary of any language, but every word has eight different meanings depending on the nearest elements or lack of elements.',
  },
  {
    name: 'Scavik',
    description:
      'Most common among small and underground creatures, goblins, and scavenging focused cultures. Extensive vocabulary for diplomacy, barter, and respect.',
  },
  {
    name: 'Theistic',
    description:
      'Language of demons, gods, and the sinister and saintly creatures who work with them.',
  },
  {
    name: 'Vendren',
    description:
      'Ancient language of the Vendris. Spoken by Vendris, wealthy merchants, and nobles that view being able to speak it as a point of pride.',
  },
]
