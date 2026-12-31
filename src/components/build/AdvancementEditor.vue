<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { DEVELOPMENTS, FIGHTING_STYLES, MAGIC_ITEMS, TECH_ITEMS } from '@/data'
  import type { Talent } from '@/data/types'
  import type { Character } from '@/rules/character'
  import { attuneCost } from '@/rules/budget'
  import { styleRequirementStatus, talentAvailable, talentsOwnedIn } from '@/rules/requirements'
  import { derivedStats } from '@/rules/stats'
  import RichText from '@/components/RichText.vue'

  const props = defineProps<{ character: Character }>()
  const c = computed(() => props.character)
  const tab = ref('styles')
  const styleId = ref(c.value.talents[0]?.styleId ?? 'warrior')
  const style = computed(() => FIGHTING_STYLES.find(s => s.id === styleId.value)!)
  const reqs = computed(() => styleRequirementStatus(c.value, style.value))
  const openTalent = ref<Talent | null>(null)

  const tiers = computed(() => {
    const groups = new Map<string, Talent[]>()
    for (const t of style.value.talents) {
      const k = t.tier == null ? '?' : String(t.tier)
      groups.set(k, [...(groups.get(k) ?? []), t])
    }
    return [...groups.entries()].sort(([a], [b]) =>
      a === '?' ? 1 : b === '?' ? -1 : Number(a) - Number(b)
    )
  })

  const owned = (t: Talent) =>
    c.value.talents.some(x => x.styleId === style.value.id && x.talentId === t.id)

  function toggleTalent(t: Talent) {
    const i = c.value.talents.findIndex(x => x.styleId === style.value.id && x.talentId === t.id)
    if (i >= 0) c.value.talents.splice(i, 1)
    else c.value.talents.push({ styleId: style.value.id, talentId: t.id })
  }

  const devSearch = ref('')
  const devCategory = ref<string | null>(null)
  const devCategories = [...new Set(DEVELOPMENTS.map(d => d.category))]
  const devs = computed(() =>
    DEVELOPMENTS.filter(
      d =>
        (!devCategory.value || d.category === devCategory.value) &&
        (!devSearch.value ||
          `${d.name} ${d.description}`.toLowerCase().includes(devSearch.value.toLowerCase()))
    )
  )
  function toggleDev(id: string) {
    const i = c.value.developments.indexOf(id)
    if (i >= 0) c.value.developments.splice(i, 1)
    else c.value.developments.push(id)
  }

  const magicPick = ref<string | null>(null)
  const techPick = ref<string | null>(null)
  const stats = computed(() => derivedStats(c.value))
  const magicItem = (id: string) => MAGIC_ITEMS.find(m => m.id === id)
  const techItem = (id: string) => TECH_ITEMS.find(m => m.id === id)

  function addMagic() {
    if (magicPick.value) c.value.magicItems.push({ id: magicPick.value, attuned: false })
    magicPick.value = null
  }
  function addTech() {
    if (techPick.value) c.value.techItems.push(techPick.value)
    techPick.value = null
  }

  const TIER_LABELS: Record<string, string> = {
    '1': 'Tier 1 · core talent, needs the skill ranks above',
    '2': 'Tier 2 · needs the Tier 1 talent',
    '3': 'Tier 3 · needs four Tier 2 talents',
    '?': 'Tier unknown',
  }
</script>

<template>
  <div>
    <v-tabs
      v-model="tab"
      color="primary"
      class="mb-4"
    >
      <v-tab value="styles">Fighting styles</v-tab>
      <v-tab value="developments">Developments ({{ c.developments.length }})</v-tab>
      <v-tab value="magic">Magic items ({{ c.magicItems.length }})</v-tab>
      <v-tab value="tech">Tech items ({{ c.techItems.length }})</v-tab>
    </v-tabs>

    <v-window v-model="tab">
      <v-window-item value="styles">
        <div class="d-flex flex-wrap gap-2 mb-4">
          <v-chip
            v-for="s in FIGHTING_STYLES"
            :key="s.id"
            :color="s.id === styleId ? 'primary' : undefined"
            :variant="s.id === styleId ? 'flat' : 'outlined'"
            @click="styleId = s.id"
          >
            {{ s.name }}
            <span
              v-if="talentsOwnedIn(c, s.id)"
              class="ml-1"
            >
              ({{ talentsOwnedIn(c, s.id) }})
            </span>
          </v-chip>
        </div>
        <v-card class="mb-4">
          <v-card-item
            :title="style.name"
            :subtitle="`${style.tagline} · uses ${style.resource}`"
          />
          <v-card-text>
            <p class="mb-2">{{ style.summary }}</p>
            <p
              v-if="style.resourceNote"
              class="text-body-2 mb-2"
            >
              {{ style.resourceNote }}
            </p>
            <div class="text-subtitle-2 mb-1">Requirements</div>
            <div class="d-flex flex-wrap gap-2 mb-2">
              <v-chip
                v-for="r in reqs"
                :key="r.label"
                size="small"
                :color="r.met ? 'success' : 'error'"
                :prepend-icon="r.met ? 'mdi-check' : 'mdi-close'"
              >
                {{ r.label }}
              </v-chip>
            </div>
            <v-alert
              v-if="style.specialRequirements"
              type="info"
              variant="tonal"
              density="compact"
              class="mb-2"
            >
              {{ style.specialRequirements }}
            </v-alert>
            <div
              v-if="style.specializations.length"
              class="text-subtitle-2 mt-3 mb-1"
            >
              Tier 1 choice (pick one)
            </div>
            <ul
              v-if="style.specializations.length"
              class="pl-4"
            >
              <li
                v-for="sp in style.specializations"
                :key="sp.name"
              >
                <strong>{{ sp.name }}:</strong>
                {{ sp.text }}
              </li>
            </ul>
          </v-card-text>
        </v-card>
        <v-alert
          v-if="tiers.some(([k]) => k === '?')"
          type="warning"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          The rulebook draws this talent tree as artwork, so tiers could not be read automatically.
          Check tiers with the book (p. {{ style.page }}).
        </v-alert>
        <div
          v-for="[tier, talents] in tiers"
          :key="tier"
          class="mb-4"
        >
          <div class="text-overline">{{ TIER_LABELS[tier] ?? `Tier ${tier}` }}</div>
          <v-row dense>
            <v-col
              v-for="t in talents"
              :key="t.id"
              cols="12"
              md="6"
              xl="4"
            >
              <v-card
                :variant="owned(t) ? 'flat' : 'outlined'"
                :class="{ 'selected-card': owned(t) }"
                height="100%"
              >
                <v-card-item
                  :title="t.name"
                  :subtitle="`${t.cost} SP${t.links ? ' · links: ' + t.links : ''}`"
                >
                  <template #append>
                    <v-btn
                      size="small"
                      :color="owned(t) ? 'success' : 'primary'"
                      :variant="owned(t) ? 'flat' : 'tonal'"
                      :disabled="!owned(t) && !talentAvailable(c, style, t).ok"
                      :title="
                        owned(t)
                          ? 'Remove'
                          : (talentAvailable(c, style, t).reason ?? 'Take this talent')
                      "
                      @click="toggleTalent(t)"
                    >
                      {{ owned(t) ? 'Taken' : 'Take' }}
                    </v-btn>
                  </template>
                </v-card-item>
                <v-card-text class="pt-0">
                  <div
                    v-if="!owned(t) && !talentAvailable(c, style, t).ok"
                    class="text-caption text-warning mb-1"
                  >
                    {{ talentAvailable(c, style, t).reason }}
                  </div>
                  <v-btn
                    size="small"
                    variant="text"
                    class="px-0"
                    @click="openTalent = t"
                  >
                    Details
                  </v-btn>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </div>
      </v-window-item>

      <v-window-item value="developments">
        <div class="d-flex flex-wrap gap-2 mb-4">
          <v-text-field
            v-model="devSearch"
            label="Search developments"
            prepend-inner-icon="mdi-magnify"
            clearable
            style="max-width: 360px"
          />
          <v-select
            v-model="devCategory"
            :items="devCategories"
            label="Category"
            clearable
            style="max-width: 260px"
          />
        </div>
        <v-expansion-panels variant="accordion">
          <v-expansion-panel
            v-for="d in devs"
            :key="d.id"
          >
            <v-expansion-panel-title>
              <v-icon
                :icon="c.developments.includes(d.id) ? 'mdi-check-circle' : 'mdi-circle-outline'"
                :color="c.developments.includes(d.id) ? 'success' : undefined"
                class="mr-3"
              />
              <div>
                <div>{{ d.name }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ d.category }} · {{ d.cost }} SP{{
                    d.requires && d.requires !== '-' ? ' · requires ' + d.requires : ''
                  }}
                </div>
              </div>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <RichText :text="d.description" />
              <v-btn
                class="mt-2"
                :color="c.developments.includes(d.id) ? undefined : 'primary'"
                variant="tonal"
                @click="toggleDev(d.id)"
              >
                {{ c.developments.includes(d.id) ? 'Remove' : `Take for ${d.cost} SP` }}
              </v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-window-item>

      <v-window-item value="magic">
        <p class="text-body-2 text-medium-emphasis mb-3">
          Magic items are found or rewarded on adventures. Study takes (Attune × 2) Arcana
          successes. Attuning costs the item’s Attune value in Skill Points.
        </p>
        <div class="d-flex gap-2 align-center mb-4">
          <v-autocomplete
            v-model="magicPick"
            :items="MAGIC_ITEMS"
            item-value="id"
            item-title="name"
            label="Add a magic item"
            class="flex-grow-1"
          >
            <template #item="{ props: p, item }">
              <v-list-item
                v-bind="p"
                :subtitle="`${item.raw.slot}${item.raw.attune != null ? ' · Attune ' + item.raw.attune : ''}`"
              />
            </template>
          </v-autocomplete>
          <v-btn
            color="primary"
            :disabled="!magicPick"
            @click="addMagic"
          >
            Add
          </v-btn>
        </div>
        <v-expansion-panels>
          <v-expansion-panel
            v-for="(m, i) in c.magicItems"
            :key="i"
          >
            <v-expansion-panel-title>
              {{ magicItem(m.id)?.name ?? m.id }}
              <span class="text-caption text-medium-emphasis ml-2">
                {{ magicItem(m.id)?.slot }}
              </span>
              <v-chip
                v-if="m.attuned"
                size="x-small"
                color="primary"
                class="ml-2"
              >
                Attuned
              </v-chip>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <p class="font-italic text-medium-emphasis mb-2">{{ magicItem(m.id)?.flavor }}</p>
              <RichText :text="magicItem(m.id)?.description ?? ''" />
              <div class="d-flex gap-2 mt-2">
                <v-switch
                  v-if="magicItem(m.id)?.attune != null"
                  v-model="m.attuned"
                  color="primary"
                  :label="`Attuned (${attuneCost(c, magicItem(m.id)?.attune ?? null)} SP)`"
                  hide-details
                  density="compact"
                />
                <v-spacer />
                <v-btn
                  variant="text"
                  color="error"
                  @click="c.magicItems.splice(i, 1)"
                >
                  Remove
                </v-btn>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-window-item>

      <v-window-item value="tech">
        <v-alert
          :type="stats.techUsed > stats.techCapacity ? 'warning' : 'info'"
          variant="tonal"
          density="compact"
          class="mb-3"
        >
          Tech Level in use: {{ stats.techUsed }} / {{ stats.techCapacity }} (Technology rank × 2).
          Study takes (Tech Level × 2) Technology successes.
        </v-alert>
        <div class="d-flex gap-2 align-center mb-4">
          <v-autocomplete
            v-model="techPick"
            :items="TECH_ITEMS"
            item-value="id"
            item-title="name"
            label="Add a tech item"
            class="flex-grow-1"
          >
            <template #item="{ props: p, item }">
              <v-list-item
                v-bind="p"
                :subtitle="`${item.raw.slot} · Tech Level ${item.raw.techLevel}`"
              />
            </template>
          </v-autocomplete>
          <v-btn
            color="primary"
            :disabled="!techPick"
            @click="addTech"
          >
            Add
          </v-btn>
        </div>
        <v-expansion-panels>
          <v-expansion-panel
            v-for="(id, i) in c.techItems"
            :key="i"
          >
            <v-expansion-panel-title>
              {{ techItem(id)?.name ?? id }}
              <span class="text-caption text-medium-emphasis ml-2">
                {{ techItem(id)?.slot }} · TL {{ techItem(id)?.techLevel }}
              </span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <p class="font-italic text-medium-emphasis mb-2">{{ techItem(id)?.flavor }}</p>
              <RichText :text="techItem(id)?.description ?? ''" />
              <v-btn
                variant="text"
                color="error"
                class="mt-2"
                @click="c.techItems.splice(i, 1)"
              >
                Remove
              </v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-window-item>
    </v-window>

    <v-dialog
      :model-value="!!openTalent"
      max-width="680"
      scrollable
      @update:model-value="openTalent = null"
    >
      <v-card
        v-if="openTalent"
        :title="openTalent.name"
        :subtitle="`${style.name} · ${openTalent.cost} SP · Tier ${openTalent.tier ?? '?'}`"
      >
        <v-card-text>
          <div
            v-if="openTalent.requires"
            class="text-caption mb-2"
          >
            Requires: {{ openTalent.requires }}
          </div>
          <div
            v-if="openTalent.links"
            class="text-caption mb-2"
          >
            Linked talents: {{ openTalent.links }}
          </div>
          <RichText :text="openTalent.description" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="openTalent = null">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
