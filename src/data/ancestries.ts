import type { Ancestry } from './types'

// Inversion RPG Beta 3, Chapter 1: Ancestries (pp. 14-63).

export const ANCESTRY_RULES = {
  extraAncestryCost: 5,
  text: [
    'Choose one Ancestry at character creation. Your ancestry determines Stamina, Speed, languages, grants unique traits, and an ability.',
    'Unique Ancestry: during character creation you may take additional ancestries. It costs 5 Skill Points for every ancestry after the first. You gain all languages, core attributes, traits, and abilities of each ancestry. Where traits or core attributes contradict or overlap, use the one of your choice.',
    'Small creatures take up 1 space, can share a space with 1 Medium or larger creature, or with 2 other Small creatures. If a Small creature is in the same space as someone else, attacks made by anyone in that space gain +1D4 damage.',
    'Large creatures take up 2-4 spaces (2 by 2 if unspecified). They may gain Stun to take up 1 space, keeping Stun until they no longer take up 1 space. While taking up more than one space, when they miss with an attack they may deal 1D6 Stress damage to the target.',
  ],
}

export const ANCESTRIES: Ancestry[] = [
  {
    id: 'dwarf',
    name: 'Dwarf',
    tagline: 'Body of stone and heart of a forge. Keepers of record and brokers of knowledge.',
    summary:
      'Dwarves are strong willed people of elemental stone. They are diligent, hard working, and proud. Their long and well recorded bloodlines are a point of pride.',
    size: 'Medium',
    speed: 4,
    stamina: { flat: 25, dice: '2D6' },
    healthDice: '2D4',
    languages: ['Dwarven', 'Common'],
    languageChoices: 1,
    startingSilver: 100,
    traits: [
      '+100 starting silver.',
      'Dark Vision: able to see in the dark without any light up to 60 feet away in black and white.',
      'Your Speed can’t be reduced below 4. You can still gain the Slow and Immobile status (Immobile still keeps you in place).',
      'When you are pushed, pulled, or moved you move 1 less space. This can reduce the push, pull, or movement to 0 spaces.',
    ],
    ability: {
      name: 'Stone Form',
      usage: 'Free Action • Once per Rest',
      effect:
        '- This ability can be used on anyone’s turn.\n- Turn your body into impenetrable stone. Lasts until the end of your next turn in combat, or up to 30 minutes out of combat. You can turn this off early.\n- While in stone form you’re immune to all damage, can’t move or be moved except by gravity, and provide Cover to all adjacent allies.',
    },
    names:
      'Shorter first names. Last name is a metal, ore, or resource plus an object or noun; the metal names the noble house. Examples: Stas Goldrock, Bin Bronzebottle, Golfron Ambersmoke, Ernt Onyxcrystal.',
  },
  {
    id: 'elf',
    name: 'Elf',
    tagline: 'Agile hunters from the deep forest. Survivors seeking individuality and recognition.',
    summary:
      'Elves are quick and precise people of the forest. They are deadly, adventurous, and driven. Their keen senses make them the best pathfinders and hunters around.',
    size: 'Medium',
    speed: 6,
    stamina: { flat: 20, dice: '2D6' },
    healthDice: '1D8',
    languages: ['Elven', 'Common'],
    languageChoices: 1,
    startingSilver: 100,
    traits: [
      '+100 starting silver.',
      '+1 to hit against size Large or larger creatures.',
      'Immune to the Blind status or becoming blind short of losing eyes. Blindfolds and other eye covers will still reduce what you can see.',
    ],
    ability: {
      name: 'Fey Walk',
      usage: 'Free Action • Once per Rest',
      effect:
        '- This ability can be used on anyone’s turn.\n- Immediately take a Move action ignoring all terrain during the movement. This movement does not trigger Swift Attacks.',
    },
    names:
      'Three names, most important first: a Chosen Name, a Seed Name, and a Family Name. Examples: Tanithil Kelv Bisgolor, Beldroth Vethana Phaendar, Elyen Zylph Syndra.',
  },
  {
    id: 'human',
    name: 'Human',
    tagline: 'Ephemeral life shining bright with open arms. Allies who value wealth and success.',
    summary:
      'Humans are the versatile and adaptable people of the valley. They live short lives, are fascinated with value, and are willing to settle anywhere and with anyone.',
    size: 'Medium',
    speed: 5,
    stamina: { flat: 20, dice: '2D6' },
    healthDice: '1D6',
    languages: ['Common'],
    languageChoices: 2,
    startingSilver: 250,
    skillPoints: 3,
    traits: ['+250 starting silver.', '+3 starting Skill Points.'],
    ability: {
      name: 'Perseverance',
      usage: 'Free Action • Three per Rest',
      effect:
        '- This ability can be used on anyone’s turn.\n- After you make any skill check you can reroll it with an extra +2 bonus (bonus stacks with itself).',
    },
    names:
      'Any and all kinds of names; often named after famous or well-known people. Examples: Aladaclese, Samuel, Parrow Porid, Dekanos, Mary, Writ Gornson, Anna Bellrose.',
  },
  {
    id: 'colossus',
    name: 'Colossus',
    tagline: 'Young and brash half giants marking the passage of time with victory and triumph.',
    summary:
      'Colossus are brash and intense people of the mountains. They are living statues who are highly competitive, and build their culture around reverence of victory.',
    size: 'Large',
    speed: 5,
    stamina: { flat: 30, dice: '1D8' },
    healthDice: '1D6',
    languages: ['Common', 'Gargan'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'Colossus take up a 2 by 1 area.',
      'At character creation choose to be a Goliath, Broadsides, or Stonekin.',
    ],
    choices: [
      {
        id: 'build',
        label: 'Colossus build',
        options: [
          { id: 'goliath', name: 'Goliath', text: 'No changes.' },
          {
            id: 'broadsides',
            name: 'Broadsides',
            text: 'You gain a permanent -1 to Dodge, and provide Cover to all adjacent allies.',
          },
          {
            id: 'stonekin',
            name: 'Stonekin',
            text: 'Gain a permanent +1 to Armor and -1 to Speed. Your Armor can’t be reduced below 1, and you can’t Brace Armor when at 1 Armor.',
          },
        ],
      },
    ],
    ability: {
      name: 'Giant’s Blood',
      usage: '1 Action • Once per Rest',
      effect:
        '- Restore 2D8 + 3 Stamina to anyone in the scene. Your maximum Stamina is increased by the same amount until the end of the scene.',
    },
    names:
      'A given name no one else has, plus a self-crafted Title Name that hardens over time. Examples: Sprintmaster Malmur, Grong the Arena King, Star Eater Zelp.',
  },
  {
    id: 'cypher',
    name: 'Cypher',
    tagline: 'Machines from a fallen ancient empire finding their place in a brand new world.',
    summary:
      'Cypher are free willed and sentient robots of the ancient empire. They are curious and desire to understand themselves. Cypher are rare.',
    size: 'Medium',
    speed: 5,
    stamina: { flat: 22, dice: '2D4' },
    healthDice: '1D6',
    languages: ['Common', 'Codec'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'Enhanced Vision: able to see in the dark without any light, and in extreme light, until 60 feet away in full color.',
      'Medicine skill checks for you may use your Mechanics rank, or their rank, as a bonus to the roll instead of their normal bonus.',
      'Storage Unit: you have a compartment where you can fit weapons or anything 1 item space or less in size. Anything inside is hidden and can’t be taken off you. +1 max Carry Load.',
      'At character creation choose between True Machine Body or Living Machine Body.',
    ],
    choices: [
      {
        id: 'body',
        label: 'Machine body',
        options: [
          {
            id: 'true_machine',
            name: 'True Machine Body',
            text: 'Resist Poison and Fire type damage. Vulnerable to Electric type damage. The Technology skill can disable you.',
          },
          {
            id: 'living_machine',
            name: 'Living Machine Body',
            text: 'Resist Electric type damage. The Technology skill can’t disable you.',
          },
        ],
      },
    ],
    ability: {
      name: 'Overdrive',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Take an extra turn after this one.\n- After the extra turn gain Immobile and Stun until the end of your next turn.',
    },
    names:
      'Living Machine Cypher often have Human names. True Machine names are mechanical: numbers written out, a designation code, or a role. Examples: Two Sixteen, Iron Mike, Providence-F 114.',
  },
  {
    id: 'kobold',
    name: 'Kobold',
    tagline: 'Disparate clans unified into a grand whole. Legacy of a wise king and grand heroes.',
    summary:
      'Kobolds are brave and clever people of the ruins. They have recently unified as a single clan in a golden age. Their skills as diplomats and strategists make them valuable allies.',
    size: 'Small',
    speed: 4,
    stamina: { flat: 18, dice: '3D4' },
    healthDice: '2D4',
    languages: ['Common', 'Draconic'],
    languageChoices: 2,
    startingSilver: 0,
    traits: [
      'You can name up to 1 person of your choice as a member of your clan. Increase up to 2 at level 5, and up to 3 at level 9. You can change who you name once per level.',
      'You are Vulnerable to Cold type damage.',
      'At the start of your turn in combat, if you are in the same space as a member of your clan both of you restore 1D4 Stamina.',
    ],
    ability: {
      name: 'Clan Tactics',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Choose an adjacent ally, any ally in your space, or a clan member in the scene. Until the end of your next turn both of you gain: Vigor; access to, and use of, all the equipment each of you has on hand or in bags; and use of all abilities each of you has.\n- Either player’s resources can be used to pay for any ability costs.',
    },
    names:
      '[Name] of Clan [Clan Name]. Examples: Heress of Clan Three Blades, First Jeron of Clan Shockwave.',
    note: 'The ancestry table (p. 15) lists 18 + 2D4 Stamina; the Kobold entry (p. 36) lists 18 + 3D4. This app uses the entry.',
  },
  {
    id: 'gnome',
    name: 'Gnome',
    tagline: 'A Fey spirit of freedom given form. A cycle of eternal rebirth and second chances.',
    summary:
      'Gnomes are outgoing and free spirits of Fey. They are pure freedom given form, with their own reincarnation cycle. When one dies, another is born.',
    size: 'Small',
    speed: 4,
    stamina: { flat: 18, dice: '1D10' },
    healthDice: '1D10',
    languages: ['Common', 'Forik'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'At character creation gain either +2D4 maximum Stamina or +10 maximum MP.',
      'You can spend 10 MP as a free Action to restore 1 use of a “per rest” Ancestry ability.',
      'Gain Vigor on your next turn when you drop to half or less Stamina for the first time in a scene.',
      'Gain Vigor on your next turn when you drop to 0 MP for the first time in a scene.',
    ],
    choices: [
      {
        id: 'gift',
        label: 'Fey gift',
        options: [
          { id: 'stamina', name: '+2D4 max Stamina', text: 'Gain +2D4 maximum Stamina.' },
          { id: 'mp', name: '+10 max MP', text: 'Gain +10 maximum MP.' },
        ],
      },
    ],
    ability: {
      name: 'Fey Tricks',
      usage: 'Free Action • Twice per Rest',
      effect:
        '- This ability can be used on anyone’s turn.\n- One target within 6 spaces of you rerolls all dice of any roll they just made taking the new result.',
    },
    names:
      'Names that echo themselves with slight variations. Examples: Daradara, Fanofonaf, Ememomeme, Darodoran.',
  },
  {
    id: 'off_world',
    name: 'Off World',
    tagline:
      'From another world, another time, or another place. Another stranger in a strange land.',
    summary:
      'Off World are the unique and varied people of other worlds. They are not a specific ancestry, and instead represent an archetype: travelers from another world, or unique creatures.',
    size: 'Varies',
    speed: null,
    stamina: { flat: 20, dice: '' },
    healthDice: '1D4',
    languages: ['Common', 'Inexplicit'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'Make one choice from each of the four lists below.',
      'You may have additional appendages, arms, flexible body parts, or other methods to interact with the world. Each additional appendage costs 4 Skill Points and grants +1 “On Hand” slot.',
    ],
    choices: [
      {
        id: 'form',
        label: 'Size and Speed',
        options: [
          { id: 'small', name: 'Small, Speed 4', text: 'You are size Small with Speed 4.' },
          { id: 'medium', name: 'Medium, Speed 5', text: 'You are size Medium with Speed 5.' },
          {
            id: 'custom',
            name: 'Custom (-5 Stamina)',
            text: '-5 maximum Stamina and choose any Speed up to 6, and any size up to Large. If choosing Large specify the area you take up.',
          },
        ],
      },
      {
        id: 'edge',
        label: 'Edge',
        options: [
          { id: 'stamina', name: '+1D6 max Stamina', text: '+1D6 maximum Stamina.' },
          {
            id: 'initiative',
            name: 'D20 Initiative',
            text: '-6 maximum Stamina and replace all D12 dice you would roll for Initiative with D20 dice.',
          },
          {
            id: 'action_skill',
            name: '+1 Action skill',
            text: '-1 Speed and gain +1 to rolls for an Action skill of your choice.',
          },
        ],
      },
      {
        id: 'physiology',
        label: 'Physiology',
        options: [
          { id: 'stamina', name: '+1D6 max Stamina', text: '+1D6 maximum Stamina.' },
          {
            id: 'terrain',
            name: 'Terrain adapted',
            text: 'Gain Vulnerable to Crushing, Piercing, or Slashing type damage and take half damage from Deadly Terrain. You may gain Vulnerable to a second damage type from the list to also ignore Difficult Terrain.',
          },
          {
            id: 'alchemy',
            name: 'Alien alchemy',
            text: 'Gain Vulnerable to Poison and Sonic type damage, and you can modify Potion type Consumables granting them 2 uses, but causing anyone who isn’t an Off World who uses it to take 2D6 Poison instead of the normal effect. Potions can be modified during any short or long rest.',
          },
        ],
      },
      {
        id: 'custom_trait',
        label: 'Custom',
        options: [
          { id: 'silver', name: '+100 starting silver', text: '+100 Starting Silver.' },
          {
            id: 'rations',
            name: 'Strange cooking',
            text: 'You can spend twice as many rations for twice the effect, and your allies can do the same if you cook or prepare their food.',
          },
          {
            id: 'ability_uses',
            name: '+1 ancestry ability use',
            text: 'You have +1 use per rest of all ancestry abilities.',
          },
        ],
      },
    ],
    ability: {
      name: 'A Different Approach',
      usage: 'Free Action • Twice per Rest',
      effect:
        '- This ability can be used on anyone’s turn.\n- Change any skill check roll you’re about to make to any other skill of your choice.',
    },
    names:
      'As unique as the infinite stars of the Abyss. Examples: Xyla Tristess, Selkin Valkyrie, Eponine Dunne, Ember.',
  },
  {
    id: 'remnant',
    name: 'Remnant',
    tagline:
      'Data ghosts blessed with eternal life but not eternal memory enjoying living after the end.',
    summary:
      'Remnants are the survivors and strong willed people of the old world. They are digital records and holograms of someone born in the old world.',
    size: 'Medium',
    speed: 5,
    stamina: { flat: 22, dice: '2D4' },
    healthDice: '1D8',
    languages: ['Common'],
    languageChoices: 2,
    startingSilver: 0,
    traits: [
      'Medicine skill checks for you may use your Technology rank, or their rank, as a bonus to the roll instead of their normal bonus.',
      'At character creation choose what kind of core powers your generator.',
    ],
    choices: [
      {
        id: 'core',
        label: 'Generator core',
        options: [
          {
            id: 'arcane',
            name: 'Ancient Arcane Core',
            text: 'Reduce Attune cost of Magic Items by 1 Skill Point (minimum 1).',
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
        '- Choose any non-Scroll type consumable, or any piece of equipment that costs 700 silver or less, and create a hard light version of the item.\n- It functions identically to the original except it is made of light. It takes 0 item space, and dissipates into nothing if out of line of sight of your generator for more than 10 minutes.',
    },
    names:
      'Usually the name from before they became a Remnant, or First Name-[Iteration]. Examples: Vargus-5, Molly-2, Iris-613.',
  },
  {
    id: 'abyss_born',
    name: 'Abyss Born',
    tagline: 'Dreamers born in the dark looking for a place to call home.',
    summary:
      'Abyss Born are creative and curious people of the Abyss. They live off stray thoughts and dreams that float across the Abyss, and feel uneasy and out of place on land.',
    size: 'Large',
    speed: 5,
    stamina: { flat: 20, dice: '1D6' },
    healthDice: '1D6',
    languages: ['Common', 'Abyssal'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'Abyss Born take up a 2 x 2 area.',
      'You may float off the ground or stay grounded. Switching costs 1 Action. While floating you are immune to Difficult and Dangerous terrain, and rolling a 1, 2, or 3 on any dice is treated as rolling a 1 on that dice.',
      'You gain no rerolls from sleeping or eating.',
      'When a non-Abyss Born in your group gains rerolls from sleeping or resting, you gain +1 reroll to any roll until your next rest.',
      'When one or more people in your group eats rations, you gain the same number of rerolls until your next short or long rest. You can only benefit from this once per rest.',
    ],
    ability: {
      name: 'Abyssal Winds',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Choose one: on your next roll replace all D12 dice you would roll with D20 dice; or gain Vigor until the end of your next turn; or move up to 5 status effects from one target in the scene to one other target in the scene.',
    },
    names:
      'A True Name (a concept or memory shared only with a few) and a Common Name given by friends. Examples: Lilly Rose, Gortolash the Beast, Jenny.',
  },
  {
    id: 'commune',
    name: 'Commune',
    tagline: 'We are a conversation. We choose to come together and become one.',
    summary:
      'Commune are friendly and thoughtful creatures of the swarm. They are collections of tiny entities coming together to become one unique individual: not a hive mind, but a conversation.',
    size: 'Medium',
    speed: 5,
    stamina: { flat: 25, dice: '2D8' },
    healthDice: '1D6+1D8',
    languages: ['Common'],
    languageChoices: 2,
    startingSilver: 0,
    traits: [
      'You are Vulnerable to Crushing and Fire damage.',
      'You cannot gain Resistance or Immunity to Crushing or Fire damage.',
      'Twice per adventure you can reshape your body to grant yourself +1 success to the next Action skill check you make.',
    ],
    ability: {
      name: 'Swarm Form',
      usage: 'Free Action • Once per Rest',
      effect:
        '- Become a swarm of tiny creatures until the end of your next turn. You cover 9 spaces (3 by 3) without occupying them, and can cover and enter occupied spaces. Spaces you cover are Difficult Terrain for enemies.\n- You cannot be targeted by attacks or abilities. Any that damage an area ignore your Dodge.\n- When an enemy in your area takes damage (after Armor), copy that damage as Stress damage to all other enemies in the area. When an ally in your area heals Stamina, copy that healing to all other allies in your area.\n- Outside of combat you can maintain swarm form for up to 5 minutes, fit through bug sized gaps, hear whispers up to 10 spaces away, and automatically succeed all Stealth checks.',
    },
    names:
      'Chosen and shed until the right words are found. Examples: The Earth That Moves, Morgan, Twilight Hours, Ceaseless.',
  },
  {
    id: 'vendris',
    name: 'Vendris',
    tagline: 'Arcane immortals enjoying decadence and eternity against the dying of the light.',
    summary:
      'Vendris are proud and immortal creatures of Fey. They have a natural connection to magic and deep respect for death. First born of the ancient Fey, and first to discover magic.',
    size: 'Medium',
    speed: 6,
    stamina: { flat: 30, dice: '' },
    healthDice: '1D6',
    languages: ['Common', 'Vendren'],
    languageChoices: 1,
    startingSilver: 0,
    traits: [
      'Fey Vision: able to see in the dark without any light up to 60 feet away in full color. Magic lets off a candle light glow to you.',
      'Poisons and toxins that take longer than one day to kill are non lethal. All other aspects of the toxins, including damage, are unaffected.',
    ],
    ability: {
      name: 'Fey Spirit',
      usage: '1 Action • Once per Rest',
      effect:
        '- Reduce the cost of the next MP costing ability you use by -15 MP (min 0 MP), or add +2D6 to the next roll you make, or add +2D8 Arcane damage to the next attack you make.',
    },
    names:
      'Single one-syllable words that gain two syllables every Vendris generation they survive. Examples: May, Vash, Nai → Milue, Velshen, Nilbra.',
  },
]

export const ANCESTRY_BY_ID: Record<string, Ancestry> = Object.fromEntries(
  ANCESTRIES.map(a => [a.id, a])
)
