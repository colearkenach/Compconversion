import { describe, expect, it } from 'vitest'
import { FIGHTING_STYLE_BY_ID } from '@/data/fightingStyles'
import {
  checkDie,
  derivedStats,
  diceAverage,
  diceMax,
  diceMin,
  exportCharacter,
  importCharacters,
  levelSkillPoints,
  meetsStyle,
  newCharacter,
  normalizeCharacter,
  parseDice,
  rankCost,
  resolveCheck,
  rollDice,
  skillBonus,
  skillCheck,
  skillPointBudget,
  startingWealth,
  styleRequirementStatus,
  successesFor,
  talentAvailable,
  timesDice,
  feet,
  trackerVisible,
  costItems,
  updateBudgetLog,
  randomSkills,
  randomBackground,
  randomAncestry,
  backgroundName,
  describeDice,
} from '.'

const seq = (...values: number[]) => {
  let i = 0
  // Turns a die face into the rng value that produces it for a D12.
  return () => (values[i++ % values.length] - 0.5) / 12
}

describe('dice', () => {
  it('parses expressions', () => {
    expect(parseDice('2D4+4')).toEqual({ dice: [{ count: 2, sides: 4 }], flat: 4 })
    expect(parseDice('1D6+1D8').dice).toHaveLength(2)
    expect(parseDice('-5')).toEqual({ dice: [], flat: -5 })
    expect(parseDice('D12').dice[0]).toEqual({ count: 1, sides: 12 })
  })
  it('computes min, max, average (rounded down)', () => {
    expect(diceMin('2D4+4')).toBe(6)
    expect(diceMax('2D4+4')).toBe(12)
    expect(diceAverage('2D6')).toBe(7)
    expect(diceAverage('1D6')).toBe(3)
    expect(diceAverage('3D4')).toBe(7)
  })
  it('multiplies dice', () => {
    expect(timesDice('2D4+4', 3)).toBe('6D4+12')
  })
  it('rolls within bounds', () => {
    for (let i = 0; i < 50; i++) {
      const r = rollDice('2D6+1')
      expect(r.total).toBeGreaterThanOrEqual(3)
      expect(r.total).toBeLessThanOrEqual(13)
    }
  })
  it('counts successes every five points', () => {
    expect([4, 5, 9, 10, 15, 20, 24].map(successesFor)).toEqual([0, 1, 1, 2, 3, 4, 4])
  })
  it('shrinks the die with fatigue down to D4', () => {
    expect([0, 1, 2, 3, 4, 9].map(checkDie)).toEqual([12, 10, 8, 6, 4, 4])
  })
  it('treats a natural 1 as a failure and 12 as a critical on attacks', () => {
    expect(resolveCheck(1, [1], 12, { bonus: 10 }).successes).toBe(-1)
    const crit = resolveCheck(12, [12], 12, { bonus: 3, isAttack: true })
    expect(crit.critical).toBe(true)
    expect(crit.successes).toBe(3)
    expect(resolveCheck(11, [11], 12, { bonus: 0, isAttack: true, critOn: 11 }).critical).toBe(true)
  })
  it('keeps the best die when rolling two', () => {
    const r = skillCheck({ bonus: 3, dice: 2 }, seq(4, 9))
    expect(r.rolls).toEqual([4, 9])
    expect(r.kept).toBe(9)
    expect(r.total).toBe(12)
  })
})

describe('skill points', () => {
  it('follows the level table', () => {
    expect([1, 2, 3, 4, 5, 8, 9, 12].map(levelSkillPoints)).toEqual([
      25, 30, 35, 40, 48, 72, 84, 120,
    ])
  })
  it('costs 1/2/3/3/3 per rank', () => {
    expect([0, 1, 2, 3, 4, 5].map(rankCost)).toEqual([0, 1, 3, 6, 9, 12])
  })
  it('totals a build', () => {
    const c = newCharacter()
    c.ancestries = ['human', 'elf']
    c.backgrounds = ['explorer', 'gunslinger', 'gunslinger']
    c.skills.offense = 3 // 6
    c.guns.pistol = true // 3
    c.performs = [{ id: 'p1', name: 'Sing', rank: 2 }] // 3
    c.languages = ['Dwarven', 'Forik', 'Abyssal'] // 1 free (human) -> 2 bought = 4
    const b = skillPointBudget(c)
    expect(b.earned).toBe(28) // 25 + human 3
    // 6 + 3 + 3 + backgrounds 2x3 + ancestry 5 + languages 4
    expect(b.spent).toBe(27)
    expect(b.remaining).toBe(1)
    c.skills.history = 4 // ranks 3 and 4 each grant a language: +9 SP, -4 languages
    expect(skillPointBudget(c).spent).toBe(27 + 9 - 4)
  })
})

describe('derived stats', () => {
  it('computes a dwarf in scale armor with a tower shield', () => {
    const c = newCharacter()
    c.ancestries = ['dwarf']
    c.skills.health = 2
    c.skills.defense = 4
    c.skills.arcana = 1
    c.skills.brawn = 2
    c.armorId = 'scale'
    c.shieldId = 'tower'
    c.backgrounds = ['bodyguard']
    c.rolls['resolve:ancestry'] = { dice: '2D6', total: 9 }
    const s = derivedStats(c)
    // 25 + 9 (rolled) + 2 x avg(2D4)=5
    expect(s.resolve.value).toBe(25 + 9 + 5 + 5)
    expect(s.resolve.dice.filter(d => d.rolled)).toHaveLength(1)
    // Scale 5D6, tower -1 Dice
    expect(s.stamina.dice).toEqual([6, 6, 6, 6])
    expect(describeDice(s.stamina.dice)).toBe('4D6')
    expect(s.speed.value).toBe(4)
    expect(s.armor.value).toBe(2 + 1)
    // Fortify 2 (scale) + Fortify 2 (tower) + Bodyguard
    expect(s.freeBraces.value).toBe(5)
    expect(s.mp.value).toBe(10)
    expect(s.carry.value).toBe(14)
  })
  it('keeps a dwarf at 20 ft minimum and clothes at 3D10', () => {
    const c = newCharacter()
    c.ancestries = ['dwarf']
    expect(describeDice(derivedStats(c).stamina.dice)).toBe('3D10')
    c.armorId = 'royal_guard' // -10 ft
    expect(derivedStats(c).speed.value).toBe(4)
  })
  it('adds Health rank 4 as the max of the ancestry dice', () => {
    const c = newCharacter()
    c.ancestries = ['elf']
    c.skills.health = 4
    const s = derivedStats(c)
    // 20 + avg 2D6 (7) + 3 x avg 1D8 (4) + max 1D8 (8)
    expect(s.resolve.value).toBe(20 + 7 + 12 + 8)
  })
  it('ignores a stored roll when the dice changed', () => {
    const c = newCharacter()
    c.ancestries = ['elf']
    c.rolls['resolve:ancestry'] = { dice: '1D8', total: 8 }
    expect(derivedStats(c).resolve.value).toBe(20 + 7)
  })
  it('applies ancestry choices', () => {
    const c = newCharacter()
    c.ancestries = ['colossus', 'gnome']
    c.ancestryChoices = { 'gnome.gift': 'mp' }
    const s = derivedStats(c)
    expect(s.speed.value).toBe(5)
    expect(s.mp.value).toBe(10)
    expect(s.size).toBe('Large')
    c.ancestries = ['vendris']
    c.ancestryChoices = { 'vendris.scars': '2' }
    expect(derivedStats(c).resolve.value).toBe(35 - 8)
  })
  it('lets a player set the Stamina pool by hand', () => {
    const c = newCharacter()
    c.staminaOverride = '2D8 + 1D12'
    const s = derivedStats(c)
    expect(s.stamina.dice).toEqual([12, 8, 8])
    expect(s.stamina.overridden).toBe(true)
  })
  it('gives skill bonuses with background modifiers', () => {
    const c = newCharacter()
    c.skills.history = 4
    c.skills.stealth = 1
    c.skills.perception = 1
    c.backgrounds = ['shopkeeper', 'perfectionist']
    expect(skillBonus(c, 'history')).toMatchObject({ bonus: 3, dice: 2 })
    expect(skillBonus(c, 'stealth').bonus).toBe(1 - 1)
    expect(skillBonus(c, 'perception').bonus).toBe(1 - 1 - 1)
    c.guns = { pistol: true, rifle: false, shotgun: false, mastery: false }
    expect(skillBonus(c, 'guns')).toMatchObject({ bonus: 1, dice: 1 })
    c.guns = { pistol: true, rifle: true, shotgun: true, mastery: true }
    expect(skillBonus(c, 'guns')).toMatchObject({ bonus: 3, dice: 2 })
  })
})

describe('starting wealth', () => {
  it('adds the flat parts', () => {
    const c = newCharacter()
    c.ancestries = ['human']
    c.backgrounds = ['shopkeeper']
    const w = startingWealth(c, 0)
    const labels = w.lines.map(l => l.label)
    expect(labels).toContain('No skill at rank 4 or higher')
    expect(labels).toContain('Shopkeeper')
    // 300 + 1D6x5 (avg 3) + 100 + shared story 150 + human 250 + shopkeeper 300
    expect(w.total).toBe(300 + 15 + 100 + 150 + 250 + 300)
    c.sharedStory = false
    expect(startingWealth(c, 0).total).toBe(300 + 15 + 100 + 250 + 300)
  })
  it('uses D8s, 200s and level bonuses above level 1', () => {
    const c = newCharacter()
    c.level = 5
    c.sharedStory = false
    const w = startingWealth(c, 0)
    // 300 + 200 (no rank 4+) + 125x5 + 125x5
    expect(w.total).toBe(300 + 200 + 625 + 625)
    expect(startingWealth(c, 2).lines[1].roll?.dice).toBe('2D8')
  })
})

describe('fighting styles', () => {
  it('checks either/or requirements', () => {
    const nomad = FIGHTING_STYLE_BY_ID.nomad
    const c = newCharacter()
    Object.assign(c.skills, { streetwise: 2, wilderness: 2, acrobatics: 2, volition: 3, ride: 2 })
    expect(meetsStyle(c, nomad)).toBe(false)
    c.guns.pistol = true
    expect(meetsStyle(c, nomad)).toBe(true)
    expect(styleRequirementStatus(c, nomad)[0].label).toBe('Offense 2 or Guns (Pistol)')
  })
  it('checks named Perform requirements', () => {
    const crusader = FIGHTING_STYLE_BY_ID.crusader
    const c = newCharacter()
    Object.assign(c.skills, { offense: 3, defense: 2, health: 2, negotiate: 2, perception: 2 })
    c.performs = [{ id: 'a', name: 'Sing', rank: 3 }]
    expect(meetsStyle(c, crusader)).toBe(false)
    c.performs.push({ id: 'b', name: 'Ritual', rank: 3 })
    expect(meetsStyle(c, crusader)).toBe(true)
    const bard = FIGHTING_STYLE_BY_ID.bard
    Object.assign(c.skills, {
      bluff: 2,
      charm: 2,
      intimidate: 2,
      medicine: 1,
      ride: 1,
      volition: 1,
      perception: 1,
    })
    expect(meetsStyle(c, bard)).toBe(true)
    c.performs = [{ id: 'b', name: 'Ritual', rank: 3 }]
    expect(meetsStyle(c, bard)).toBe(false)
  })
  it('gates talents by tier', () => {
    const warrior = FIGHTING_STYLE_BY_ID.warrior
    const c = newCharacter()
    Object.assign(c.skills, {
      offense: 2,
      defense: 2,
      intimidate: 1,
      acrobatics: 3,
      brawn: 3,
      medicine: 1,
    })
    const t1 = warrior.talents.find(t => t.tier === 1)!
    const t2 = warrior.talents.filter(t => t.tier === 2)
    const t3 = warrior.talents.find(t => t.tier === 3)!
    expect(talentAvailable(c, warrior, t1).ok).toBe(false) // needs Perception 1
    c.skills.perception = 1
    expect(talentAvailable(c, warrior, t1).ok).toBe(true)
    expect(talentAvailable(c, warrior, t2[0]).ok).toBe(false)
    c.talents.push({ styleId: 'warrior', talentId: t1.id })
    expect(talentAvailable(c, warrior, t2[0]).ok).toBe(true)
    expect(talentAvailable(c, warrior, t3).ok).toBe(false)
    for (const t of t2.slice(0, 4)) c.talents.push({ styleId: 'warrior', talentId: t.id })
    expect(talentAvailable(c, warrior, t3).ok).toBe(true)
  })
  it('lists each style’s Tier 1 choices and resource', () => {
    expect(FIGHTING_STYLE_BY_ID.warrior.specializations.map(s => s.name)).toEqual([
      'Rogue',
      'Fighter',
      'Champion',
    ])
    expect(FIGHTING_STYLE_BY_ID.nomad.resource).toBe('FP')
    expect(FIGHTING_STYLE_BY_ID.abyssalist.resource).toBe('Resolve')
  })
  it('has data for all 12 styles', () => {
    expect(Object.keys(FIGHTING_STYLE_BY_ID)).toHaveLength(12)
    for (const s of Object.values(FIGHTING_STYLE_BY_ID)) {
      expect(s.talents.length).toBeGreaterThanOrEqual(15)
      expect(s.talents.filter(t => t.tier === 1)).toHaveLength(1)
      expect(s.talents.filter(t => t.tier === 3)).toHaveLength(1)
    }
  })
})

describe('import / export', () => {
  it('round-trips a character with a fresh id', () => {
    const c = newCharacter('Ada')
    c.skills.arcana = 3
    const [back] = importCharacters(exportCharacter(c))
    expect(back.name).toBe('Ada')
    expect(back.skills.arcana).toBe(3)
    expect(back.id).not.toBe(c.id)
  })
  it('fills in missing fields', () => {
    const c = normalizeCharacter({ name: 'Old', skills: { offense: 2 } })
    expect(c.skills.defense).toBe(0)
    expect(c.skills.offense).toBe(2)
    expect(c.current.statuses).toEqual({})
  })
  it('migrates a Beta 3 (schema 2) save', () => {
    const c = normalizeCharacter({
      schema: 2,
      name: 'Old',
      spToSilver: 2,
      coreFrom: { stamina: 'dwarf' },
      overrides: { stamina: 40, ap: 6, dodge: 3 },
      trackers: { ap: true, dicePool: false },
      rolls: { 'stamina:ancestry': { dice: '2D6', total: 8 } },
      current: { stamina: 12, dodge: 2, ap: 3, dicePool: [6, 8] },
    })
    expect(c.schema).toBe(3)
    expect(c.current.resolve).toBe(12)
    expect(c.current.stamina).toBeNull()
    expect(c.current.fp).toBe(3)
    expect(c.current.influence).toEqual([6, 8])
    expect(c.overrides).toEqual({ resolve: 40, fp: 6 })
    expect(c.trackers).toEqual({ fp: true, influence: false })
    expect(c.coreFrom).toEqual({ resolve: 'dwarf' })
    expect(c.rolls['resolve:ancestry']?.total).toBe(8)
    expect('spToSilver' in c).toBe(false)
    expect(c.sharedStory).toBe(true)
  })
})

describe('meeting-note changes', () => {
  it('mixes core attributes from different ancestries', () => {
    const c = newCharacter()
    c.ancestries = ['dwarf', 'elf']
    c.skills.health = 1
    c.coreFrom = { speed: 'elf', health: 'elf' }
    c.rolls['resolve:ancestry'] = { dice: '2D6', total: 7 }
    c.rolls['resolve:health1'] = { dice: '1D8', total: 8 }
    const s = derivedStats(c)
    expect(s.speed.value).toBe(6) // elf speed
    expect(s.resolve.value).toBe(25 + 7 + 8) // dwarf base Resolve, elf health die
  })
  it('shows speed in feet with spaces in parentheses', () => {
    expect(feet(6)).toBe('30 ft (6)')
  })
  it('lets a player override maximums', () => {
    const c = newCharacter()
    c.ancestries = ['human']
    c.overrides = { resolve: 50, mp: 15 }
    const s = derivedStats(c)
    expect(s.resolve.value).toBe(50)
    expect(s.resolve.overridden).toBe(true)
    expect(s.mp.value).toBe(15)
  })
  it('hides MP/FP unless something grants them, unless toggled', () => {
    const c = newCharacter()
    expect(trackerVisible(c, 'mp', derivedStats(c))).toBe(false)
    c.skills.arcana = 1
    expect(trackerVisible(c, 'mp', derivedStats(c))).toBe(true)
    expect(trackerVisible(c, 'fp', derivedStats(c))).toBe(false)
    c.talents.push({ styleId: 'nomad', talentId: FIGHTING_STYLE_BY_ID.nomad.talents[0].id })
    expect(trackerVisible(c, 'fp', derivedStats(c))).toBe(true)
    c.trackers.fp = false
    expect(trackerVisible(c, 'fp', derivedStats(c))).toBe(false)
  })
  it('logs purchases made while over budget and clears when back under', () => {
    const c = newCharacter()
    c.skills.offense = 5 // 12
    c.skills.defense = 5 // 24
    const before = costItems(c)
    c.skills.brawn = 3 // 30 > 25
    let log = updateBudgetLog([], before, costItems(c), skillPointBudget(c).remaining, 1)
    expect(log).toEqual([{ at: 1, label: 'Brawn rank 3', sp: 6 }])
    const mid = costItems(c)
    c.skills.brawn = 0
    log = updateBudgetLog(log, mid, costItems(c), skillPointBudget(c).remaining)
    expect(log).toEqual([])
  })
  it('spends Skill Points the Well Rounded way without overspending', () => {
    const c = newCharacter()
    const steps = randomSkills(c)
    expect(steps.length).toBeGreaterThan(0)
    expect(skillPointBudget(c).remaining).toBeGreaterThanOrEqual(0)
    for (const id of ['offense', 'defense', 'health', 'bluff', 'charm', 'intimidate', 'negotiate'])
      expect(c.skills[id as 'offense']).toBeGreaterThanOrEqual(1)
  })
  it('names custom backgrounds', () => {
    const c = newCharacter()
    c.customBackgrounds.push({ id: 'x', name: 'Smuggler', text: 'Knows the back roads.' })
    c.backgrounds = ['custom:x']
    expect(backgroundName(c, 'custom:x')).toBe('Smuggler')
    expect(randomBackground(c)).toBeTruthy()
    expect(randomAncestry(c)).toBeTruthy()
  })
  it('starts wealth at 300 silver', () => {
    expect(startingWealth(newCharacter(), 0).lines[0].value).toBe(300)
  })
})
