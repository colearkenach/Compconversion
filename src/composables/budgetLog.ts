import { watch, type Ref } from 'vue'
import type { Character } from '@/rules/character'
import { costItems, skillPointBudget, updateBudgetLog } from '@/rules/budget'

/** Record what the player buys while over the Skill Point budget (see BudgetBar). */
export function useBudgetLog(character: Ref<Character | undefined>) {
  let before = character.value ? costItems(character.value) : {}
  watch(
    () => (character.value ? JSON.stringify(costItems(character.value)) : ''),
    () => {
      const c = character.value
      if (!c) return
      const after = costItems(c)
      const next = updateBudgetLog(c.budgetLog ?? [], before, after, skillPointBudget(c).remaining)
      if (JSON.stringify(next) !== JSON.stringify(c.budgetLog)) c.budgetLog = next
      before = after
    }
  )
  watch(
    () => character.value?.id,
    () => (before = character.value ? costItems(character.value) : {})
  )
}
