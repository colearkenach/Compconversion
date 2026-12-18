import type { Skill, SkillCategory, SkillId } from './types'

// Inversion RPG Beta 3, Chapter 1: Skills (pp. 64-94).

export const SKILL_RANK_RULES = [
  { rank: 1, bonus: '+1 to this skill check' },
  { rank: 2, bonus: '+1 to this skill check (total +2)' },
  { rank: 3, bonus: '+1 to this skill check (total +3)' },
  { rank: 4, bonus: 'Roll 2D12 and use the result of one dice of your choice' },
  { rank: 5, bonus: 'A unique ability or bonus' },
]

/** Skill Point cost of each rank (index 0 = rank 1). Guns ranks cost 3 each. */
export const RANK_COSTS = [1, 2, 3, 3, 3]
export const GUNS_RANK_COST = 3

export const SKILL_CATEGORIES: { id: SkillCategory; name: string; description: string }[] = [
  {
    id: 'combat',
    name: 'Combat Skills',
    description:
      'Use different combat gear, and get better at fighting. Any combat skill can be used to attack.',
  },
  {
    id: 'social',
    name: 'Social Skills',
    description: 'How well you interact with and influence other people.',
  },
  {
    id: 'knowledge',
    name: 'Knowledge Skills',
    description: 'Your understanding of magic, old world tech, history, nature and cultures.',
  },
  {
    id: 'action',
    name: 'Action Skills',
    description: 'Your ability to perform the variety of actions an adventurer will run into.',
  },
]

export const SKILLS: Skill[] = [
  {
    id: 'offense',
    name: 'Offense',
    category: 'combat',
    summary: 'Controls what weapons you can use and the damage melee weapons deal.',
    notes: [
      'Any combat skill can be used to attack.',
      'Everyone has the bonuses of Rank 0: can use Basic Melee & Ranged weapons. Melee weapons deal 1D4 damage. Two-Hand melee weapons deal 1D8.',
      'Improvised weapons deal damage equal to your Offense rank + your Volition rank.',
      'Unarmed type melee weapons deal +XD6 damage on a Critical Hit where X is your highest rank between Acrobatics or Brawn.',
      'Mastery provides all weapons of one type with a bonus effect (see the weapon tables).',
    ],
    ranks: [
      'Melee weapons deal 1D6 damage. Two-Hand melee weapons deal 1D10.',
      'Can use Skilled Melee & Ranged weapons.',
      'Melee weapons deal 1D8 damage. Two-Hand melee weapons deal 2D6. Gain the Mastery bonus for one weapon type of your choice.',
      'Melee weapons deal 1D12 damage. Two-Hand melee weapons deal 2D8.',
      'Can use Expert Melee & Ranged weapons. Gain the Mastery bonus for two more weapon types of your choice.',
    ],
  },
  {
    id: 'defense',
    name: 'Defense',
    category: 'combat',
    summary: 'Controls what armor and defensive gear you can use.',
    notes: [
      'Any combat skill can be used to attack.',
      'Everyone has the bonuses of Rank 0: can use Cloth Armor.',
    ],
    ranks: [
      'Can use Light Armor.',
      'Can use Light Shields.',
      'Can use Medium Armor.',
      'Can use Heavy Shields.',
      'Can use Heavy Armor.',
    ],
  },
  {
    id: 'health',
    name: 'Health',
    category: 'combat',
    summary: 'Increases maximum Stamina.',
    notes: [
      'Any combat skill can be used to attack.',
      'Each rank increases your max Stamina by your Ancestry bonus.',
    ],
    ranks: [
      'Ancestry bonus max Stamina.',
      'Ancestry bonus more max Stamina.',
      'Ancestry bonus more max Stamina.',
      '3 + Ancestry bonus more max Stamina.',
      '6 + Ancestry bonus more max Stamina.',
    ],
  },
  {
    id: 'guns',
    name: 'Guns',
    category: 'combat',
    summary: 'Controls what guns you can use. Ranks up differently than all other skills.',
    notes: [
      'Any combat skill can be used to attack.',
      'Each rank costs 3 Skill Points, and ranks can be bought separately in any order.',
      'When using the Guns skill to roll to hit, use a +0.',
      'If you have all four ranks of this skill, then you roll 2 dice when using the Guns skill, and use the result of either dice as your roll.',
    ],
    ranks: [
      'P: Can use Pistol type Guns.',
      'R: Can use Rifle type Guns.',
      'S: Can use Shotgun type Guns.',
      '5: One handed Guns gain the Off-Hand weapon property. Two-Hand Guns gain +1D4 damage and the Brute Force 1 weapon property.',
    ],
  },
  {
    id: 'bluff',
    name: 'Bluff',
    category: 'social',
    summary: 'How well you can lie to someone, catch and spot liars, or obscure the truth.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Storyteller.'],
    abilities: [
      {
        name: 'Storyteller',
        usage: 'Free Action • Once per Rest',
        effect:
          '- This ability can be used on anyone’s turn.\n- Make a Bluff check and replace the result of any roll you or an ally made with your roll.',
      },
    ],
  },
  {
    id: 'charm',
    name: 'Charm',
    category: 'social',
    summary: 'How well you can compliment someone, or how well your gifts are received.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Charming.'],
    abilities: [
      {
        name: 'Charming',
        usage: '1 Action • Once per Rest',
        effect:
          '- Make a Charm check against someone who can see or hear you.\n- Until the end of your next turn the target can’t Dodge, and reduce all rolls they make by your successes on the Charm check.\n- Lasts 5 minutes outside of combat.',
      },
    ],
  },
  {
    id: 'intimidate',
    name: 'Intimidate',
    category: 'social',
    summary: 'How well you can scare others, be aggressive, or take control in a social scene.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Intimidating Presence.'],
    abilities: [
      {
        name: 'Intimidating Presence',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Make an Intimidate check. Until the end of your next turn all allies gain twice your roll’s successes as a bonus to all rolls they make.\n- If used during combat, you may instead choose to have all enemies on their next turn move either towards you and focus you if able, or move away from you and avoid attacking you if able.\n- Lasts 5 minutes or until 5 rolls are made outside of combat (whichever comes first).',
      },
    ],
  },
  {
    id: 'negotiate',
    name: 'Negotiate',
    category: 'social',
    summary: 'How well you can conduct diplomacy, trade, or give and take in social scenes.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Diplomatic Immunity.'],
    abilities: [
      {
        name: 'Diplomatic Immunity',
        usage: '2 Actions • Once per Rest',
        effect:
          '- You and up to 2 allies can’t take damage or lose Stamina until the end of your next turn.\n- Lasts for 1 minute outside of combat.',
      },
    ],
  },
  {
    id: 'arcana',
    name: 'Arcana',
    category: 'knowledge',
    summary:
      'Controls your maximum Magic Points (MP). Your understanding of magic, the arcane, the fey, and anything related to the use and powers of magic.',
    notes: [
      'Arcana Rank x 10 = Your maximum MP.',
      'Magic Points (MP) is a combat resource used by some fighting styles, magic items, and abilities.',
      'During a short rest you may roll an Arcana skill check and restore MP equal to 2x the total roll. A long rest fully restores MP.',
    ],
    ranks: [
      'Gain the ability Arcana Bolt.',
      '',
      '',
      'Gain the ability Arcana Shield.',
      'Gain the ability Arcana Blink.',
    ],
    abilities: [
      {
        name: 'Arcana Bolt',
        range: '8',
        requires: '1 free hand, rod, orb, or book implement on hand.',
        cost: '1 Action and 4 MP',
        effect:
          '- Roll an Arcana skill check instead of a combat skill check for this ability.\n- 1D12 + 3 Arcane damage.\n- Restore 2 MP per success.',
      },
      {
        name: 'Arcana Shield',
        range: '4',
        requires: '1 free hand, wand, orb, or book implement on hand.',
        cost: '1 Action and 0+ MP',
        effect:
          '- Choose yourself or an ally in range. Until the end of your next turn they can’t Dodge or Brace Armor, and all damage they would take is instead dealt to your MP. Damage in excess of your MP is dealt to their Stamina as normal.',
      },
      {
        name: 'Arcana Blink',
        range: 'Twice Speed',
        cost: '1 Action and 15 MP',
        effect: '- Swap places with an ally in range.',
      },
    ],
  },
  {
    id: 'history',
    name: 'History',
    category: 'knowledge',
    summary:
      'Your understanding of history, recent events, ancient events, rivalries, social structures, and anything related to the old world.',
    notes: [],
    ranks: [
      '',
      '',
      'Gain 1 Language of your choice.',
      'Gain 1 Language of your choice.',
      'Gain the ability Historic Moment.',
    ],
    abilities: [
      {
        name: 'Historic Moment',
        usage: '2 Actions • Once per Rest',
        effect:
          '- Choose yourself or an ally in the scene. Until the end of your next turn all dice they roll are treated as rolling their highest side.\n- Lasts for 2 rolls outside of combat.',
      },
    ],
  },
  {
    id: 'streetwise',
    name: 'Streetwise',
    category: 'knowledge',
    summary:
      'Your understanding of how to navigate and survive in towns, cities, ruins, and anything related to developed areas full of people or structures of the old world.',
    notes: [],
    ranks: ['', 'Gain the ability Sneak Attack.', '', '', 'Sneak Attack becomes Three per Rest.'],
    abilities: [
      {
        name: 'Sneak Attack',
        usage: '1 Action • Once per Rest',
        effect:
          '- Make a basic attack against someone who hasn’t seen you, doesn’t know who you are, or who you have an ally adjacent to. The attack gains a bonus +XD6 damage where X is your Streetwise rank.',
      },
    ],
  },
  {
    id: 'technology',
    name: 'Technology',
    category: 'knowledge',
    summary:
      'Controls how many Tech Items you can use. Your understanding of science, technology, artifacts, and anything related to high tech wonders of the old world.',
    notes: [
      'Tech Items have a Tech Level. You can use Tech Items with a total Tech Level equal to or less than your Technology rank x 2.',
    ],
    ranks: ['', '', '', '', 'Gain the ability Disable.'],
    abilities: [
      {
        name: 'Disable',
        usage: '1 Action • Once per Rest',
        effect:
          '- Disable all technology adjacent to you for 30 seconds (3 rounds in combat). While disabled the tech can’t be used or take any actions.\n- If a Cypher or Remnant is Disabled they gain Immobile, 1 Stun, and can’t use abilities for the duration.',
      },
    ],
  },
  {
    id: 'wilderness',
    name: 'Wilderness',
    category: 'knowledge',
    summary:
      'Your understanding of how to navigate and survive in nature, outdoors, weather, overgrown ruins, and anything related to the wilds and monsters in the world.',
    notes: [
      'Wilderness checks can be made in combat to discover the details of an enemy such as their weaknesses, resistances, and special abilities.',
    ],
    ranks: ['', '', '', '', 'Gain the ability Animal Companion.'],
    abilities: [
      {
        name: 'Animal Companion',
        effect:
          '- You form a bond with an animal taking on a new ally and companion. You must find and convince it through skill and will to be your ally. Training then takes at least a week spent together to earn a basic form of trust.\n- You can have 1 Animal Companion at a time. Level 1 to 4: Small • 5 to 8: Medium • 9 to 12: Large.\n- Base stats: Speed 3, Dodge 2, Armor 2, Stamina 12. Vulnerable: Fire.\n- In combat your companion has 1 Action, acts on your turn, you control what it does, and it can spend your Actions.\n- Feed and care for it each rest (1 ration, or 60 silver). If not cared for, halve all its rolls and max Stamina until you do.\n- See the rulebook (p. 82) for growth and the companion ability list.',
      },
    ],
  },
  {
    id: 'acrobatics',
    name: 'Acrobatics',
    category: 'action',
    summary: 'Your ability to perform tasks that require speed and flexibility.',
    notes: [
      'Spend 1 Action to jump half your Acrobatics rank (rounded up) spaces without rolling a skill check.',
      'Unarmed type melee weapons deal +XD6 damage on a Critical Hit where X is your highest rank between Acrobatics or Brawn.',
      'Acrobatics rank = max Deft Ire (fighting styles that use Ire).',
    ],
    ranks: [
      '',
      '',
      '',
      '',
      'Scene attacks make you immune to Swift attacks for the rest of your turn.',
    ],
  },
  {
    id: 'brawn',
    name: 'Brawn',
    category: 'action',
    summary: 'Your ability to perform tasks that require strength and a sturdy body.',
    notes: [
      'Unarmed type melee weapons deal +XD6 damage on a Critical Hit where X is your highest rank between Acrobatics or Brawn.',
      'Brawn rank = max Brutal Ire (fighting styles that use Ire).',
    ],
    ranks: [
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load. Scene attacks deal +1D8 damage.',
    ],
  },
  {
    id: 'finesse',
    name: 'Finesse',
    category: 'action',
    summary: 'Your ability to perform tasks that require precision and dexterity.',
    notes: [
      'Pickpocket checks allow you to take or place up to 1 item space of items, or 50 silver, per success.',
    ],
    ranks: [
      '',
      '',
      '',
      '',
      'Pickpocket checks are now 2 item space per success. You can lockpick while unconscious as long as it’s within 10ft.',
    ],
  },
  {
    id: 'mechanics',
    name: 'Mechanics',
    category: 'action',
    summary: 'Your ability to repair and use the low tech marvels of the old world.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Mechanic’s Trinket.'],
    abilities: [
      {
        name: 'Mechanic’s Trinket',
        usage: 'Free Action • Once per Rest',
        effect:
          '- You created a trinket. It is not bound to you and anyone can use it. You can rework the trinket and change your choices once each level.\n- Choose 1 base effect: roll +1D12 on your next skill check and take the D12 result of your choice; or add your Mechanics rank as damage to your next attack; or heal Stamina equal to your Mechanics rank to yourself or an ally in the scene.\n- Then add any number of modifiers (extra action cost, hands, MP or self-inflicted conditions) from the list in the rulebook (p. 87).',
      },
    ],
  },
  {
    id: 'medicine',
    name: 'Medicine',
    category: 'action',
    summary: 'Your ability to perform first aid, treat wounds, and treat poisons and toxins.',
    notes: [],
    ranks: [
      'During a short rest roll 1 Medicine check. Heal Stamina to anyone equal to the roll.',
      '+1 Medicine checks during short rests.',
      '+1 Medicine checks during short rests.',
      '',
      'Gain the ability Fortitude.',
    ],
    abilities: [
      {
        name: 'Fortitude',
        usage: 'Free Action • Once per Rest',
        effect:
          '- This ability can be used on anyone’s turn.\n- When an ally you can see, or who can hear you, falls to 0 Stamina you may activate this ability. Take 12 Stress damage and immediately raise the ally back up to 8 + 2D8 Stamina.',
      },
    ],
  },
  {
    id: 'perception',
    name: 'Perception',
    category: 'action',
    summary: 'Your ability to search, notice details, and your general situational awareness.',
    notes: [],
    ranks: ['', '', '', '', 'Gain the ability Prep Time.'],
    abilities: [
      {
        name: 'Prep Time',
        usage: '1 Action • Once per Rest',
        effect:
          '- In combat gain 2 stacks of Vigor 2 rounds from now for 2 turns.\n- Outside of combat, roll a Perception skill check and add twice the successes you roll to the next 2 skill checks you make at least 2 minutes after using this. Lasts for up to 20 minutes.',
      },
    ],
  },
  {
    id: 'perform',
    name: 'Perform',
    category: 'action',
    summary: 'Your ability to perform a specific task of your choice (cook, sing, craft, etc).',
    notes: [
      'This skill requires you to fill in what specific action you want it to represent. You can have multiple different instances of this skill.',
      'Perform can earn coin: 1 day = 2D6 x 20 silver per success; 2-4 days = 3D8 x 20; 5+ days = 4D12 x 20. Each Perform skill gains the full silver once per adventure; later uses that adventure lose the x 20 multiplier.',
      'Perform rank x 2 = max Dice Pool (fighting styles that use a Dice Pool).',
    ],
    ranks: [
      '',
      '',
      '+1 to all other Perform skills you have.',
      '',
      'Gain the ability Inspiration.',
    ],
    abilities: [
      {
        name: 'Inspiration',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Make a Perform skill check. For each success grant that many allies +3 to all rolls until the end of your next turn. Stacks.',
      },
    ],
  },
  {
    id: 'ride',
    name: 'Ride',
    category: 'action',
    summary: 'Your ability to control and use mounts and vehicles.',
    notes: ['Mount Loyalty is a Ride skill check successes + the mount’s Loyalty bonus.'],
    ranks: ['', '', '+1 Speed.', '+2D4 to all damage while mounted.', 'Gain the ability Imposing.'],
    abilities: [
      {
        name: 'Imposing',
        usage: 'Free Action • Once per Rest',
        effect:
          '- This ability can only be used while mounted.\n- Make a Ride skill check. Restore Stamina to allies equal to the total roll. If Loyalty is above half or higher, you may pay half your current Loyalty to also deal Stress damage equal to the total roll to all enemies in the scene.',
      },
    ],
  },
  {
    id: 'stealth',
    name: 'Stealth',
    category: 'action',
    summary: 'Your ability to hide, sneak around, or get through a crowd unnoticed.',
    notes: [
      'Stealth skill checks for hiding cannot be made in combat unless you are out of view, in a crowd, or have some other way to blend in or hide.',
    ],
    ranks: ['', '', '', '', 'Gain the ability Surprise.'],
    abilities: [
      {
        name: 'Surprise',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Make a Stealth skill check and grant +2 per success to the next skill check you or an ally of your choice makes.\n- Alternatively, spend this ability to make a Stealth check even while not hidden or while in plain view. People lose track of you, and you disappear from their sight, until the end of your next turn in combat or for 10 seconds per success outside of combat.',
      },
    ],
  },
  {
    id: 'volition',
    name: 'Volition',
    category: 'action',
    summary: 'Your ability to perform tasks that require mental fortitude and a strong will.',
    notes: [
      'Improvised weapons deal damage equal to your Offense rank + your Volition rank.',
      'Initiative is a Volition roll.',
      'Volition rank x 3 = max Ability Points (fighting styles that use AP).',
    ],
    ranks: ['', '', '', '', 'Gain the ability Force of Will.'],
    abilities: [
      {
        name: 'Force of Will',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Make a Volition skill check. For each success grant anyone in the scene 1 stack of Stun or Vigor on their next turn.',
      },
    ],
  },
]

export const SKILL_BY_ID: Record<SkillId, Skill> = Object.fromEntries(
  SKILLS.map(s => [s.id, s])
) as Record<SkillId, Skill>

/** Skills ranked 0-5 normally. Guns and Perform are handled separately on the character. */
export const STANDARD_SKILL_IDS = SKILLS.filter(s => s.id !== 'guns' && s.id !== 'perform').map(
  s => s.id
)

export const QUICK_START_STYLES: { style: string; skills: string }[] = [
  {
    style: 'Warrior',
    skills: 'Offense 2, Defense 2, Intimidate 1, Acrobatics 3, Brawn 3, and Medicine 1.',
  },
  {
    style: 'Scholar',
    skills:
      'Offense 1, Defense 1, Bluff 1, Arcana 3, History 2, Finesse 2, Perception 2, and Volition 2.',
  },
  {
    style: 'Nomad',
    skills:
      'Offense 2 or Guns (Pistol), Streetwise 2, Wilderness 2, Acrobatics 2, Mechanics 2 or Ride 2, and Volition 3.',
  },
  {
    style: 'Rune Gunner',
    skills: 'Offense 2 or Guns (Rifle), Arcana 3, History 3, and Perform (Painting, or Writing) 3.',
  },
  {
    style: 'Engineer',
    skills:
      'Offense 2 or Guns (Shotgun), Defense 2, History 2, Finesse 2, Mechanics 2, and Volition 3.',
  },
  {
    style: 'Crusader',
    skills:
      'Offense 2, Defense 2, Health 2, Bluff or Negotiate 2, Perception 2, and Perform (Ritual) 3.',
  },
  {
    style: 'Bard',
    skills:
      'Bluff 2, Charm 2, Intimidate 2, Negotiate 2, Medicine 1, Perception 1, Perform (Sing, Poetry, Comedy, or Specific Musical Instrument) 3, Ride 1, and Volition 1.',
  },
  {
    style: 'Dragon Monk',
    skills: 'Wilderness 2, Acrobatics 2, Brawn 2, Medicine 3, Perception 3, and Volition 2.',
  },
  {
    style: 'Abyssalist',
    skills: 'Offense 2, Defense 2, Health 4, Arcana 1, Brawn 1, Medicine 2, and Perception 1.',
  },
  {
    style: 'Shaper',
    skills:
      'Offense 2, Defense 1, Negotiate 1, History 1, Wilderness 2, Acrobatics 1, Brawn 1, Medicine 1, Perform (Elemental Rite) 3, and Volition 2.',
  },
  {
    style: 'Storm Guard',
    skills: 'Offense 3, Health 1, Bluff 1, Charm 1, Intimidate 2, Arcana 3, and Perception 2.',
  },
  {
    style: 'Firelord',
    skills: 'Streetwise 2, Wilderness 2, Bluff 2, Medicine 2, Ride 2, and Volition 3.',
  },
]
