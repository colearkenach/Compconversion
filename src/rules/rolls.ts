import type { Character } from './character'
import { diceAverage } from './dice'

export interface DiceSource {
  /** Key into character.rolls. */
  key: string
  label: string
  dice: string
  /** Stored total, or the average when not rolled yet. */
  value: number
  rolled: boolean
}

export function diceSource(c: Character, key: string, label: string, dice: string): DiceSource {
  const stored = c.rolls[key]
  const rolled = !!stored && stored.dice === dice
  return { key, label, dice, value: rolled ? stored.total : diceAverage(dice), rolled }
}
