<script setup lang="ts">
  import { ref } from 'vue'
  import {
    ADVENTURING_GEAR,
    AMMO_PROPERTIES,
    AMMO_RULES,
    AMMO_TYPES,
    ARMOR,
    ARMOR_RULES,
    ARMOR_PROPERTIES,
    BASIC_AMMO,
    CLOTHES,
    CONSUMABLES,
    GUN_PROPERTIES,
    GUN_RULES,
    GUN_TYPES,
    GUNS,
    MASTERWORK_MATERIALS,
    MASTERWORK_PROPERTIES,
    MASTERWORK_RULES,
    MASTERWORKS,
    MELEE_DAMAGE_BY_RANK,
    MELEE_PROPERTIES,
    MELEE_TYPES,
    MELEE_WEAPONS,
    MOUNTS,
    RANGED_PROPERTIES,
    RANGED_RULES,
    RANGED_TYPES,
    RANGED_WEAPONS,
    SHIELDS,
    SPECIAL_AMMO,
    UNARMED_CRIT_RULE,
  } from '@/data'
  import RichText from '@/components/RichText.vue'

  const tab = ref('armor')
  const q = ref('')
  const match = (...parts: unknown[]) =>
    !q.value || parts.join(' ').toLowerCase().includes(q.value.toLowerCase())
  const ftChange = (v: number) => (v ? `${v > 0 ? '+' : ''}${v} ft` : '—')
</script>

<template>
  <div>
    <div class="d-flex flex-wrap gap-2 align-center mb-3">
      <v-chip-group
        v-model="tab"
        mandatory
        selected-class="text-primary"
      >
        <v-chip value="armor">Armor & shields</v-chip>
        <v-chip value="melee">Melee</v-chip>
        <v-chip value="ranged">Ranged</v-chip>
        <v-chip value="guns">Guns & ammo</v-chip>
        <v-chip value="gear">Adventuring gear</v-chip>
        <v-chip value="ammo">Ammo</v-chip>
        <v-chip value="consumables">Consumables</v-chip>
        <v-chip value="mounts">Mounts</v-chip>
      </v-chip-group>
      <v-text-field
        v-model="q"
        label="Filter"
        prepend-inner-icon="mdi-magnify"
        clearable
        density="compact"
        style="max-width: 260px"
      />
    </div>

    <template v-if="tab === 'armor'">
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Armor</th>
            <th>Type</th>
            <th>Stamina</th>
            <th>Armor</th>
            <th>Speed</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="a in ARMOR.filter(x => match(x.name, x.type, x.property))"
            :key="a.id"
          >
            <td>{{ a.name }}</td>
            <td>{{ a.type }}</td>
            <td>{{ a.stamina ? '+' + a.stamina : '+0' }}</td>
            <td>+{{ a.armor }}</td>
            <td>{{ ftChange(a.speed) }}</td>
            <td>{{ a.property }}</td>
            <td>{{ a.cost ? a.cost + 's' : '—' }}</td>
          </tr>
        </tbody>
      </v-table>
      <p
        v-for="r in ARMOR_RULES"
        :key="r"
        class="text-body-2 mb-1"
      >
        {{ r }}
      </p>
      <p class="text-body-2 mb-4">
        Defense rank needed: Cloth 0, Light armor 1, Light shields 2, Heavy shields 3, Heavy armor
        4.
      </p>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Shield</th>
            <th>Type</th>
            <th>Stamina</th>
            <th>Armor</th>
            <th>Speed</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in SHIELDS.filter(x => match(x.name, x.type, x.property))"
            :key="s.id"
          >
            <td>{{ s.name }}</td>
            <td>{{ s.type }}</td>
            <td>
              {{ s.stamina ? (s.stamina.startsWith('-') ? s.stamina : '+' + s.stamina) : '+0' }}
            </td>
            <td>{{ s.armor >= 0 ? '+' : '' }}{{ s.armor }}</td>
            <td>{{ ftChange(s.speed) }}</td>
            <td>{{ s.property }}</td>
            <td>{{ s.cost }}s</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2 mt-4">Properties</div>
      <dl>
        <template
          v-for="p in ARMOR_PROPERTIES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
      <div class="text-subtitle-2 mt-4">Masterwork</div>
      <p
        v-for="r in MASTERWORK_RULES"
        :key="r"
        class="text-body-2 mb-1"
      >
        {{ r }}
      </p>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Masterwork</th>
            <th>Special material</th>
            <th>Effect & properties</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="m in MASTERWORKS.filter(x => match(x.name, x.material, x.effect))"
            :key="m.id"
          >
            <td>{{ m.name }}</td>
            <td>{{ m.material }}</td>
            <td>{{ m.effect }}</td>
            <td>+{{ m.cost.toLocaleString() }}s</td>
          </tr>
        </tbody>
      </v-table>
      <dl>
        <template
          v-for="p in [...MASTERWORK_PROPERTIES, ...MASTERWORK_MATERIALS]"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
    </template>

    <template v-else-if="tab === 'melee'">
      <p class="text-body-2 mb-2">{{ UNARMED_CRIT_RULE }}</p>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Offense rank</th>
            <th>One-hand</th>
            <th>Two-hand</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(d, i) in MELEE_DAMAGE_BY_RANK"
            :key="i"
          >
            <td>{{ i }}</td>
            <td>{{ d.oneHand }}</td>
            <td>{{ d.twoHand }}</td>
          </tr>
        </tbody>
      </v-table>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Weapon</th>
            <th>Tier</th>
            <th>Type</th>
            <th>Damage</th>
            <th>Crit</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="w in MELEE_WEAPONS.filter(x => match(x.name, x.tier, x.type, x.property))"
            :key="w.id"
          >
            <td>{{ w.name }}</td>
            <td>{{ w.tier }}</td>
            <td>{{ w.type }}</td>
            <td>{{ w.damage }}</td>
            <td>{{ w.crit }}</td>
            <td>{{ w.property }}</td>
            <td>{{ w.cost ? w.cost + 's' : '—' }}</td>
          </tr>
        </tbody>
      </v-table>
      <p class="text-body-2">Basic weapons need Offense 0, Skilled 2, Expert 5.</p>
      <div class="text-subtitle-2 mt-4">Weapon types (2+ successes & mastery)</div>
      <dl>
        <template
          v-for="p in MELEE_TYPES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
      <div class="text-subtitle-2 mt-4">Properties</div>
      <dl>
        <template
          v-for="p in MELEE_PROPERTIES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
    </template>

    <template v-else-if="tab === 'ranged'">
      <p
        v-for="r in RANGED_RULES"
        :key="r"
        class="text-body-2 mb-1"
      >
        {{ r }}
      </p>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Weapon</th>
            <th>Tier</th>
            <th>Type</th>
            <th>Damage</th>
            <th>Crit</th>
            <th>Range</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="w in RANGED_WEAPONS.filter(x => match(x.name, x.tier, x.type, x.property))"
            :key="w.id"
          >
            <td>{{ w.name }}</td>
            <td>{{ w.tier }}</td>
            <td>{{ w.type }}</td>
            <td>{{ w.damage }}</td>
            <td>{{ w.crit }}</td>
            <td>{{ w.range }}</td>
            <td>{{ w.property }}</td>
            <td>{{ w.cost }}s</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2 mt-4">Weapon types</div>
      <dl>
        <template
          v-for="p in RANGED_TYPES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
      <div class="text-subtitle-2 mt-4">Properties</div>
      <dl>
        <template
          v-for="p in RANGED_PROPERTIES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
    </template>

    <template v-else-if="tab === 'guns'">
      <ul class="pl-4 mb-4">
        <li
          v-for="r in GUN_RULES"
          :key="r"
        >
          {{ r }}
        </li>
      </ul>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Gun</th>
            <th>Type</th>
            <th>Load</th>
            <th>Damage</th>
            <th>Close</th>
            <th>Range</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="g in GUNS.filter(x => match(x.name, x.type, x.property))"
            :key="g.id"
          >
            <td>{{ g.name }}</td>
            <td>{{ g.type }}</td>
            <td>{{ g.load }}</td>
            <td>{{ g.damage }}</td>
            <td>{{ g.closeRange }}</td>
            <td>{{ g.range }}</td>
            <td>{{ g.property }}</td>
            <td>{{ g.cost }}s</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2 mt-4">Gun types</div>
      <dl>
        <template
          v-for="p in GUN_TYPES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
      <div class="text-subtitle-2 mt-4">Properties</div>
      <dl>
        <template
          v-for="p in GUN_PROPERTIES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
    </template>

    <template v-else-if="tab === 'ammo'">
      <p
        v-for="r in AMMO_RULES"
        :key="r"
        class="text-body-2 mb-1"
      >
        {{ r }}
      </p>
      <div class="text-subtitle-2 mt-4">Basic ammo</div>
      <v-table
        density="compact"
        class="mb-2"
      >
        <thead>
          <tr>
            <th>Quality</th>
            <th>Damage</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="a in BASIC_AMMO"
            :key="a.id"
          >
            <td>{{ a.name }}</td>
            <td>{{ a.damage }}</td>
            <td>{{ a.cost }}s</td>
          </tr>
        </tbody>
      </v-table>
      <v-table density="compact">
        <thead>
          <tr>
            <th>Weapon</th>
            <th>Ammo</th>
            <th>Bundle</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="a in AMMO_TYPES"
            :key="a.weapon"
          >
            <td>{{ a.weapon }}</td>
            <td>{{ a.ammo }}</td>
            <td>{{ a.bundle }}</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2 mt-4">Special ammo</div>
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Special ammo</th>
            <th>Type</th>
            <th>Damage</th>
            <th>Property</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="a in SPECIAL_AMMO.filter(x => match(x.name, x.type, x.property))"
            :key="a.id"
          >
            <td>{{ a.name }}</td>
            <td>{{ a.type }}</td>
            <td>{{ a.damage }}</td>
            <td>{{ a.property }}</td>
            <td>{{ a.cost.toLocaleString() }}s</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2 mt-4">Ammo properties</div>
      <dl>
        <template
          v-for="p in AMMO_PROPERTIES"
          :key="p.name"
        >
          <dt class="font-weight-bold">{{ p.name }}</dt>
          <dd class="mb-2">{{ p.text }}</dd>
        </template>
      </dl>
    </template>

    <template v-else-if="tab === 'gear'">
      <v-table
        density="compact"
        class="mb-4"
      >
        <thead>
          <tr>
            <th>Item</th>
            <th>Category</th>
            <th>Carry</th>
            <th>Effect</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="g in ADVENTURING_GEAR.filter(x => match(x.name, x.category, x.description))"
            :key="g.id"
            :title="g.description"
          >
            <td>{{ g.name }}</td>
            <td>{{ g.category }}</td>
            <td>{{ g.carry }}</td>
            <td>{{ g.summary }}</td>
            <td>{{ g.costText }}</td>
          </tr>
        </tbody>
      </v-table>
      <div class="text-subtitle-2">Clothes</div>
      <v-table density="compact">
        <tbody>
          <tr
            v-for="c in CLOTHES"
            :key="c.name"
          >
            <td>{{ c.name }}</td>
            <td>{{ c.cost }}</td>
          </tr>
        </tbody>
      </v-table>
    </template>

    <v-table
      v-else-if="tab === 'consumables'"
      density="compact"
    >
      <thead>
        <tr>
          <th>Consumable</th>
          <th>Type</th>
          <th>Effect</th>
          <th>Cost</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="k in CONSUMABLES.filter(x => match(x.name, x.type, x.description))"
          :key="k.id"
          :title="k.description"
        >
          <td>{{ k.name }}</td>
          <td>{{ k.type }}</td>
          <td>{{ k.summary }}</td>
          <td>{{ k.cost ? k.cost + 's' : 'Var.' }}</td>
        </tr>
      </tbody>
    </v-table>

    <v-expansion-panels
      v-else-if="tab === 'mounts'"
      variant="accordion"
    >
      <v-expansion-panel
        v-for="m in MOUNTS.filter(x => match(x.name, x.description))"
        :key="m.id"
      >
        <v-expansion-panel-title>
          <div class="d-flex flex-wrap align-center gap-2 w-100">
            <span class="font-weight-bold">{{ m.name }}</span>
            <v-chip size="x-small">Ride {{ m.ride }}</v-chip>
            <v-chip size="x-small">{{ m.size }}</v-chip>
            <v-chip size="x-small">{{ m.speed }} ft</v-chip>
            <v-chip size="x-small">Carry {{ m.carry }}</v-chip>
            <v-chip size="x-small">Loyalty {{ m.loyalty }}</v-chip>
            <v-spacer />
            <span class="text-caption">{{ m.cost ? m.cost.toLocaleString() + 's' : 'Var.' }}</span>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <RichText :text="m.description" />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>
