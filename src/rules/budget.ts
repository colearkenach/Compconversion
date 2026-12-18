import { ANCESTRY_BY_ID, ANCESTRY_RULES } from '@/data/ancestries'
import { BACKGROUND_RULES, LANGUAGE_COST } from '@/data/origins'
import { LEVEL_TABLE } from '@/data/rules'
import { DEVELOPMENTS, MAGIC_ITEMS } from '@/data'
import { FIGHTING_STYLE_BY_ID } from '@/data/fightingStyles'
import type { Character } from './character'
import { gunsCost, rankCost } from './skills'

export interface BudgetLine {
  label: string
  value: number
}

/** Skill Points earned by `level` (1-12): 25, 30, 35, 40, 48 ... 120. */
export function levelSkillPoints(level: number): number {
  return LEVEL_TABLE.slice(0, Math.min(12, Math.max(1, level))).reduce((a, b) => a + b, 0)
}

export function freeLanguageSlots(c: Character): number {
  let n = 0
  for (const id of c.ancestries) n += ANCESTRY_BY_ID[id]?.languageChoices ?? 0
  n += c.backgrounds.filter(b => b === 'translator').length * 3
  return n
}

export function fixedLanguages(c: Character): string[] {
  return [...new Set(c.ancestries.flatMap(id => ANCESTRY_BY_ID[id]?.languages ?? []))]
}

export function knownLanguages(c: Character): string[] {
  return [...new Set([...fixedLanguages(c), ...c.languages])]
}

export function boughtLanguages(c: Character): number {
  const extra = c.languages.filter(l => !fixedLanguages(c).includes(l))
  return Math.max(0, extra.length - freeLanguageSlots(c))
}

export function attuneCost(c: Character, attune: number | null): number {
  if (attune == null) return 0
  const remnantArcane =
    c.ancestries.includes('remnant') && c.ancestryChoices['remnant.core'] === 'arcane'
  return remnantArcane ? Math.max(1, attune - 1) : attune
}

export function earnedSkillPoints(c: Character): BudgetLine[] {
  const lines: BudgetLine[] = [{ label: `Level ${c.level}`, value: levelSkillPoints(c.level) }]
  for (const id of c.ancestries) {
    const sp = ANCESTRY_BY_ID[id]?.skillPoints
    if (sp) lines.push({ label: `${ANCESTRY_BY_ID[id].name} ancestry`, value: sp })
  }
  const perf = c.backgrounds.filter(b => b === 'perfectionist').length
  if (perf) lines.push({ label: 'Perfectionist', value: 3 * perf })
  return lines
}

export function spentSkillPoints(c: Character): BudgetLine[] {
  const lines: BudgetLine[] = []
  const skills = Object.entries(c.skills)
    .filter(([id]) => id !== 'guns' && id !== 'perform')
    .reduce((s, [, r]) => s + rankCost(r), 0)
  if (skills) lines.push({ label: 'Skill ranks', value: skills })
  const guns = gunsCost(c)
  if (guns) lines.push({ label: 'Guns ranks', value: guns })
  const perform = c.performs.reduce((s, p) => s + rankCost(p.rank), 0)
  if (perform) lines.push({ label: 'Perform ranks', value: perform })
  const extraBg = Math.max(0, c.backgrounds.length - 1)
  if (extraBg)
    lines.push({
      label: `Extra backgrounds (${extraBg})`,
      value: extraBg * BACKGROUND_RULES.extraBackgroundCost,
    })
  const extraAnc = Math.max(0, c.ancestries.length - 1)
  if (extraAnc)
    lines.push({
      label: `Unique Ancestry (${extraAnc})`,
      value: extraAnc * ANCESTRY_RULES.extraAncestryCost,
    })
  const langs = boughtLanguages(c)
  if (langs) lines.push({ label: `Languages (${langs})`, value: langs * LANGUAGE_COST })
  const dev = c.developments.reduce(
    (s, id) => s + (DEVELOPMENTS.find(d => d.id === id)?.cost ?? 0),
    0
  )
  if (dev) lines.push({ label: 'Developments', value: dev })
  const talents = c.talents.reduce((s, t) => {
    const talent = FIGHTING_STYLE_BY_ID[t.styleId]?.talents.find(x => x.id === t.talentId)
    return s + (talent?.cost ?? 0)
  }, 0)
  if (talents) lines.push({ label: 'Fighting style talents', value: talents })
  const attune = c.magicItems
    .filter(m => m.attuned)
    .reduce((s, m) => s + attuneCost(c, MAGIC_ITEMS.find(x => x.id === m.id)?.attune ?? null), 0)
  if (attune) lines.push({ label: 'Magic item attunement', value: attune })
  if (c.spToSilver) lines.push({ label: 'Converted to silver', value: c.spToSilver })
  return lines
}

export interface Budget {
  earned: number
  spent: number
  remaining: number
  earnedLines: BudgetLine[]
  spentLines: BudgetLine[]
}

export function skillPointBudget(c: Character): Budget {
  const earnedLines = earnedSkillPoints(c)
  const spentLines = spentSkillPoints(c)
  const earned = earnedLines.reduce((s, l) => s + l.value, 0)
  const spent = spentLines.reduce((s, l) => s + l.value, 0)
  return { earned, spent, remaining: earned - spent, earnedLines, spentLines }
}
