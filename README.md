# Inversion Companion

A character builder, character sheet, rules compendium and dice roller for the **Inversion RPG** (Beta 4.2).

The app is a client-side Vue 3 + Vuetify PWA. Characters are saved in the browser (IndexedDB via localforage) and can be exported and imported as JSON. There is no server, account system or telemetry.

> This project started as a fork of [COMP/CON](https://github.com/massif-press/compcon), the LANCER companion app. All LANCER content, data, branding, cloud sync, Patreon integration and localization were removed; the build tooling (Vite, Vuetify, Pinia, Vitest, ESLint/Prettier) was kept. The fork stays under the GPLv3 licence of the original project; see [LICENSE](LICENSE).

## Features

- **Character builder**, following the rulebook’s creation steps: name and rumors (roll on the rumor tables), backgrounds (first free, extras 3 SP, Gunslinger and Knight repeatable), ancestries (with Unique Ancestry at 5 SP each and every ancestry’s creation choices), skills, languages, starting wealth and gear.
- **Skill Point budget** that tracks every cost: skill ranks (1/2/3/3/3), Guns ranks (3 each), Perform instances, extra backgrounds and ancestries, languages, developments, fighting-style talents and magic item attunement.
- **Derived stats** with breakdowns: max Resolve (ancestry and Health dice are rolled once and kept), the Stamina dice pool from armor and shield, Speed, Armor and free braces (Fortify), MP, Focus Points, Deft/Brutal Ire, Influence, carry load and Tech Level capacity.
- **Character sheet** with trackers (Resolve and dying count, a Stamina dice pool you spend die by die, Dodge at 2 dice per success, Brace Armor, MP, FP, Ire, Influence), short and long rests with rest actions, statuses with stacks, one-click skill checks and attacks, and a list of every ability the character has.
- **Advancement**: levels 1–12, fighting-style talents with requirement and tier checks (Tier 1, Tier 2, Tier 3 after four Tier 2s), developments, magic and tech items.
- **Compendium**: core and combat rules, ancestries, backgrounds, rumors, languages, skills, all equipment tables (with masterworks and special ammo), 60 magic items, 60 tech items, 116 developments, 60 consumables, 75 pieces of adventuring gear, 12 mounts and 12 fighting styles, all searchable.
- **Dice roller**: D12 + bonus to successes, natural 1 failures, Critical Hits (with Honed), Fatigue die shrinking and rank-4 two-dice rolls.

## Development

Requires Node.js 22+ and Yarn 4 (via Corepack).

```bash
corepack enable
yarn install
yarn dev          # http://localhost:5173
yarn test:run     # unit tests for the rules engine
yarn typecheck
yarn lint:check
yarn build
```

## Project layout

```
src/
  data/            Game data. Hand-written tables (*.ts) + rulebook extracts (generated/*.json)
  rules/           Pure rules engine: dice, Skill Point budget, derived stats, wealth, requirements, import/export
  stores/          Pinia store, persisted with localforage
  views/           Home, Characters, Builder, Sheet, Compendium, Dice
  components/      Builder steps, sheet panels, compendium lists
scripts/rulebook/  PDF extractor for the long lists
```

## Game data

Small tables (ancestries, backgrounds, rumors, languages, skills, equipment, statuses, combat rules, fighting-style requirements) are written by hand in `src/data/*.ts`, with rulebook page references.

The long lists (magic items, tech items, developments, fighting-style talents, consumables, adventuring gear, mounts) are extracted from the rulebook PDF:

```bash
# needs pdftotext (poppler-utils) and Python 3
yarn extract-rulebook "path/to/Inversion RPG Beta 4.2 Pages.pdf"
```

The page ranges live at the top of `scripts/rulebook/extract.py`; update them when a new beta moves pages.

### Known data gaps and book discrepancies (Beta 4.2)

- **Dodge cost**: the combat rules (pp. 152–153) say Dodge costs 2 Stamina dice per success; the overview on p. 150 says “1 + total successes”. The app uses 2 per success.
- **Fighting style requirements**: the Quick Start table (p. 75) differs from the Tier 1 talents for Crusader (Offense 2 vs 3), Dragon Monk (Wilderness 2 vs 3) and Firelord (Streetwise 2 vs 3). The app follows the Tier 1 talent.
- **Tier 1 choices** (e.g. Warrior’s Rogue / Fighter / Champion) are shown but not recorded on the character.
- **Masterworks** are listed in the compendium; the character sheet doesn’t apply their bonuses yet. Use the Stamina and maximum overrides on the sheet.
- `src/data/generated/gear_kits.json` holds the Beta 3 gear kits. Beta 4.2 has no kits, so the app no longer uses it.
- Background and ancestry effects that are situational are shown as text and not automated.

## Content and licence

The code is GPLv3 (inherited from COMP/CON). The Inversion RPG rules text and data in `src/data/` belong to the game’s author and are included for this companion app; confirm you have permission before redistributing them.
