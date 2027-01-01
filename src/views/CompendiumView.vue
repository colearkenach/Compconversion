<script setup lang="ts">
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    ANCESTRIES,
    ANCESTRY_RULES,
    BACKGROUNDS,
    BACKGROUND_RULES,
    COMBAT_ACTIONS,
    COMBAT_RESOURCES,
    COMBAT_RULES,
    CORE_RULES,
    DAMAGE_TYPES,
    DEVELOPMENTS,
    FIGHTING_STYLES,
    FIGHTING_STYLE_RULES,
    LANGUAGES,
    LEVEL_TABLE,
    MAGIC_ITEMS,
    RUMOR_RULES,
    SKILL_CATEGORIES,
    SKILL_RANK_RULES,
    SKILLS,
    STATUS_EFFECTS,
    SUCCESS_TABLE,
    TECH_ITEMS,
  } from '@/data'
  import RichText from '@/components/RichText.vue'
  import EntryList from '@/components/compendium/EntryList.vue'
  import EquipmentSection from '@/components/compendium/EquipmentSection.vue'
  import { levelSkillPoints } from '@/rules/budget'
  import { feet } from '@/rules/stats'

  const props = defineProps<{ section?: string }>()
  const router = useRouter()

  const sections = [
    { id: 'rules', title: 'Core rules', icon: 'mdi-book-open-variant' },
    { id: 'combat', title: 'Combat', icon: 'mdi-sword-cross' },
    { id: 'ancestries', title: 'Ancestries', icon: 'mdi-account-multiple-outline' },
    { id: 'backgrounds', title: 'Backgrounds & rumors', icon: 'mdi-script-text-outline' },
    { id: 'skills', title: 'Skills', icon: 'mdi-star-four-points-outline' },
    { id: 'equipment', title: 'Equipment', icon: 'mdi-shield-sword-outline' },
    { id: 'magic', title: 'Magic items', icon: 'mdi-auto-fix' },
    { id: 'tech', title: 'Tech items', icon: 'mdi-chip' },
    { id: 'developments', title: 'Developments', icon: 'mdi-sprout-outline' },
    { id: 'styles', title: 'Fighting styles', icon: 'mdi-karate' },
  ]
  const current = computed(() =>
    sections.some(s => s.id === props.section) ? props.section! : 'rules'
  )
  const go = (id: string) => router.push({ name: 'compendium', params: { section: id } })

  const uniq = (xs: (string | number | null)[]) =>
    [...new Set(xs.filter(x => x != null).map(String))].sort()
  const magicSlots = uniq(MAGIC_ITEMS.map(m => m.slot))
  const techSlots = uniq(TECH_ITEMS.map(m => m.slot))
  const techLevels = uniq(TECH_ITEMS.map(m => m.techLevel))
  const devCategories = uniq(DEVELOPMENTS.map(d => d.category))
</script>

<template>
  <v-container
    fluid
    style="max-width: 1400px"
  >
    <v-row>
      <v-col
        cols="12"
        class="d-md-none pb-0"
      >
        <v-slide-group show-arrows>
          <v-slide-group-item
            v-for="s in sections"
            :key="s.id"
          >
            <v-chip
              class="mr-2"
              :prepend-icon="s.icon"
              :color="s.id === current ? 'primary' : undefined"
              :variant="s.id === current ? 'flat' : 'outlined'"
              @click="go(s.id)"
            >
              {{ s.title }}
            </v-chip>
          </v-slide-group-item>
        </v-slide-group>
      </v-col>
      <v-col
        cols="12"
        md="3"
        class="d-none d-md-block"
        style="max-width: 250px"
      >
        <v-list
          nav
          density="compact"
          class="bg-transparent"
        >
          <v-list-subheader>Compendium</v-list-subheader>
          <v-list-item
            v-for="s in sections"
            :key="s.id"
            :prepend-icon="s.icon"
            :title="s.title"
            :active="s.id === current"
            color="primary"
            @click="go(s.id)"
          />
        </v-list>
      </v-col>
      <v-col
        cols="12"
        md
        style="min-width: 0"
      >
        <h1 class="text-h5 mb-4">{{ sections.find(s => s.id === current)?.title }}</h1>

        <template v-if="current === 'rules'">
          <v-card
            class="mb-4"
            title="Successes"
          >
            <v-card-text>
              <v-table density="compact">
                <tbody>
                  <tr
                    v-for="r in SUCCESS_TABLE"
                    :key="r.label"
                  >
                    <td>{{ r.label }}</td>
                    <td>{{ r.successes }} success{{ r.successes === 1 ? '' : 'es' }}</td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
          <v-card
            v-for="r in CORE_RULES"
            :key="r.title"
            class="mb-4"
            :title="r.title"
            :subtitle="`p. ${r.page}`"
          >
            <v-card-text>
              <ul class="pl-4">
                <li
                  v-for="p in r.points"
                  :key="p"
                >
                  {{ p }}
                </li>
              </ul>
            </v-card-text>
          </v-card>
          <v-card title="Levels & Skill Points">
            <v-card-text>
              <v-table density="compact">
                <thead>
                  <tr>
                    <th>Level</th>
                    <th>Gained</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(sp, i) in LEVEL_TABLE"
                    :key="i"
                  >
                    <td>{{ i + 1 }}</td>
                    <td>+{{ sp }}</td>
                    <td>{{ levelSkillPoints(i + 1) }}</td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </template>

        <template v-else-if="current === 'combat'">
          <v-card
            v-for="r in COMBAT_RULES"
            :key="r.title"
            class="mb-4"
            :title="r.title"
            :subtitle="`p. ${r.page}`"
          >
            <v-card-text>
              <ul class="pl-4">
                <li
                  v-for="p in r.points"
                  :key="p"
                >
                  {{ p }}
                </li>
              </ul>
            </v-card-text>
          </v-card>
          <v-card
            class="mb-4"
            title="Actions"
          >
            <v-table density="compact">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Cost</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="a in COMBAT_ACTIONS"
                  :key="a.name"
                >
                  <td class="text-no-wrap">{{ a.name }}</td>
                  <td class="text-no-wrap">{{ a.cost }}</td>
                  <td>{{ a.description }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
          <v-card
            class="mb-4"
            title="Statuses"
          >
            <v-table density="compact">
              <tbody>
                <tr
                  v-for="s in STATUS_EFFECTS"
                  :key="s.name"
                >
                  <td class="font-weight-bold">{{ s.name }}</td>
                  <td>{{ s.effect }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
          <v-card
            class="mb-4"
            title="Damage types"
          >
            <v-table density="compact">
              <tbody>
                <tr
                  v-for="d in DAMAGE_TYPES"
                  :key="d.name"
                >
                  <td class="font-weight-bold">{{ d.name }}</td>
                  <td>{{ d.sources }}</td>
                  <td>{{ d.ignoresArmor ? 'Ignores Armor' : '' }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
          <v-card title="Combat resources">
            <v-list density="compact">
              <v-list-item
                v-for="r in COMBAT_RESOURCES"
                :key="r.name"
                :title="`${r.name}: ${r.formula}`"
                :subtitle="r.text"
                lines="three"
              />
            </v-list>
          </v-card>
        </template>

        <template v-else-if="current === 'ancestries'">
          <p
            v-for="t in ANCESTRY_RULES.text"
            :key="t"
            class="mb-2 text-body-2"
          >
            {{ t }}
          </p>
          <EntryList
            :items="ANCESTRIES"
            :search-text="a => `${a.summary} ${a.traits.join(' ')}`"
            :subtitle="a => a.tagline"
          >
            <template #default="{ item: a }">
              <p class="mb-2">{{ a.summary }}</p>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <v-chip size="small">
                  Resolve {{ a.resolve.flat }}{{ a.resolve.dice ? ' + ' + a.resolve.dice : '' }}
                </v-chip>
                <v-chip size="small">Speed {{ a.speed == null ? 'varies' : feet(a.speed) }}</v-chip>
                <v-chip size="small">Health {{ a.healthDice }}</v-chip>
                <v-chip size="small">{{ a.size }}</v-chip>
                <v-chip size="small">+{{ a.startingSilver }}s</v-chip>
                <v-chip size="small">
                  {{ a.languages.join(', ')
                  }}{{ a.languageChoices ? ` + ${a.languageChoices}` : '' }}
                </v-chip>
              </div>
              <ul class="pl-4 mb-2">
                <li
                  v-for="t in a.traits"
                  :key="t"
                >
                  {{ t }}
                </li>
              </ul>
              <div
                v-for="ch in a.choices ?? []"
                :key="ch.id"
                class="mb-2"
              >
                <div class="text-subtitle-2">{{ ch.label }}</div>
                <ul class="pl-4">
                  <li
                    v-for="o in ch.options"
                    :key="o.id"
                  >
                    <strong>{{ o.name }}:</strong>
                    {{ o.text }}
                  </li>
                </ul>
              </div>
              <div class="text-subtitle-1 text-primary mt-2">{{ a.ability.name }}</div>
              <div class="text-caption text-medium-emphasis">{{ a.ability.usage }}</div>
              <RichText :text="a.ability.effect" />
              <p class="text-body-2 mt-2">
                <strong>Names:</strong>
                {{ a.names }}
              </p>
              <v-alert
                v-if="a.note"
                type="warning"
                variant="tonal"
                density="compact"
                class="mt-2"
              >
                {{ a.note }}
              </v-alert>
            </template>
          </EntryList>
        </template>

        <template v-else-if="current === 'backgrounds'">
          <p
            v-for="t in BACKGROUND_RULES.text"
            :key="t"
            class="mb-2 text-body-2"
          >
            {{ t }}
          </p>
          <v-table
            density="compact"
            class="mb-6"
          >
            <tbody>
              <tr
                v-for="b in BACKGROUNDS"
                :key="b.id"
              >
                <td class="font-weight-bold text-no-wrap">{{ b.name }}</td>
                <td>{{ b.text }}</td>
              </tr>
            </tbody>
          </v-table>
          <h2 class="text-h6 mb-2">Rumors</h2>
          <p
            v-for="t in RUMOR_RULES"
            :key="t"
            class="mb-2 text-body-2"
          >
            {{ t }}
          </p>
          <h2 class="text-h6 mt-6 mb-2">Languages</h2>
          <v-table density="compact">
            <tbody>
              <tr
                v-for="l in LANGUAGES"
                :key="l.name"
              >
                <td class="font-weight-bold">{{ l.name }}</td>
                <td>{{ l.description }}</td>
              </tr>
            </tbody>
          </v-table>
        </template>

        <template v-else-if="current === 'skills'">
          <v-table
            density="compact"
            class="mb-4"
          >
            <tbody>
              <tr
                v-for="r in SKILL_RANK_RULES"
                :key="r.rank"
              >
                <td>Rank {{ r.rank }}</td>
                <td>{{ r.bonus }}</td>
              </tr>
            </tbody>
          </v-table>
          <p class="text-body-2 mb-4">
            Ranks cost 1, 2, 3, 3, 3 Skill Points (12 total for rank 5). Guns ranks cost 3 each.
          </p>
          <template
            v-for="cat in SKILL_CATEGORIES"
            :key="cat.id"
          >
            <h2 class="text-h6 mt-4">{{ cat.name }}</h2>
            <p class="text-body-2 text-medium-emphasis mb-2">{{ cat.description }}</p>
            <EntryList
              :items="SKILLS.filter(s => s.category === cat.id)"
              :search-text="s => s.notes.join(' ')"
              :subtitle="s => s.summary"
            >
              <template #default="{ item: s }">
                <ul class="pl-4 mb-2">
                  <li
                    v-for="n in s.notes"
                    :key="n"
                  >
                    {{ n }}
                  </li>
                </ul>
                <v-table density="compact">
                  <tbody>
                    <tr
                      v-for="(r, i) in s.ranks"
                      :key="i"
                    >
                      <td class="text-no-wrap">
                        Rank {{ s.id === 'guns' ? ['P', 'R', 'S', '5'][i] : i + 1 }}
                      </td>
                      <td>{{ r || '—' }}</td>
                    </tr>
                  </tbody>
                </v-table>
                <div
                  v-for="a in s.abilities ?? []"
                  :key="a.name"
                  class="mt-3"
                >
                  <div class="text-subtitle-1 text-primary">{{ a.name }}</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ [a.usage, a.range && `Range ${a.range}`].filter(Boolean).join(' · ') }}
                  </div>
                  <RichText :text="a.effect" />
                </div>
              </template>
            </EntryList>
          </template>
        </template>

        <EquipmentSection v-else-if="current === 'equipment'" />

        <template v-else-if="current === 'magic'">
          <p class="text-body-2 mb-3">
            Study takes (Attune × 2) Arcana successes, one check per rest. Attuning costs Skill
            Points equal to the Attune value. Only rings can be stacked.
          </p>
          <EntryList
            :items="MAGIC_ITEMS"
            :search-text="m => `${m.slot} ${m.description}`"
            :subtitle="m => `${m.slot}${m.attune != null ? ' · Attune ' + m.attune : ''}`"
            :filters="[{ label: 'Slot', options: magicSlots, get: m => m.slot }]"
          >
            <template #default="{ item: m }">
              <p class="font-italic text-medium-emphasis mb-2">{{ m.flavor }}</p>
              <RichText :text="m.description" />
            </template>
          </EntryList>
        </template>

        <template v-else-if="current === 'tech'">
          <p class="text-body-2 mb-3">
            Study takes (Tech Level × 2) Technology successes. Total Tech Level in use must be at
            most Technology rank × 2.
          </p>
          <EntryList
            :items="TECH_ITEMS"
            :search-text="m => `${m.slot} ${m.description}`"
            :subtitle="m => `${m.slot} · Tech Level ${m.techLevel}`"
            :filters="[
              { label: 'Slot', options: techSlots, get: m => m.slot },
              { label: 'Tech Level', options: techLevels, get: m => String(m.techLevel) },
            ]"
          >
            <template #default="{ item: m }">
              <p class="font-italic text-medium-emphasis mb-2">{{ m.flavor }}</p>
              <RichText :text="m.description" />
            </template>
          </EntryList>
        </template>

        <template v-else-if="current === 'developments'">
          <p class="text-body-2 mb-3">
            Developments are story-driven upgrades bought with Skill Points.
          </p>
          <EntryList
            :items="DEVELOPMENTS"
            :search-text="d => `${d.category} ${d.description}`"
            :subtitle="
              d =>
                `${d.category} · ${d.cost} SP${d.requires && d.requires !== '-' ? ' · requires ' + d.requires : ''}`
            "
            :filters="[{ label: 'Category', options: devCategories, get: d => d.category }]"
          >
            <template #default="{ item: d }"><RichText :text="d.description" /></template>
          </EntryList>
        </template>

        <template v-else-if="current === 'styles'">
          <ul class="pl-4 mb-4 text-body-2">
            <li
              v-for="(t, k) in FIGHTING_STYLE_RULES"
              :key="k"
            >
              {{ t }}
            </li>
          </ul>
          <EntryList
            :items="FIGHTING_STYLES"
            :search-text="s => `${s.summary} ${s.talents.map(t => t.name).join(' ')}`"
            :subtitle="s => `${s.tagline} · ${s.resource}`"
          >
            <template #default="{ item: s }">
              <p class="mb-2">{{ s.summary }}</p>
              <p
                v-if="s.resourceNote"
                class="text-body-2 mb-2"
              >
                {{ s.resourceNote }}
              </p>
              <div class="text-subtitle-2">Requirements</div>
              <p class="mb-2">
                {{ s.requirements.map(r => r.anyOf.map(o => o.label).join(' or ')).join(', ') }}
              </p>
              <v-alert
                v-if="s.specialRequirements"
                type="info"
                variant="tonal"
                density="compact"
                class="mb-2"
              >
                {{ s.specialRequirements }}
              </v-alert>
              <div
                v-if="s.specializations.length"
                class="text-subtitle-2"
              >
                Tier 1 choice (pick one)
              </div>
              <ul
                v-if="s.specializations.length"
                class="pl-4 mb-3"
              >
                <li
                  v-for="sp in s.specializations"
                  :key="sp.name"
                >
                  <strong>{{ sp.name }}:</strong>
                  {{ sp.text }}
                </li>
              </ul>
              <template v-if="Object.keys(s.tree).length">
                <div class="text-subtitle-2">Talent tree</div>
                <v-table
                  density="compact"
                  class="mb-3"
                >
                  <tbody>
                    <tr
                      v-for="(row, tier) in s.tree"
                      :key="tier"
                    >
                      <td>Tier {{ tier }}</td>
                      <td>{{ row }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </template>
              <v-expansion-panels variant="accordion">
                <v-expansion-panel
                  v-for="t in s.talents"
                  :key="t.id"
                  :title="`${t.name} · ${t.cost} SP · Tier ${t.tier ?? '?'}`"
                >
                  <v-expansion-panel-text>
                    <div
                      v-if="t.requires"
                      class="text-caption mb-2"
                    >
                      Requires: {{ t.requires }}
                    </div>
                    <RichText :text="t.description" />
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </template>
          </EntryList>
        </template>
      </v-col>
    </v-row>
  </v-container>
</template>
