// Dice helpers for Inversion: expressions like "2D6", "1D6+1D8", "2D4+4", "-5".

export type Rng = () => number

export interface DiceTerm {
  count: number
  sides: number
}

export interface DiceExpr {
  dice: DiceTerm[]
  flat: number
}

const TERM = /([+-]?)\s*(\d*)\s*[dD]\s*(\d+)|([+-]?)\s*(\d+)/g

export function parseDice(expr: string): DiceExpr {
  const out: DiceExpr = { dice: [], flat: 0 }
  if (!expr) return out
  for (const m of expr.replace(/\s+/g, '').matchAll(TERM)) {
    if (m[3]) {
      const count = (m[2] ? Number(m[2]) : 1) * (m[1] === '-' ? -1 : 1)
      out.dice.push({ count, sides: Number(m[3]) })
    } else if (m[5]) {
      out.flat += Number(m[5]) * (m[4] === '-' ? -1 : 1)
    }
  }
  return out
}

export function formatDice(e: DiceExpr): string {
  const parts = e.dice.filter(d => d.count !== 0).map(d => `${d.count}D${d.sides}`)
  let s = parts.join('+').replace(/\+-/g, '-')
  if (e.flat) s += s ? `${e.flat > 0 ? '+' : ''}${e.flat}` : `${e.flat}`
  return s || '0'
}

/** Multiply the number of dice (and the flat part) by n: "2D4+4" x3 = "6D4+12". */
export function timesDice(expr: string, n: number): string {
  const e = parseDice(expr)
  return formatDice({ dice: e.dice.map(d => ({ ...d, count: d.count * n })), flat: e.flat * n })
}

export function diceMin(expr: string): number {
  const e = parseDice(expr)
  return e.dice.reduce((s, d) => s + (d.count > 0 ? d.count : d.count * d.sides), e.flat)
}

export function diceMax(expr: string): number {
  const e = parseDice(expr)
  return e.dice.reduce((s, d) => s + (d.count > 0 ? d.count * d.sides : d.count), e.flat)
}

/** Average, rounded down (the rulebook always rounds down). */
export function diceAverage(expr: string): number {
  const e = parseDice(expr)
  return Math.floor(e.dice.reduce((s, d) => s + (d.count * (d.sides + 1)) / 2, e.flat))
}

export function rollDie(sides: number, rng: Rng = Math.random): number {
  return Math.floor(rng() * sides) + 1
}

export interface RollResult {
  expr: string
  rolls: number[]
  total: number
}

export function rollDice(expr: string, rng: Rng = Math.random): RollResult {
  const e = parseDice(expr)
  const rolls: number[] = []
  let total = e.flat
  for (const d of e.dice) {
    const sign = d.count < 0 ? -1 : 1
    for (let i = 0; i < Math.abs(d.count); i++) {
      const r = rollDie(d.sides, rng)
      rolls.push(r * sign)
      total += r * sign
    }
  }
  return { expr, rolls, total }
}

/** Successes for a total: every 5 points is 1 success (max 4 on the table, but higher totals keep counting). */
export function successesFor(total: number): number {
  return total < 5 ? 0 : Math.floor(total / 5)
}

export const DIE_SIZES = [4, 6, 8, 10, 12] as const

/** Skill check die after Fatigue: D12 shrinks one size per stack, minimum D4. */
export function checkDie(fatigue = 0): number {
  const idx = Math.max(0, DIE_SIZES.length - 1 - Math.max(0, fatigue))
  return DIE_SIZES[idx]
}

export interface CheckOptions {
  bonus: number
  /** Number of dice rolled, keeping the best (Rank 4 skills and Guns mastery roll 2). */
  dice?: number
  fatigue?: number
  /** Critical Hit threshold for attacks (12 by default, Honed lowers it). */
  critOn?: number
  isAttack?: boolean
}

export interface CheckResult {
  die: number
  rolls: number[]
  kept: number
  bonus: number
  total: number
  successes: number
  naturalOne: boolean
  critical: boolean
}

export function skillCheck(opts: CheckOptions, rng: Rng = Math.random): CheckResult {
  const die = checkDie(opts.fatigue)
  const n = Math.max(1, opts.dice ?? 1)
  const rolls = Array.from({ length: n }, () => rollDie(die, rng))
  const kept = Math.max(...rolls)
  return resolveCheck(kept, rolls, die, opts)
}

/** Resolve a kept die result into total and successes. */
export function resolveCheck(
  kept: number,
  rolls: number[],
  die: number,
  opts: CheckOptions
): CheckResult {
  const total = kept + opts.bonus
  const naturalOne = kept === 1
  const critical = !!opts.isAttack && kept >= (opts.critOn ?? 12) && !naturalOne
  // A natural 1 always fails, and counts as -1 Success.
  const successes = naturalOne ? -1 : successesFor(total)
  return { die, rolls, kept, bonus: opts.bonus, total, successes, naturalOne, critical }
}
