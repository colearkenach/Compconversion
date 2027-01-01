import type { Background, Language, Rumor } from './types'

// Inversion RPG Beta 4.2, Chapter 1: Rumors (pp. 16-17), Backgrounds (pp. 18-19),
// Languages (pp. 70-71).

export const RUMOR_RULES = [
  'Rumors are small stories and local gossip about your character. When your name comes up in a tavern, these are the things people have heard and the stories they know will get a laugh.',
  'At character creation you gain three Rumors. Once you have three, choose one at random to be true; the other two are false.',
  'For a random Rumor, roll 1D12 twice: the first die picks the table (1-4, 5-8, 9-12), the second the row. Or write your own: small achievements, details about you, or stories from your past.',
]

const rumorTables: string[][] = [
  [
    "Can't read.",
    'Starts fights over certain names, words, or events being brought up.',
    'Traveled to another world.',
    "Was responsible for someone that didn't come home.",
    'Was on the losing side of something that mattered.',
    "Has someone looking for them and won't say why.",
    "Paid the price for a crime they didn't commit.",
    'Traded something important for a favor from a Fey.',
    'Has a family member that is hunting or looking for them.',
    'Was caught somewhere they had no business being.',
    'Not welcome in low society.',
    'Returned from an adventure alone without the people they went with.',
  ],
  [
    'Was loyal to someone the world or their community decided was a villain.',
    'Cannot return to their childhood home.',
    'Found and lost a great or irreplaceable treasure.',
    'Owes a debt they can never truly repay.',
    'Loves the wrong person.',
    "Secretly a mother/father or has family they don't want to talk about.",
    'Is on an ill-fated quest for revenge.',
    "Has something that doesn't belong to them.",
    "Hides their real talents or doesn't want to talk about what they're good at.",
    'Has a more famous or successful kin.',
    'Is running from someone they were meant or supposed to be with.',
    'A family member, close friend, or trusted mentor died in a mysterious or strange way.',
  ],
  [
    'Wanted for murder.',
    'Dug two graves before setting out on their adventures.',
    "Made a promise to someone or something most people wouldn't trust.",
    'Pets and animals behave strangely around them.',
    'Has a complicated history with a church or belief system.',
    'Betrayed their best friend.',
    'Left a place in ruins without looking back.',
    'Searching for someone or something lost long ago.',
    "Had their fortune told and they've been trying to forget it.",
    'Scarred by tech or magic.',
    "Has a legacy or duty they don't want to inherit.",
    'Turned in a friend or family member for the reward.',
  ],
]

/** `table` is 1-3 (first D12: 1-4, 5-8, 9-12); `roll` is the second D12. */
export const RUMORS: Rumor[] = rumorTables.flatMap((table, t) =>
  table.map((text, i) => ({ table: t + 1, roll: i + 1, text }))
)

export const BACKGROUND_RULES = {
  extraBackgroundCost: 3,
  text: [
    'Backgrounds are the broad strokes of your backstory: what your character did before they set off on an adventure. They grant a bonus, starting equipment, or passive effect.',
    'At character creation you gain one Background. During character creation you can buy more Backgrounds for 3 Skill Points each. Each Background can only be taken once unless it says otherwise.',
    'For a random Background, roll 1D12 twice on the table.',
  ],
}

const bg = (id: string, name: string, roll: string, text: string, repeatable = false) =>
  ({ id, name, roll, text, ...(repeatable ? { repeatable } : {}) }) as Background

export const BACKGROUNDS: Background[] = [
  bg(
    'archaeologist',
    'Archaeologist',
    '1-6 / 1',
    '+1 to Treasure Rolls. Start with a Shovel (adventuring gear), Crowbar (adventuring gear), and 3 Memory Gems (consumable).'
  ),
  bg(
    'bodyguard',
    'Bodyguard',
    '1-6 / 2',
    'Your first Brace Armor in a scene does not reduce your Armor.'
  ),
  bg(
    'chemist',
    'Chemist',
    '1-6 / 3',
    'Start with Potion consumables of your choice of total value 750s or less.'
  ),
  bg(
    'doctor',
    'Doctor',
    '1-6 / 4',
    'Start with 2 Doctor’s Tonic unique potions that heal 3D6 Resolve and grant Haste until the end of their next turn. Doctor’s Tonics refill each long rest.'
  ),
  bg(
    'diplomat',
    'Diplomat',
    '1-6 / 5',
    'Swap your Ancestry’s Core Attributes and/or Ability for those of another Ancestry of your choice.'
  ),
  bg(
    'explorer',
    'Explorer',
    '1-6 / 6',
    '+3 max Carry Load. When you start a combat scene at 10+ Carry Load increase the size of one Stamina die by +1 (D4 > D6 > D8 > D10 > D12).'
  ),
  bg(
    'farmer',
    'Farmer',
    '1-6 / 7',
    '+2 to Wilderness checks. Gain Haste during rain, intense weather, or while on farmland or in your own home.'
  ),
  bg(
    'gladiator',
    'Gladiator',
    '1-6 / 8',
    'Your Critical Hits restore 1D12 Resolve to one ally in the scene.'
  ),
  bg(
    'gunslinger',
    'Gunslinger',
    '1-6 / 9',
    'Start with 1 Pistol type Gun. This can be taken twice to instead start with 2 Pistols, 1 Rifle, or 1 Shotgun type Gun. Does not include ammo.',
    true
  ),
  bg(
    'hunter',
    'Hunter',
    '1-6 / 10',
    'Gain +1 scene of ranged weapon ammo, and +1 reload of gun ammo, whenever you buy a bundle of ammo (4 instead of 3 with no other modifiers).'
  ),
  bg(
    'knight',
    'Knight',
    '1-6 / 11',
    '+2 to Ride checks. This can be taken twice to also start with an Elk, Horse, Moa, Motorcycle, or Ram mount.',
    true
  ),
  bg('mage_initiate', 'Mage Initiate', '1-6 / 12', '+20 maximum MP.'),
  bg(
    'marksman',
    'Marksman',
    '7-12 / 1',
    'You do not roll to hit on your first turn in a combat scene. Treat all attacks you make during your first turn in a combat scene as 2 success hits.'
  ),
  bg('mysterious_past', 'Mysterious Past', '7-12 / 2', '+2D4+4 maximum Resolve.'),
  bg(
    'pathfinder',
    'Pathfinder',
    '7-12 / 3',
    '+5 feet (1 space) of Speed. Once per rest instead of rolling initiative set your initiative to 3 successes.'
  ),
  bg(
    'perfectionist',
    'Perfectionist',
    '7-12 / 4',
    'Gain +3 Skill Points. -1 to all skill checks for skills below rank 2.'
  ),
  bg(
    'religious',
    'Religious',
    '7-12 / 5',
    'Once per day you may replace any D12 you roll with a result of 12.'
  ),
  bg(
    'scavenger',
    'Scavenger',
    '7-12 / 6',
    '+1 to Treasure Rolls. Ignore Fatigue when making skill checks related to, or for, rewards or treasure rolls.'
  ),
  bg(
    'scientist',
    'Scientist',
    '7-12 / 7',
    'You or an ally may ignore Tech Level requirements for 1 Tech Item you can understand or equip. You can change the item with a Tinker With rest action.'
  ),
  bg(
    'shopkeeper',
    'Shopkeeper',
    '7-12 / 8',
    '+300 starting silver. +1 to Negotiate checks. -1 to Perception checks.'
  ),
  bg(
    'teacher',
    'Teacher',
    '7-12 / 9',
    'When you Help someone with a skill check, you can spend two Stamina dice.'
  ),
  bg(
    'thief',
    'Thief',
    '7-12 / 10',
    '+1 to Finesse and Stealth checks. Start with the Bounty Development.'
  ),
  bg('translator', 'Translator', '7-12 / 11', 'Gain 3 additional languages of your choice.'),
  bg(
    'traveling_artist',
    'Traveling Artist',
    '7-12 / 12',
    '+1 to Perform checks. When you roll a Perform check to gain silver you roll an extra +1D8.'
  ),
]

export const BACKGROUND_BY_ID: Record<string, Background> = Object.fromEntries(
  BACKGROUNDS.map(b => [b.id, b])
)

export const LANGUAGE_COST = 2

export const LANGUAGE_RULES = [
  'Your Ancestry provides you with your main two languages. Some Backgrounds and Skills grant you additional languages at no extra cost.',
  'Learning a new language costs 2 Skill Points and 1 month of time, or 2 weeks of pure rest or study.',
  'If you know a language you can speak, read, and write it.',
]

const lang = (name: string, description: string): Language => ({ name, description })

export const LANGUAGES: Language[] = [
  lang(
    'Abyssal',
    'Language used by creatures native to the Abyss (the space between stars). Parts of the language can’t be pronounced properly without at least 2 mouths or a tentacle.'
  ),
  lang(
    'Battalion',
    'Most common among those who revere battle, settled creatures, Orcs, and warrior focused cultures. Extensive vocabulary for strategy, combat, and honor.'
  ),
  lang('Codec', 'Machine language used by robots, computers, AI, and advanced technology.'),
  lang(
    'Common',
    'Commune language. The most common language in use by nearly everyone and everything.'
  ),
  lang('Cryptic', 'Spoken by the dead and undead. Can be spoken with just grunts and shambles.'),
  lang(
    'Draconic',
    'Dragon and Kobold language. It depends heavily on tone, inflection, and locking eyesight. Kobolds speak a simplified variant replacing some aspects with basic hand gestures.'
  ),
  lang(
    'Dwarven',
    'Dwarf language. Sounds nearly the same when spoken, whispered, or yelled. Has clear and distinct sounds that travel and echo well without losing clarity.'
  ),
  lang(
    'Elven',
    'Elf language. A faster enchanted variant is spoken by forest Fey and some pure magic animals.'
  ),
  lang(
    'Eternus',
    'Language of ancient magic entities, ghosts, creatures without physical form, spirits, and other supernatural essences. Impossible to scream without an ethereal body.'
  ),
  lang(
    'Forik',
    'A language spoken by Gnomes and intelligent or clever forest creatures. A variation that is ten times as slow is spoken by talking trees, ancient forest dwellers, and low mountain creatures.'
  ),
  lang(
    'Gargan',
    'Language of giants, golems, Colossus, and creatures who live near or with them. Very hard to not sound excited, angry, confident, or imposing while speaking it.'
  ),
  lang(
    'Human',
    'Ancient dead language of the ancient empire, and the oldest AI systems. Spread and fell with the old world. Spoken by old tech, Remnants, and scholars.'
  ),
  lang(
    'Inexplicit',
    'The varied uncommon languages of the countless cultures and creatures in the Abyss. Not one language, but your study of a wide range of rare languages, infrequent methods of communication, or local norms.'
  ),
  lang(
    'Ozan',
    'Most common among larger creatures, nomadic cultures, trolls, and high intellect isolated creatures. Extensive vocabulary for food, poetry, and hobbies.'
  ),
  lang(
    'Primordial',
    'Language of elementals. Has the smallest vocabulary of any language, but every word has eight different meanings depending on the nearest elements or lack of elements.'
  ),
  lang(
    'Scavik',
    'Most common among small and underground creatures, goblins, and scavenging focused cultures. Extensive vocabulary for diplomacy, barter, and respect.'
  ),
  lang(
    'Silent Tongue',
    'Language of signs and movements used by silent creatures, strong sighted people, hiding focused cultures, deep thinking animals, and people with reasons to be quiet. Completely silent, but you must see the other person. Twice as slow as other languages.'
  ),
  lang(
    'Theistic',
    'Language of demons, gods, and the sinister and saintly creatures who work with them.'
  ),
  lang(
    'Traveler',
    'Language of traders, people, and cultures that regularly move through the Abyss. Used by Off World, explorers, and those who travel across the many stars of the Abyss.'
  ),
  lang(
    'Vendren',
    'Ancient language of the Vendris. Spoken by Vendris, wealthy merchants, and nobles that view being able to speak it as a point of pride and proof of proper expensive education.'
  ),
]
