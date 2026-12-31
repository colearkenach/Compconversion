import { ARMOR_DEFENSE_RANK, SHIELD_DEFENSE_RANK, WEAPON_TIER_RANK } from '@/data/equipment'
import type { FightingStyle, RequirementOption, Talent, WeaponTier } from '@/data/types'
import type { Character } from './character'

export function meetsOption(c: Character, o: RequirementOption): boolean {
  switch (o.skill) {
    case 'guns_pistol':
      return c.guns.pistol
    case 'guns_rifle':
      return c.guns.rifle
    case 'guns_shotgun':
      return c.guns.shotgun
    case 'perform':
      return c.performs.some(p => {
        if (p.rank < o.rank) return false
        const name = p.name.trim().toLowerCase()
        if (o.perform && !o.perform.some(n => name.includes(n.toLowerCase()))) return false
        if (o.performExclude?.some(n => name.includes(n.toLowerCase()))) return false
        return true
      })
    default:
      return (c.skills[o.skill] ?? 0) >= o.rank
  }
}

export interface RequirementStatus {
  label: string
  met: boolean
}

export function styleRequirementStatus(c: Character, style: FightingStyle): RequirementStatus[] {
  return style.requirements.map(r => ({
    label: r.anyOf.map(o => o.label).join(' or '),
    met: r.anyOf.some(o => meetsOption(c, o)),
  }))
}

export function meetsStyle(c: Character, style: FightingStyle): boolean {
  return styleRequirementStatus(c, style).every(r => r.met)
}

export function talentsOwnedIn(c: Character, styleId: string): number {
  return c.talents.filter(t => t.styleId === styleId).length
}

/** Talents owned in a style at a given tier. */
export function tierOwned(c: Character, style: FightingStyle, tier: number): number {
  const ids = new Set(style.talents.filter(t => t.tier === tier).map(t => t.id))
  return c.talents.filter(t => t.styleId === style.id && ids.has(t.talentId)).length
}

/**
 * Whether a talent can be bought now. Tier 1 needs the style's skill ranks; Tier 2 needs the
 * Tier 1 talent; Tier 3 needs four Tier 2 talents (Beta 4.2, p. 247).
 */
export function talentAvailable(
  c: Character,
  style: FightingStyle,
  talent: Talent
): { ok: boolean; reason?: string } {
  if (!meetsStyle(c, style)) return { ok: false, reason: 'Style requirements not met' }
  if (c.talents.some(t => t.styleId === style.id && t.talentId === talent.id))
    return { ok: false, reason: 'Already taken' }
  if ((talent.tier ?? 1) >= 2 && tierOwned(c, style, 1) < 1)
    return { ok: false, reason: 'Needs the Tier 1 talent' }
  if (talent.tier === 3 && tierOwned(c, style, 2) < 4)
    return { ok: false, reason: 'Needs four Tier 2 talents' }
  return { ok: true }
}

export function canUseArmor(c: Character, type: string): boolean {
  return (c.skills.defense ?? 0) >= (ARMOR_DEFENSE_RANK[type] ?? 0)
}

export function canUseShield(c: Character, type: string): boolean {
  return (c.skills.defense ?? 0) >= (SHIELD_DEFENSE_RANK[type] ?? 0)
}

export function canUseWeaponTier(c: Character, tier: WeaponTier): boolean {
  return (c.skills.offense ?? 0) >= (WEAPON_TIER_RANK[tier] ?? 0)
}

export function canUseGun(c: Character, type: 'Pistol' | 'Rifle' | 'Shotgun'): boolean {
  return type === 'Pistol' ? c.guns.pistol : type === 'Rifle' ? c.guns.rifle : c.guns.shotgun
}
