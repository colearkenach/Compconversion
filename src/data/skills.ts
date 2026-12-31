import type { Skill, SkillCategory, SkillId } from './types'

// Inversion RPG Beta 4.2, Chapter 1: Skills (pp. 72-129).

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
      'Unarmed weapons deal +XD6 damage on a Critical Hit, where X is your Acrobatics or Brawn rank (your choice).',
      'Mastery provides all weapons of one type with a bonus effect (see the weapon tables).',
    ],
    ranks: [
      'Melee weapons deal 1D6 damage. Two-Hand melee weapons deal 1D10.',
      'Can use Skilled Melee & Ranged weapons.',
      'Melee weapons deal 1D8 damage. Two-Hand melee weapons deal 2D6.',
      'Gain the Mastery bonus for one weapon type of your choice. Melee weapons deal 1D12 damage. Two-Hand melee weapons deal 2D8.',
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
      'Can use Heavy Shields.',
      'Can use Heavy Armor.',
      'You may pay the Stamina and Armor cost to Dodge or Brace Armor for anyone within 10 feet (2 spaces) of you. When someone adjacent to you is attacked, you may spend 1 Stamina die to swap places with them and take the attack instead.',
    ],
  },
  {
    id: 'health',
    name: 'Health',
    category: 'combat',
    summary: 'Increases maximum Resolve.',
    notes: [
      'Any combat skill can be used to attack.',
      'Each rank increases your max Resolve by your Ancestry’s Health bonus.',
    ],
    ranks: [
      'Increase Resolve by your ancestry bonus.',
      'Increase Resolve by your ancestry bonus.',
      'Increase Resolve by your ancestry bonus.',
      'Increase Resolve by the max result of your ancestry bonus instead of rolling.',
      'You can take two more instances of damage while at 0 Resolve before you die (5 total). While at 0 Resolve you may choose to act on your turn instead of skipping it; if you do, you need one fewer instance of damage to die until your next rest.',
    ],
  },
  {
    id: 'guns',
    name: 'Guns',
    category: 'combat',
    summary: 'Controls what guns you can use. Ranks up differently than all other skills.',
    notes: [
      'Any combat skill can be used to attack.',
      'Each rank costs 3 Skill Points, and the P, R and S ranks can be bought in any order. Rank 5 needs all three.',
      'Each of the P, R and S ranks gives +1 when rolling to hit with this skill.',
    ],
    ranks: [
      'P: Can use Pistol type Guns. +1 when rolling to hit with this skill.',
      'R: Can use Rifle type Guns. +1 when rolling to hit with this skill.',
      'S: Can use Shotgun type Guns. +1 when rolling to hit with this skill.',
      '5: Roll two dice when rolling to hit with this skill and take the result of your choice. One handed Guns gain +1 to hit and the Off-Hand property. Two-Hand guns gain +1D4 damage and the Brute Force 1 property.',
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
          '- This ability can be used on anyone’s turn.\n- After you or an ally makes any roll, you can make a Bluff check and replace the roll with the result of your roll.',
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
          '- Make a Charm check against someone who can see or hear you.\n- Until the end of your next turn they can’t Dodge, and reduce all rolls they make by -1 per success on your check.\n- Lasts 5 minutes outside of combat.',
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
          '- Make an Intimidate check. Until the end of your next turn all allies gain twice your successes as a bonus to all rolls.\n- If used during combat you may instead force all enemies to move towards you and attack you if able on their turns, or move away from you and avoid attacking you if able.\n- Lasts 5 minutes outside of combat.',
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
          '- You and up to 2 others can’t take damage until the end of your next turn.\n- Lasts 1 minute outside of combat.',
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
      'The Recover Strength rest action restores MP: roll an Arcana skill check and restore MP equal to 2x the total roll. A long rest fully restores MP.',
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
        range: '40 ft',
        requires: '1 free hand, or an implement on hand.',
        cost: '1 Action & 4 MP',
        effect:
          '- Roll an Arcana skill check to hit. On hit deal 1D12 + 3 Arcane damage, and restore 2 MP per success.',
      },
      {
        name: 'Arcana Shield',
        range: '20 ft',
        requires: '1 free hand, or an implement on hand.',
        cost: '1 Action & 0+ MP',
        effect:
          '- Choose yourself or an ally in range. Until the end of your next turn they can’t Dodge or Brace Armor, and all damage they would take is instead dealt to your MP first. Damage in excess of your MP is dealt to the target’s Resolve as normal.',
      },
      {
        name: 'Arcana Blink',
        range: 'Twice Speed',
        cost: '1 Action & 15 MP',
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
          '- Choose yourself or an ally in the scene. Until the end of your next turn all dice they roll are treated as rolling their highest possible sides.\n- Lasts 1 minute outside of combat.',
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
        usage: 'Free Action • Once per Rest',
        effect:
          '- This ability can be used on anyone’s turn.\n- Target must not be able to see or sense you, must have one of your allies adjacent or within 5 ft of them, or must trust you.\n- Make a basic attack against anyone who has not attacked yet this turn, or make a Streetwise check and add the successes you roll to the successes of an attack you just made.',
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
          '- Disable all technology within 15 ft of you for 30 seconds (3 rounds in combat). While disabled the tech can’t be used, take any actions, or use any abilities.\n- A Cypher or Remnant hit by this gains Stun and Immobile, and can only use abilities that cost MP or come from magic items, for the duration.',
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
        usage: '1 Action • Once per Rest',
        effect:
          '- You form a bond with an animal, taking on a new ally and companion. Find and convince it through skill checks and roleplay; training takes at least a week.\n- You can have 1 animal companion at a time. Level 1 to 4: Small animal and 2 abilities. Level 5 to 8: Medium animal and 3 abilities. Level 9 to 12: Large animal and 4 abilities. All get Wild Animal and Growth.\n- In combat your companion has 1 Action, acts on your turn, you control it, and you can let it spend your Actions.\n- Feed and care for it each rest (1 ration, or 30 silver). If not cared for, halve all its rolls and max Resolve until you do.\n- See the rulebook (pp. 107-109) for its stat block and ability list.',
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
      'Unarmed weapons deal +XD6 damage on a Critical Hit, where X is your Acrobatics or Brawn rank (your choice).',
      'Acrobatics rank = max Deft Ire (fighting styles that use Ire).',
    ],
    ranks: [
      '',
      '',
      '',
      '',
      'When you make a Scene attack, you no longer trigger Swift Attacks until the end of your turn.',
    ],
  },
  {
    id: 'brawn',
    name: 'Brawn',
    category: 'action',
    summary: 'Your ability to perform tasks that require strength and a sturdy body.',
    notes: [
      'Unarmed weapons deal +XD6 damage on a Critical Hit, where X is your Acrobatics or Brawn rank (your choice).',
      'Brawn rank = max Brutal Ire (fighting styles that use Ire).',
    ],
    ranks: [
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load.',
      '+2 max carry load. Scene Attacks you make deal an additional +1D8 damage.',
    ],
  },
  {
    id: 'finesse',
    name: 'Finesse',
    category: 'action',
    summary: 'Your ability to perform tasks that require precision and dexterity.',
    notes: [
      'Pickpocket checks allow you to take or place up to 25 silver per success, or 1 item space of items per two successes.',
    ],
    ranks: [
      '',
      '',
      '',
      '',
      'Pickpocket checks are now up to 50 silver per success, and 2 item space of items per two successes. Your bonus to Finesse skill checks can’t be reduced below +3.',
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
          '- You created a unique Tech Level 0 Tech Item (trinket) that must be on hand to use. You can rework it with a Tinker With rest action.\n- Choose one effect: your next skill check rolls an additional 1D12 (use the result of any die); or add your Mechanics rank to the damage of your next attack or ability; or heal Resolve equal to your Mechanics rank to anyone in the scene.\n- Then add as many modifiers (extra Action cost, hands, MP, or self-inflicted conditions) as you want from the list in the rulebook (p. 117).',
      },
    ],
  },
  {
    id: 'medicine',
    name: 'Medicine',
    category: 'action',
    summary: 'Your ability to perform first aid, treat wounds, and treat poisons and toxins.',
    notes: [
      'The Recover Resolve rest action: roll a Medicine check and heal Resolve equal to the total roll to anyone in the rest.',
    ],
    ranks: [
      '',
      '+1 Medicine check roll when taking the Recover Resolve rest action.',
      '',
      '+1 Medicine check roll when taking the Recover Resolve rest action.',
      'Gain the ability Fortitude.',
    ],
    abilities: [
      {
        name: 'Fortitude',
        usage: 'Free Action • Once per Rest',
        effect:
          '- This ability can be used on anyone’s turn.\n- When an ally in the scene falls to 0 Resolve you may activate this ability. Take 12 Stress, and immediately heal the ally for 8 + 2D8 Resolve.',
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
        usage: 'Free Action • Once per Rest',
        effect:
          '- In combat gain 2 stacks of Haste 2 rounds from now for 2 turns.\n- Outside of combat roll a Perception check and add twice the successes you roll to the next 2 skill checks you make at least 2 minutes after using this. The bonus lasts for up to 2 hours.',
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
      'Uplift Others rest action: roll a Perform check; for each success 1 person in the rest repeats the effect of a rest action they’ve taken.',
      'Perform can earn silver: 1 day = 2D6 x 10 silver per success; 2-6 days = 2D8 x 10; 7-11 days = 3D10 x 10; 12+ days = 4D12 x 10. Each Perform skill gains the full silver once per adventure; later uses that level lose the x 10 multiplier.',
      'Perform rank x 2 = max Influence (fighting styles that use Influence).',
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
        usage: 'Free Action • Variable per Rest',
        effect:
          '- This has 1 use per rest for each Perform skill you have at rank 5.\n- Make a Perform skill check. For each success grant that many allies +3 to all rolls until the end of your next turn. Stacks with itself.',
      },
    ],
  },
  {
    id: 'ride',
    name: 'Ride',
    category: 'action',
    summary: 'Your ability to control and use mounts and vehicles.',
    notes: [
      'Which mounts you can control is set by your Ride rank (see Mounts).',
      'At the start of a combat scene roll a Ride check and add your successes to the mount’s current Loyalty (this can go above max).',
      'Ride can be used to attack and for rolls to hit while you’re on a mount.',
    ],
    ranks: ['', '', '', '+5 ft to Speed for you and your Mount.', 'Gain the ability Imposing.'],
    abilities: [
      {
        name: 'Imposing',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Can only be used while mounted.\n- Make a Ride skill check. Heal all allies in the scene Resolve equal to the total roll. If your mount’s Loyalty is above half, you may pay half its current Loyalty to also deal an equal amount of Stress damage to all enemies in the scene.',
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
          '- Make a Stealth check and grant the next skill check you or an ally makes a +2 bonus per success.\n- You may instead make a Stealth check even while not hidden, or while in plain view. People lose track of you, and can’t target or find you until the end of your next turn, or for 10 seconds per success out of combat.',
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
      'Volition rank x 3 = max Focus Points (fighting styles that use FP).',
    ],
    ranks: ['', '', '', '', 'Gain the ability Force of Will.'],
    abilities: [
      {
        name: 'Force of Will',
        usage: 'Free Action • Once per Rest',
        effect:
          '- Make a Volition check. For each success grant anyone in the scene 1 stack of Stun or Haste on their next turn.',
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

/** Fighting style quick start (p. 75): skill ranks for each style's Tier 1 talent. */
export const QUICK_START_STYLES: { style: string; skills: string }[] = [
  {
    style: 'Warrior',
    skills:
      'Offense 2, Defense 2, Intimidate 1, Acrobatics 3, Brawn 3, Medicine 1, and Perception 1.',
  },
  {
    style: 'Scholar',
    skills:
      'Offense 1, Defense 1, Bluff 1, Arcana 3, History 2, Finesse 2, Perception 2, and Volition 2.',
  },
  {
    style: 'Bard',
    skills:
      'Bluff 2, Charm 2, Intimidate 2, Negotiate 2, Medicine 1, Ride 1, Volition 1, Perception 1, and Perform (Sing, Poetry, Comedy, or a musical instrument) 3.',
  },
  {
    style: 'Nomad',
    skills:
      'Offense 2 or Guns (Pistol), Streetwise 2, Wilderness 2, Acrobatics 2, Stealth 2 or Ride 2, and Volition 3.',
  },
  {
    style: 'Rune Gunner',
    skills: 'Offense 2 or Guns (Rifle), Arcana 3, History 3, and Perform (Painting or Writing) 3.',
  },
  {
    style: 'Engineer',
    skills:
      'Offense 2 or Guns (Shotgun), Defense 2, History 2, Finesse 2, Mechanics 2, and Volition 3.',
  },
  {
    style: 'Abyssalist',
    skills: 'Offense 2, Defense 2, Health 4, Arcana 1, Brawn 1, Medicine 2, and Perception 1.',
  },
  {
    style: 'Crusader',
    skills:
      'Offense 2, Defense 2, Health 2, Bluff or Negotiate 2, Perception 2, and Perform (Ritual) 3.',
  },
  {
    style: 'Dragon Monk',
    skills: 'Wilderness 2, Acrobatics 2, Brawn 2, Medicine 3, Perception 3, and Volition 2.',
  },
  {
    style: 'Firelord',
    skills: 'Streetwise 2, Wilderness 2, Bluff 2, Medicine 2, Ride 2, and Volition 3.',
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
]
