import { reactive } from 'vue'
import {
  rollDice,
  skillCheck,
  type CheckOptions,
  type CheckResult,
  type RollResult,
} from '@/rules/dice'

export interface LogEntry {
  id: number
  at: number
  label: string
  check?: CheckResult
  roll?: RollResult
}

const state = reactive({
  log: [] as LogEntry[],
  last: null as LogEntry | null,
  show: false,
})
let next = 1

function push(entry: Omit<LogEntry, 'id' | 'at'>) {
  const e = { ...entry, id: next++, at: Date.now() }
  state.log.unshift(e)
  state.log.splice(50)
  state.last = e
  state.show = true
  return e
}

export function useRoller() {
  return {
    state,
    check(label: string, opts: CheckOptions) {
      return push({ label, check: skillCheck(opts) })
    },
    roll(label: string, expr: string) {
      return push({ label, roll: rollDice(expr) })
    },
    clear() {
      state.log.splice(0)
      state.last = null
    },
  }
}

export function describeCheck(r: CheckResult): string {
  const dice = r.rolls.length > 1 ? `[${r.rolls.join(', ')}] keep ${r.kept}` : `${r.kept}`
  const bonus = r.bonus ? ` ${r.bonus > 0 ? '+' : '−'} ${Math.abs(r.bonus)}` : ''
  return `D${r.die}: ${dice}${bonus} = ${r.total}`
}

export function successLabel(r: CheckResult): string {
  if (r.naturalOne) return 'Natural 1: failure (−1 success)'
  const s = `${r.successes} success${r.successes === 1 ? '' : 'es'}`
  return r.critical ? `${s} · Critical Hit!` : s
}
