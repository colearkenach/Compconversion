import type { Ancestry } from './types'

// Inversion RPG Beta 4.2, Chapter 1: Ancestries (pp. 20-69).

export const ANCESTRY_RULES = {
  extraAncestryCost: 5,
  text: [
    'Choose one Ancestry at character creation. Your ancestry determines Resolve, Speed, languages, grants unique traits, and an ability.',
    'During character creation you can buy more Ancestries for 5 Skill Points each. You gain all languages, core attributes, traits, and abilities of each ancestry. Where traits or core attributes contradict or overlap, use the one of your choice.',
    'Small creatures take up 1 space, can occupy the same space as 1 Medium or larger creature, and can occupy the same space as 2 other Small creatures.',
    'Large creatures take up between 2-4 spaces (2 by 2 if unspecified). Large creatures may gain Stun to take up 1 space. They keep Stun until they no longer take up 1 space.',
  ],
}

const anyone = 'This ability can be used on anyone’s turn.'

export const ANCESTRIES: Ancestry[] = [
  {
    id: 'dwarf',
    name: 'Dwarf',
    tagline: 'Body of stone and heart of a forge. Keepers of record and brokers of knowledge.',
    summary:
      'Dwarves are strong willed people of elemental stone. They are diligent, hard working, and proud. Their long and well recorded bloodlines are a point of pride, and their reverence of history permeates every aspect of their culture.',
    size: 'Medium',
    speed: 4,
    resolve: { flat: 25, dice: '2D6' },
    healthDice: '2D4',
    languages: ['Dwarven', 'Common'],
    languageChoices: 0,
    startingSilver: 100,
    traits: [
      '+100 starting silver.',
      'Dark Vision: able to see in the dark without any light up to 30 feet away in black and white. Treat as Dim Light.',
      'Immune to the Slow status effect. You cannot gain or stack this status effect.',
      'Your Speed can’t be reduced below 20 feet (4 spaces). You can still gain the Immobile status effect.',
      'When you are pushed, pulled, or moved you move 5 less feet (1 less space). This can reduce the movement to zero.',
    ],
    ability: {
      name: 'Stone Form',
      usage: 'Free Action • Once per Rest',
      effect: `- ${anyone}\n- Turn your body into impenetrable stone. Lasts until the end of your next turn in combat, or up to 5 minutes out of combat. You can turn this off early.\n- While in stone form you’re immune to all damage, can’t move or be moved except by gravity, and provide Cover to all adjacent allies.`,
    },
    names:
      'Short first names. Last name is a metal, ore, gem, stone, or resource plus an object; the metal names the noble house. Examples: Stas Goldrock, Bin Bronzebottle, Golfron Ambersmoke, Hoff Pearleyes, Mary Marblehelm, Alv Stonehammer.',
  },
  {
    id: 'elf',
    name: 'Elf',
    tagline: 'Agile hunters from the deep forest. Survivors seeking individuality and recognition.',
    summary:
      'Elves are quick and precise people of the forest. They are deadly, adventurous, and driven. Their keen senses make them the best pathfinders and hunters around. All Elves look very similar, and their search for individuality drives them.',
    size: 'Medium',
    speed: 6,
    resolve: { flat: 20, dice: '2D6' },
    healthDice: '1D8',
    languages: ['Elven', 'Common'],
    languageChoices: 0,
    startingSilver: 100,
    traits: [
      '+100 starting silver.',
      'Forest Hunters: +1 to hit against size Large or larger creatures and enemies.',
      'Immune to the Blind status effect. You cannot gain this status effect.',
      'Apex Predator: cannot become blind. Blindfolds, covers, or losing your eyesight heightens your other senses, reducing what you can see to 30 feet of colorless sight around you. Treat as Dim Light.',
      'Courtly Instincts: you can always target Invisible creatures, and take no penalty in interacting with them.',
    ],
    ability: {
      name: 'Fey Walk',
      usage: 'Free Action • Once per Rest',
      effect: `- ${anyone}\n- Immediately take a Move action ignoring all terrain during the movement. This does not trigger Swift Attacks.\n- This can be used while Immobile or restrained, and ignores those movement restrictions.`,
    },
    names:
      'Three names, most important first: a Chosen Name, a Seed Name, and a Family Name. Examples: Tanithil Kelv Bisgolor, Beldroth Vethana Phaendar, Elyen Zylph Syndra, Myril Padove Norha.',
  },
  {
    id: 'human',
    name: 'Human',
    tagline: 'Ephemeral life shining bright with open arms. Allies who value wealth and success.',
    summary:
      'Humans are the versatile and adaptable people of the valley. They live short lives, are fascinated with value, and are willing to settle anywhere and with anyone. Their culture and trends influence everyone because they are everywhere.',
    size: 'Medium',
    speed: 5,
    resolve: { flat: 20, dice: '2D6' },
    healthDice: '1D6',
    languages: ['Common'],
    languageChoices: 1,
    startingSilver: 250,
    skillPoints: 3,
    traits: ['+250 starting silver.', '+3 starting Skill Points.'],
    ability: {
      name: 'Perseverance',
      usage: 'Free Action • Three per Rest',
      effect: `- ${anyone}\n- After you make any skill check you can reroll it with an extra +2 bonus. This bonus stacks with itself.`,
    },
    names:
      'Any and all kinds of names: famous people, old or traditional names, family names, or a title alone. Examples: Aladaclese, Parrow Porid, The Mechanic, Anna Bellrose, Sorkin, The Explorer, Daphne.',
  },
  {
    id: 'colossus',
    name: 'Colossus',
    tagline: 'Young and brash half giants. Marking the passage of time with victory and triumph.',
    summary:
      'Colossus are brash and intense people of the mountains. They are living statues building their culture around reverence of victory. Whether it’s combat in the arena, giving gifts to loved ones, or racing a friend to the markets, a Colossus wants to win.',
    size: 'Large',
    speed: 5,
    resolve: { flat: 30, dice: '1D8' },
    healthDice: '1D6',
    languages: ['Common', 'Gargan'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'Colossus take up a 2 by 2 area.',
      'Broadsides: while taking up 1 space you provide Cover to all adjacent allies.',
      'Stoneskin: you can Brace Armor while at 0 Armor, and you ignore the effects of the first point of Negative Armor.',
    ],
    ability: {
      name: 'Giant’s Resolve',
      usage: '1 Action • Once per Rest',
      effect:
        '- Restore 2D8 + 3 Resolve to yourself or anyone in the scene.\n- Their max Resolve is increased by the same amount until the end of the scene.',
    },
    names:
      'A given name nobody has had before, plus a Title Name for their latest victory or greatest feat. Examples: Sprintmaster Malmur, Grong the Arena King, Star Eater Zelp, Krull the Iron King.',
  },
  {
    id: 'cypher',
    name: 'Cypher',
    tagline: 'Machines from a fallen ancient empire. Finding their place in a brand new world.',
    summary:
      'Cypher are free willed and sentient robots of the ancient empire. They are curious and desire to be treated as people. Cypher are uncommon, and most will only know a handful of other Cypher.',
    size: 'Medium',
    speed: 5,
    resolve: { flat: 22, dice: '2D4' },
    healthDice: '1D6',
    languages: ['Common', 'Codec'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'Enhanced Vision: able to see in total dark, and in extreme light, up to 30 feet away in full color. Treat as Dim Light.',
      'Medicine checks for you may instead use their Mechanics rank, or your own, as a bonus to the roll.',
      'Storage Unit: +1 max Carry Load. You have a hidden compartment that fits anything 1 item space or less.',
      'Machine: Resist Poison.',
    ],
    choices: [
      {
        id: 'body',
        label: 'Machine',
        options: [
          {
            id: 'true_machine',
            name: 'True Machine',
            text: 'Resist Fire. Vulnerable Electric. The Disable ability, and effects that stop tech, can disable you.',
          },
          {
            id: 'living_machine',
            name: 'Living Machine',
            text: 'The Disable ability, and effects that stop tech, can’t disable you.',
          },
        ],
      },
    ],
    ability: {
      name: 'Overdrive',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Take an extra turn after this one. Effects that end at the end of your next turn do not end during this extra turn.\n- After the extra turn gain Immobile and Stun until the end of your next turn.\n- Outside of combat you move twice as fast, and gain +1 to all skill checks for 10 seconds.',
    },
    names:
      'Human names, numbers, a word with a “-[LETTER]” code, or a role. Examples: Two Sixteen, Iron Mike, Providence-F 114, Walley Etoo, Morningstar-A, Absolution-C9.',
  },
  {
    id: 'kobold',
    name: 'Kobold',
    tagline: 'Disparate clans unified into a grand whole. Legacy of a wise king and grand heroes.',
    summary:
      'Kobolds are brave and clever people of the ruins. They have been around as long as the oldest civilizations, and have recently unified as a single clan in a golden age. Clever diplomats and keen strategists, they choose their allies carefully.',
    size: 'Small',
    speed: 4,
    resolve: { flat: 18, dice: '3D4' },
    healthDice: '2D4',
    languages: ['Common', 'Draconic'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'You can name up to 1 person of your choice as a member of your clan, up to 2 at level 5, and up to 3 at level 9. You can change who you chose once per level.',
      'Cold Blooded: Vulnerable Cold.',
      'In combat, if you are in a space with someone else, then when you Critical Hit you and all members of your clan in your space restore 2D4 Resolve.',
    ],
    ability: {
      name: 'Clan Tactics',
      usage: 'Free Action • Once per Rest',
      effect: `- ${anyone}\n- Choose an ally within 1 space of you, or a clan member in the scene. Until the end of your next turn both of you have access to all the equipment each of you has on hand and in your bags, and can use all abilities each of you has.\n- Either player’s resources can be used to pay for any costs.`,
    },
    names:
      '[Name] of Clan [Clan Name], sometimes with a scale color or moniker. Examples: Heress of Clan Three Blades, Old Grimbos of Clan Mage Fist, Red Petron of Clan Firestar.',
  },
  {
    id: 'gnome',
    name: 'Gnome',
    tagline: 'A Fey spirit of freedom given form. A cycle of eternal rebirth and second chances.',
    summary:
      'Gnomes are outgoing and free spirits of Fey: pure freedom given form, with a cycle of rebirth. When one dies, another is born. They are elusive and tenacious, and know that no matter what happens they will one day live again.',
    size: 'Small',
    speed: 4,
    resolve: { flat: 18, dice: '1D10' },
    healthDice: '1D10',
    languages: ['Common', 'Forik'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'You can spend 10 MP as a free action to restore 1 use of a “per rest” Ancestry ability you have.',
      'Gain Haste on your next turn when you drop to 0 MP for the first time in a combat scene.',
      'If you would gain Haste, you may instead take a die from the Stamina pool of someone in your space, or add 1D4 to your own Stamina pool if nobody is in your space.',
    ],
    choices: [
      {
        id: 'gift',
        label: 'At character creation',
        options: [
          { id: 'resolve', name: '+2D4 max Resolve', text: 'Gain +2D4 maximum Resolve.' },
          { id: 'mp', name: '+10 max MP', text: 'Gain +10 maximum MP.' },
        ],
      },
    ],
    ability: {
      name: 'Fey Tricks',
      usage: 'Free Action • Twice per Rest',
      effect: `- ${anyone}\n- One target within 30 ft (6 spaces) rerolls all dice of any roll they just made.`,
    },
    names:
      'Names that echo themselves with slight variations; some have only titles defined by their horns. Examples: Daradara, Fanofonaf, Omomomomo, Davodova, [Royal Spires], Lillillilil.',
  },
  {
    id: 'off_world',
    name: 'Off World',
    tagline: 'From another world, another time, another place. Another stranger in a strange land.',
    summary:
      'Off World are the unique and varied people of other worlds. Not a specific ancestry but an archetype: travelers from another world, or unique creatures. The explorers, the drifters, the stranger from another star.',
    size: 'Varies',
    speed: null,
    resolve: { flat: 20, dice: '' },
    healthDice: '1D4',
    languages: ['Common', 'Traveler'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'During character creation you can buy extra appendages, arms, or flexible body parts. Each costs 4 Skill Points and grants +1 “On Hand” slot.',
    ],
    choices: [
      {
        id: 'form',
        label: 'Size and Speed',
        options: [
          { id: 'small', name: 'Small, 20 ft', text: 'You are size Small with Speed 20 ft.' },
          { id: 'medium', name: 'Medium, 25 ft', text: 'You are size Medium with Speed 25 ft.' },
          {
            id: 'custom',
            name: 'Custom (-5 Resolve)',
            text: '-5 max Resolve. Choose a Speed up to 30 ft, and a size up to Large. If Large specify the area you take up.',
          },
        ],
      },
      {
        id: 'edge',
        label: 'Second trait',
        options: [
          { id: 'resolve', name: '+1D6 max Resolve', text: '+1D6 maximum Resolve.' },
          {
            id: 'initiative',
            name: 'D20 initiative (-6 Resolve)',
            text: '-6 max Resolve and you roll D20 dice instead of D12 dice for Initiative rolls.',
          },
          {
            id: 'action_skill',
            name: '+1 action skill (-5 ft)',
            text: '-1 Speed (5 ft) and gain +1 to rolls for an Action skill of your choice.',
          },
        ],
      },
      {
        id: 'physiology',
        label: 'Third trait',
        options: [
          { id: 'resolve', name: '+1D6 max Resolve', text: '+1D6 maximum Resolve.' },
          {
            id: 'terrain',
            name: 'Terrain resistant',
            text: 'Gain Vulnerable Crushing, Piercing, or Slashing, and take half damage from Deadly Terrain. Choose two damage types to be Vulnerable to and also ignore Difficult Terrain.',
          },
          {
            id: 'alchemy',
            name: 'Potion remixer',
            text: 'Gain Vulnerable Poison and Sonic. You can remix Potion consumables during any rest to give them twice as many uses, but they also deal 2D6 Acid to the drinker.',
          },
        ],
      },
      {
        id: 'custom_trait',
        label: 'Fourth trait',
        options: [
          { id: 'treasure', name: '+1 Treasure Rolls', text: '+1 to Treasure Rolls.' },
          {
            id: 'rations',
            name: 'Double rations',
            text: 'You, and anyone you cook or prepare food or rations for, can spend twice as many rations for twice the effect.',
          },
          {
            id: 'ability_uses',
            name: '+1 ancestry ability use',
            text: 'You have +1 use per rest of all ancestry abilities you have.',
          },
        ],
      },
    ],
    ability: {
      name: 'A Different Approach',
      usage: 'Free Action • Twice per Rest',
      effect: `- ${anyone}\n- Change any skill check roll you’re about to make to any other skill of your choice.`,
    },
    names:
      'As unique as the stars of the Abyss. Examples: Xyla Tristess, Selkin Valkyrie, Aynx, Madrixvolixnoxino, Ember Shiv, Malafavor XIV, Kasterborous, Dave.',
  },
  {
    id: 'remnant',
    name: 'Remnant',
    tagline:
      'Data ghosts blessed with eternal life, but not eternal memory. Enjoying life after the end.',
    summary:
      'Remnants are the survivors and strong willed people of the old world. They are digital records and holograms of someone born in the old world. Sometimes called Data Ghosts, they are the digital rebirth of people who left their bodies behind.',
    size: 'Medium',
    speed: 5,
    resolve: { flat: 22, dice: '2D4' },
    healthDice: '1D8',
    languages: ['Common', 'Human'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'Medicine checks for you may instead use their Technology rank, or your own, as a bonus to the roll.',
      'Ghost: when taking a Grapple action, restraining someone, or breaking out of a restraint, instead of rolling you can take 1D6 Stress per success the check needs to automatically succeed.',
    ],
    choices: [
      {
        id: 'core',
        label: 'Generator core',
        options: [
          {
            id: 'arcane',
            name: 'Ancient Arcane Core',
            text: 'Reduce the Attune cost of Magic Items by 1 Skill Point (minimum 1).',
          },
          {
            id: 'tech',
            name: 'End Times Tech Core',
            text: 'Reduce Tech Level requirements of Tech Items by 1 (minimum 1).',
          },
        ],
      },
    ],
    ability: {
      name: 'Hard Light Generator',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Choose any equipment, consumable, ammo, or other object worth 700 silver or less, and create a hard light version of it. Can’t create Scroll type consumables.\n- It functions identically to the original except it’s made of light, takes up 0 item space, and disappears if out of your line of sight for more than 5 minutes, or at the end of the scene (whichever comes first).',
    },
    names:
      'The name from before they became a Remnant, or First Name-[Iteration]. Examples: Athacan Morr, Vargus-5, Catherine Enrene, Molly-2, Iris-613.',
  },
  {
    id: 'abyss_born',
    name: 'Abyss Born',
    tagline: 'Dreamers born in the dark looking for a place to call home.',
    summary:
      'Abyss Born are creative and curious people of the Abyss. They live off stray thoughts and dreams that float across the Abyss. They are the only ancestry comfortable in the Abyss, and feel uneasy and out of place on land.',
    size: 'Large',
    speed: 5,
    resolve: { flat: 20, dice: '1D6' },
    healthDice: '1D6',
    languages: ['Common', 'Abyssal'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'Abyss Born take up a 2 by 2 area.',
      'Abyss Field: while taking up 1 space you may deal 1D6 Stress to anyone in the scene when you fail a skill check.',
      'You may float off the ground. Floating costs 1 Action and lasts until you turn it off. While floating you are immune to Difficult and Deadly terrain, and rolling 1, 2, or 3 on any dice is treated as rolling a 1.',
      'You have no need for, and gain no benefit from, rations or eating food. Dreams, ideas, and stray thoughts nourish you.',
      'Once per rest when a non-Abyss Born near you eats rations or other food, you taste their emotions and gain the same effect they get.',
    ],
    ability: {
      name: 'Abyssal Winds',
      usage: 'Free Action • Once per Rest',
      effect: `- ${anyone}\n- Choose one: on your next roll replace all D12 dice you would roll with D20 dice; or move up to 5 status effects or start of turn effects from one target in the scene to any other target in the scene.`,
    },
    names:
      'A True Name (a concept or memory that can only be experienced) and a Common Name given by friends. Examples: Lilly Rose, Gortolash the Beast, Jenny, Jeremiah.',
  },
  {
    id: 'commune',
    name: 'Commune',
    tagline: 'We are a conversation. We choose to come together and become one.',
    summary:
      'Commune are friendly and thoughtful creatures of the swarm. They are collections of tiny entities coming together to become one unique individual. Not a hive mind, but a conversation.',
    size: 'Medium',
    speed: 5,
    resolve: { flat: 25, dice: '2D8' },
    healthDice: '2D8',
    languages: ['Common'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'You cannot gain Resistance or Immunity to Crushing or Fire damage.',
      'You are Vulnerable Crushing and Fire.',
      'Twice per day you can reshape your body to grant yourself +1 success to the next Action skill check you make.',
    ],
    ability: {
      name: 'Swarm Form',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Become a swarm of tiny creatures until the end of your next turn. You cover 45 ft of space (9 spaces, 3x3 if unspecified) without occupying it, and can cover and enter occupied spaces. The area is Difficult terrain for enemies only.\n- You can’t be targeted by attacks or abilities. Any that damage an area you cover can’t be Dodged.\n- When an enemy in your area takes damage (after Armor), clone that damage to all other enemies in your area as Stress damage. When an ally in your area gains Resolve, clone that healing to all other allies in your area.\n- Outside of combat you can keep swarm form for up to 5 minutes, fit below doors and bug sized gaps, hear conversations 50 ft away, and automatically succeed all Stealth checks.\n- When swarm form ends you reform in a space of your choice that you cover.',
    },
    names: 'Chosen by the Commune themselves, and changed until the right words are found.',
  },
  {
    id: 'vendris',
    name: 'Vendris',
    tagline: 'Arcane immortals enjoying decadence and eternity. The last spark of old magic.',
    summary:
      'Vendris are proud and immortal creatures of Fey. They have a natural connection to magic and deep respect for death. First born of the ancient Fey, first to discover magic, and rumored to have living people who survived the collapse of the old world.',
    size: 'Medium',
    speed: 6,
    resolve: { flat: 35, dice: '' },
    healthDice: '1D6',
    languages: ['Common', 'Vendren'],
    languageChoices: 0,
    startingSilver: 0,
    traits: [
      'Poisons, toxins, and diseases that take longer than one day to kill are non-lethal to you. All other aspects, such as damage, are unaffected.',
      'When you drop to 0 Resolve, you gain a deep scar. Deep scars are permanent, grant -4 max Resolve, and +2D6 max MP. You may start with up to 3 scars.',
      'Gain Fey Gift at 1 deep scar, Fey Favor at 3, and Fey Blessing at 5.',
      'Fey Gift: when combat starts you may spend 5 MP to add a D6 Fey Gift to anyone’s Stamina pool. When rolled it also restores MP equal to what it rolls. Spend +5 MP up to 3 times to increase its size by 1 each time.',
      'Fey Favor: when an ally uses a per rest ability, you may spend 20 MP to restore a use of another per rest ability on yourself or an ally in the scene.',
      'Fey Blessing: when anyone rolls a 12, restore 10 MP to anyone in the scene.',
    ],
    choices: [
      {
        id: 'scars',
        label: 'Deep scars at creation',
        options: [
          { id: '0', name: 'No scars', text: 'Start with no deep scars.' },
          { id: '1', name: '1 scar', text: '-4 max Resolve, +2D6 max MP. Fey Gift.' },
          { id: '2', name: '2 scars', text: '-8 max Resolve, +4D6 max MP. Fey Gift.' },
          {
            id: '3',
            name: '3 scars',
            text: '-12 max Resolve, +6D6 max MP. Fey Gift and Fey Favor.',
          },
        ],
      },
    ],
    ability: {
      name: 'Fey Spirit',
      usage: 'Free Action • Once per Rest',
      effect: `- ${anyone}\n- Reduce the MP cost of the next ability you use by 15 MP (min 0), or add +2D6 to the next roll you make this scene.`,
    },
    names:
      'Single one-syllable words that gain two syllables or words every Vendris harvest they survive. Examples: May, Vash, Nai → Milue, Velshen, Nilbra → Maly Lu, Velshena, Nihilbran.',
  },
]

export const ANCESTRY_BY_ID: Record<string, Ancestry> = Object.fromEntries(
  ANCESTRIES.map(a => [a.id, a])
)
