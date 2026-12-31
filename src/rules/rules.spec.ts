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
    c.languages = ['Dwarven', 'Gnomish', 'Abyssal', 'Fey'] // 3 free (human 2 + elf 1) -> 1 bought = 2
    c.spToSilver = 1
    const b = skillPointBudget(c)
    expect(b.earned).toBe(28) // 25 + human 3
    // 6 + 3 + 3 + backgrounds 2x3 + ancestry 5 + languages 2 + 1
    expect(b.spent).toBe(26)
    expect(b.remaining).toBe(2)
  })
})

describe('derived stats', () => {
  it('computes a dwarf in chain with a heavy shield', () => {
    const c = newCharacter()
    c.ancestries = ['dwarf']
    c.skills.health = 2
    c.skills.defense = 4
    c.skills.arcana = 1
    c.skills.brawn = 2
    c.armorId = 'chain'
    c.shieldId = 'tower'
    c.backgrounds = ['bodyguard']
    c.rolls['stamina:ancestry'] = { dice: '2D6', total: 9 }
    const s = derivedStats(c)
    // 25 + 9 (rolled) + 2 x avg(2D4)=5 + chain 12
    expect(s.stamina.value).toBe(25 + 9 + 5 + 5 + 12)
    expect(s.stamina.dice.filter(d => d.rolled)).toHaveLength(1)
    // Speed 4 + tower -2 -> 2, but dwarf minimum 4
    expect(s.speed.value).toBe(4)
    expect(s.dodge.value).toBe(0) // chain 3 + tower -3
    expect(s.armor.value).toBe(4 + 3 + 1)
    expect(s.mp.value).toBe(10)
    expect(s.carry.value).toBe(14)
  })
  it('ignores a stored roll when the dice changed', () => {
    const c = newCharacter()
    c.ancestries = ['elf']
    c.rolls['stamina:ancestry'] = { dice: '1D8', total: 8 }
    expect(derivedStats(c).stamina.value).toBe(20 + 7)
  })
  it('applies ancestry choices', () => {
    const c = newCharacter()
    c.ancestries = ['colossus', 'gnome']
    c.ancestryChoices = { 'colossus.build': 'stonekin', 'gnome.gift': 'mp' }
    const s = derivedStats(c)
    expect(s.speed.value).toBe(4)
    expect(s.armor.value).toBe(1)
    expect(s.mp.value).toBe(10)
    expect(s.size).toBe('Large')
  })
  it('gives skill bonuses with background modifiers', () => {
    const c = newCharacter()
    c.skills.history = 4
    c.skills.stealth = 1
    c.backgrounds = ['archaeologist', 'shopkeeper', 'perfectionist']
    expect(skillBonus(c, 'history')).toMatchObject({ bonus: 4, dice: 2 })
    expect(skillBonus(c, 'stealth').bonus).toBe(1 - 1 - 1)
    c.guns = { pistol: true, rifle: true, shotgun: true, mastery: true }
    expect(skillBonus(c, 'guns')).toMatchObject({ bonus: 0, dice: 2 })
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
    // 300 + 1D6x10 avg 30 + 200 + 250 + 1000
    expect(w.total).toBe(300 + 30 + 200 + 250 + 1000)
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
    Object.assign(c.skills, { offense: 2, defense: 2, health: 2, negotiate: 2, perception: 2 })
    c.performs = [{ id: 'a', name: 'Sing', rank: 3 }]
    expect(meetsStyle(c, crusader)).toBe(false)
    c.performs.push({ id: 'b', name: 'Religion', rank: 3 })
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
    c.performs = [{ id: 'b', name: 'Religion', rank: 3 }]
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
    const t0 = warrior.talents.find(t => t.tier === 0)!
    const t1 = warrior.talents.find(t => t.tier === 1)!
    expect(talentAvailable(c, warrior, t0).ok).toBe(true)
    expect(talentAvailable(c, warrior, t1).ok).toBe(false)
    c.talents.push({ styleId: 'warrior', talentId: t0.id })
    expect(talentAvailable(c, warrior, t1).ok).toBe(true)
  })
  it('has data for all 12 styles', () => {
    expect(Object.keys(FIGHTING_STYLE_BY_ID)).toHaveLength(12)
    for (const s of Object.values(FIGHTING_STYLE_BY_ID))
      expect(s.talents.length).toBeGreaterThan(15)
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
})

describe('meeting-note changes', () => {
  it('mixes core attributes from different ancestries', () => {
    const c = newCharacter()
    c.ancestries = ['dwarf', 'elf']
    c.skills.health = 1
    c.coreFrom = { speed: 'elf', health: 'elf' }
    c.rolls['stamina:ancestry'] = { dice: '2D6', total: 7 }
    c.rolls['stamina:health1'] = { dice: '1D8', total: 8 }
    const s = derivedStats(c)
    expect(s.speed.value).toBe(6) // elf speed
    expect(s.stamina.value).toBe(25 + 7 + 8) // dwarf base stamina, elf health die
  })
  it('shows speed in feet with spaces in parentheses', () => {
    expect(feet(6)).toBe('30 ft (6)')
  })
  it('lets a player override maximums', () => {
    const c = newCharacter()
    c.ancestries = ['human']
    c.overrides = { stamina: 50, mp: 15 }
    const s = derivedStats(c)
    expect(s.stamina.value).toBe(50)
    expect(s.stamina.overridden).toBe(true)
    expect(s.mp.value).toBe(15)
  })
  it('hides MP/AP unless something grants them, unless toggled', () => {
    const c = newCharacter()
    expect(trackerVisible(c, 'mp', derivedStats(c))).toBe(false)
    c.skills.arcana = 1
    expect(trackerVisible(c, 'mp', derivedStats(c))).toBe(true)
    expect(trackerVisible(c, 'ap', derivedStats(c))).toBe(false)
    c.talents.push({ styleId: 'nomad', talentId: FIGHTING_STYLE_BY_ID.nomad.talents[0].id })
    expect(trackerVisible(c, 'ap', derivedStats(c))).toBe(true)
    c.trackers.ap = false
    expect(trackerVisible(c, 'ap', derivedStats(c))).toBe(false)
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
  it('spends Skill Points randomly without overspending', () => {
    const c = newCharacter()
    const steps = randomSkills(c)
    expect(steps.length).toBeGreaterThan(0)
    expect(skillPointBudget(c).remaining).toBeGreaterThanOrEqual(0)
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
