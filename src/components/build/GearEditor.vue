<script setup lang="ts">
  import { computed, ref } from 'vue'
  import {
    ADVENTURING_GEAR,
    ARMOR,
    CONSUMABLES,
    GEAR_KITS,
    GUNS,
    MELEE_WEAPONS,
    MOUNTS,
    RANGED_WEAPONS,
    SHIELDS,
  } from '@/data'
  import type { Character, WeaponKind } from '@/rules/character'
  import { canUseArmor, canUseGun, canUseShield, canUseWeaponTier } from '@/rules/requirements'
  import { derivedStats } from '@/rules/stats'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const stats = computed(() => derivedStats(c.value))

  const armorItems = computed(() =>
    ARMOR.map(a => ({
      ...a,
      title: `${a.name} (${a.type})`,
      subtitle: `DO ${a.dodge} · AR ${a.armor} · SP ${a.speed >= 0 ? '+' : ''}${a.speed}${a.property ? ' · ' + a.property : ''}${a.cost ? ` · ${a.cost}s` : ''}`,
      props: { disabled: false },
      usable: canUseArmor(c.value, a.type),
    }))
  )
  const shieldItems = computed(() => [
    { id: null, title: 'No shield', subtitle: '', usable: true, type: '' },
    ...SHIELDS.map(s => ({
      ...s,
      title: `${s.name} (${s.type})`,
      subtitle: `DO ${s.dodge} · AR ${s.armor} · SP ${s.speed}${s.property ? ' · ' + s.property : ''} · ${s.cost}s`,
      usable: canUseShield(c.value, s.type),
    })),
  ])

  const weaponKind = ref<WeaponKind>('melee')
  const weaponPick = ref<string | null>(null)
  const weaponOptions = computed(() => {
    if (weaponKind.value === 'melee')
      return MELEE_WEAPONS.map(w => ({
        id: w.id,
        title: w.name,
        subtitle: `${w.tier} ${w.type} · ${w.damage} · crit ${w.crit} · ${w.property || '—'}`,
        usable: canUseWeaponTier(c.value, w.tier),
      }))
    if (weaponKind.value === 'ranged')
      return RANGED_WEAPONS.map(w => ({
        id: w.id,
        title: w.name,
        subtitle: `${w.tier} ${w.type} · ${w.damage} · range ${w.range} · ${w.property || '—'}`,
        usable: canUseWeaponTier(c.value, w.tier),
      }))
    return GUNS.map(g => ({
      id: g.id,
      title: g.name,
      subtitle: `${g.type} · ${g.load} · ${g.damage} · ${g.closeRange}/${g.range} · ${g.property}`,
      usable: canUseGun(c.value, g.type),
    }))
  })

  function addWeapon() {
    if (!weaponPick.value) return
    c.value.weapons.push({ kind: weaponKind.value, id: weaponPick.value })
    weaponPick.value = null
  }

  interface WeaponRow {
    name: string
    detail: string
    usable: boolean
  }

  function weaponRow(kind: WeaponKind, id: string): WeaponRow {
    if (kind === 'melee') {
      const w = MELEE_WEAPONS.find(x => x.id === id)
      if (!w) return { name: id, detail: '', usable: true }
      const base = /Two-Hand/.test(w.property)
        ? stats.value.meleeDamage.twoHand
        : stats.value.meleeDamage.oneHand
      return {
        name: w.name,
        detail: `${base} ${w.damage} · crit ${w.crit} · ${w.type}${w.property ? ' · ' + w.property : ''}`,
        usable: canUseWeaponTier(c.value, w.tier),
      }
    }
    if (kind === 'ranged') {
      const w = RANGED_WEAPONS.find(x => x.id === id)
      if (!w) return { name: id, detail: '', usable: true }
      return {
        name: w.name,
        detail: `${w.damage} · crit ${w.crit} · range ${w.range} · ${w.type}${w.property ? ' · ' + w.property : ''}`,
        usable: canUseWeaponTier(c.value, w.tier),
      }
    }
    const g = GUNS.find(x => x.id === id)
    if (!g) return { name: id, detail: '', usable: true }
    return {
      name: g.name,
      detail: `${g.damage} · ${g.load} · close ${g.closeRange} / range ${g.range} · ${g.property}`,
      usable: canUseGun(c.value, g.type),
    }
  }

  const catalog = computed(() => [
    ...ADVENTURING_GEAR.map(g => ({
      id: g.id,
      title: g.name,
      subtitle: `Adventuring gear · carry ${g.carry} · ${g.costText}`,
      carry: g.carry,
      group: 'gear',
    })),
    ...GEAR_KITS.map(g => ({
      id: g.id,
      title: g.name,
      subtitle: `Kit · ${g.summary}${g.cost ? ` · ${g.cost}s` : ''}`,
      carry: 1,
      group: 'kit',
    })),
    ...CONSUMABLES.map(g => ({
      id: g.id,
      title: g.name,
      subtitle: `${g.type} consumable · ${g.summary}${g.cost ? ` · ${g.cost}s` : ''}`,
      carry: 1,
      group: 'consumable',
    })),
    ...MOUNTS.map(m => ({
      id: m.id,
      title: m.name,
      subtitle: `Mount · ${m.size} · speed ${m.speed} · ${m.properties}`,
      carry: 0,
      group: 'mount',
    })),
  ])
  const itemPick = ref<string | null>(null)
  const customName = ref('')

  function addItem() {
    const it = catalog.value.find(x => x.id === itemPick.value)
    if (it) {
      const existing = c.value.inventory.find(i => i.id === it.id)
      if (existing) existing.qty++
      else c.value.inventory.push({ id: it.id, name: it.title, qty: 1, carry: it.carry })
    }
    itemPick.value = null
  }

  function addCustom() {
    if (!customName.value.trim()) return
    c.value.inventory.push({ name: customName.value.trim(), qty: 1, carry: 1 })
    customName.value = ''
  }
</script>

<template>
  <v-row>
    <v-col
      cols="12"
      lg="6"
    >
      <v-card
        title="Armor & shield"
        class="mb-4"
      >
        <v-card-text>
          <v-select
            v-model="c.armorId"
            :items="armorItems"
            item-value="id"
            item-title="title"
            label="Armor"
            class="mb-3"
          >
            <template #item="{ props: p, item }">
              <v-list-item
                v-bind="p"
                :subtitle="item.raw.subtitle"
                :class="{ 'text-disabled': !item.raw.usable }"
                lines="two"
              >
                <template
                  v-if="!item.raw.usable"
                  #append
                >
                  <v-chip
                    size="x-small"
                    color="warning"
                  >
                    Defense {{ { Light: 1, Medium: 3, Heavy: 5 }[item.raw.type] }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-select>
          <v-select
            v-model="c.shieldId"
            :items="shieldItems"
            item-value="id"
            item-title="title"
            label="Shield"
          >
            <template #item="{ props: p, item }">
              <v-list-item
                v-bind="p"
                :subtitle="item.raw.subtitle"
                :class="{ 'text-disabled': !item.raw.usable }"
                lines="two"
              >
                <template
                  v-if="!item.raw.usable"
                  #append
                >
                  <v-chip
                    size="x-small"
                    color="warning"
                  >
                    Defense {{ item.raw.type === 'Heavy' ? 4 : 2 }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-select>
          <v-alert
            v-if="!canUseArmor(c, armorItems.find(a => a.id === c.armorId)?.type ?? 'N/A')"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            Your Defense rank is too low for this armor.
          </v-alert>
        </v-card-text>
      </v-card>

      <v-card title="Weapons">
        <v-card-text>
          <div class="text-caption text-medium-emphasis mb-2">
            Your melee damage: {{ stats.meleeDamage.oneHand }} one-handed,
            {{ stats.meleeDamage.twoHand }} two-handed (from Offense rank).
          </div>
          <v-list
            density="compact"
            class="mb-2"
          >
            <v-list-item
              v-for="(w, i) in c.weapons"
              :key="i"
              :title="weaponRow(w.kind, w.id).name"
              :subtitle="weaponRow(w.kind, w.id).detail"
              lines="two"
            >
              <template #prepend>
                <v-icon
                  :icon="
                    w.kind === 'gun'
                      ? 'mdi-pistol'
                      : w.kind === 'ranged'
                        ? 'mdi-bow-arrow'
                        : 'mdi-sword'
                  "
                />
              </template>
              <template #append>
                <v-chip
                  v-if="!weaponRow(w.kind, w.id).usable"
                  size="x-small"
                  color="warning"
                  class="mr-1"
                >
                  rank too low
                </v-chip>
                <v-btn
                  icon="mdi-close"
                  size="small"
                  variant="text"
                  aria-label="Remove weapon"
                  @click="c.weapons.splice(i, 1)"
                />
              </template>
            </v-list-item>
            <v-list-item
              v-if="!c.weapons.length"
              title="No weapons"
              subtitle="Fists deal your base damage +0 Crushing."
            />
          </v-list>
          <div class="d-flex flex-wrap gap-2 align-center">
            <v-btn-toggle
              v-model="weaponKind"
              mandatory
              density="compact"
              variant="outlined"
              divided
            >
              <v-btn value="melee">Melee</v-btn>
              <v-btn value="ranged">Ranged</v-btn>
              <v-btn value="gun">Guns</v-btn>
            </v-btn-toggle>
            <v-autocomplete
              v-model="weaponPick"
              :items="weaponOptions"
              item-value="id"
              item-title="title"
              label="Add weapon"
              style="min-width: 220px"
              class="flex-grow-1"
            >
              <template #item="{ props: p, item }">
                <v-list-item
                  v-bind="p"
                  :subtitle="item.raw.subtitle"
                  :class="{ 'text-disabled': !item.raw.usable }"
                  lines="two"
                />
              </template>
            </v-autocomplete>
            <v-btn
              color="primary"
              :disabled="!weaponPick"
              @click="addWeapon"
            >
              Add
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-col>

    <v-col
      cols="12"
      lg="6"
    >
      <v-card
        title="Inventory"
        :subtitle="`Carrying ${stats.carried.value} / ${stats.carry.value}`"
        class="mb-4"
      >
        <v-card-text>
          <v-alert
            v-if="stats.carried.value > stats.carry.value"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-2"
          >
            Over your carry load: you are Slow{{
              stats.carried.value > stats.carry.value * 2 ? ' and Immobile' : ''
            }}.
          </v-alert>
          <v-table
            density="compact"
            class="mb-3"
          >
            <thead>
              <tr>
                <th>Item</th>
                <th style="width: 80px">Qty</th>
                <th style="width: 80px">Carry</th>
                <th style="width: 40px"></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(it, i) in c.inventory"
                :key="i"
              >
                <td>
                  <v-text-field
                    v-model="it.name"
                    density="compact"
                    variant="plain"
                  />
                </td>
                <td>
                  <v-text-field
                    v-model.number="it.qty"
                    type="number"
                    min="0"
                    density="compact"
                    variant="plain"
                  />
                </td>
                <td>
                  <v-text-field
                    v-model.number="it.carry"
                    type="number"
                    min="0"
                    density="compact"
                    variant="plain"
                  />
                </td>
                <td>
                  <v-btn
                    icon="mdi-close"
                    size="x-small"
                    variant="text"
                    aria-label="Remove item"
                    @click="c.inventory.splice(i, 1)"
                  />
                </td>
              </tr>
            </tbody>
          </v-table>
          <div class="d-flex gap-2 align-center mb-2">
            <v-autocomplete
              v-model="itemPick"
              :items="catalog"
              item-value="id"
              item-title="title"
              label="Add from the equipment lists"
              class="flex-grow-1"
            >
              <template #item="{ props: p, item }">
                <v-list-item
                  v-bind="p"
                  :subtitle="item.raw.subtitle"
                  lines="two"
                />
              </template>
            </v-autocomplete>
            <v-btn
              color="primary"
              :disabled="!itemPick"
              @click="addItem"
            >
              Add
            </v-btn>
          </div>
          <div class="d-flex gap-2 align-center">
            <v-text-field
              v-model="customName"
              label="Custom item"
              class="flex-grow-1"
              @keydown.enter="addCustom"
            />
            <v-btn
              variant="tonal"
              :disabled="!customName"
              @click="addCustom"
            >
              Add
            </v-btn>
          </div>
        </v-card-text>
      </v-card>

      <v-card
        title="Coins"
        subtitle="12 copper = 1 silver · 100 silver = 1 gold"
      >
        <v-card-text class="d-flex gap-2">
          <v-text-field
            v-model.number="c.coins.gold"
            type="number"
            label="Gold"
          />
          <v-text-field
            v-model.number="c.coins.silver"
            type="number"
            label="Silver"
          />
          <v-text-field
            v-model.number="c.coins.copper"
            type="number"
            label="Copper"
          />
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
