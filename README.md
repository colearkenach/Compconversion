# Inversion Companion

A character builder, character sheet, rules compendium and dice roller for the **Inversion RPG** (Beta 3).

The app is a client-side Vue 3 + Vuetify PWA. Characters are saved in the browser (IndexedDB via localforage) and can be exported and imported as JSON. There is no server, account system or telemetry.

> This project started as a fork of [COMP/CON](https://github.com/massif-press/compcon), the LANCER companion app. All LANCER content, data, branding, cloud sync, Patreon integration and localization were removed; the build tooling (Vite, Vuetify, Pinia, Vitest, ESLint/Prettier) was kept. The fork stays under the GPLv3 licence of the original project; see [LICENSE](LICENSE).

## Features

- **Character builder**, following the rulebook’s creation steps: name and rumors (roll on the rumor tables), backgrounds (first free, extras 3 SP, Gunslinger/Knight/Teacher repeatable), ancestries (with Unique Ancestry at 5 SP each and every ancestry’s creation choices), skills, languages, starting wealth and gear.
- **Skill Point budget** that tracks every cost: skill ranks (1/2/3/3/3), Guns ranks (3 each), Perform instances, extra backgrounds and ancestries, languages, developments, fighting-style talents, magic item attunement and SP converted to silver.
- **Derived stats** with breakdowns: max Stamina (ancestry and Health dice are rolled once and kept), Speed, Dodge, Armor, MP, AP, Deft/Brutal Ire, Dice Pool, carry load and Tech Level capacity.
- **Character sheet** with trackers (Stamina, Dodge, Armor, MP, AP, Ire, Dice Pool), statuses with stacks, one-click skill checks and attacks, and a list of every ability the character has.
- **Advancement**: levels 1–12, fighting-style talent trees with requirement and tier checks, developments, magic and tech items.
- **Compendium**: core and combat rules, ancestries, backgrounds, rumors, languages, skills, all equipment tables, 120 magic items, 120 tech items, 118 developments and 12 fighting styles, all searchable.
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

The long lists (magic items, tech items, developments, fighting-style talents, consumables, kits, adventuring gear, mounts) are extracted from the rulebook PDF:

```bash
# needs pdftotext (poppler-utils) and Python 3
yarn extract-rulebook path/to/Inversion_RPG_Beta_3.pdf
```

The page ranges live at the top of `scripts/rulebook/extract.py`; update them when a new beta moves pages.

### Known data gaps (Beta 3)

- **Talent tiers** for Rune Gunner, Engineer and Bard are drawn as artwork in the book, so they could not be extracted. Those talents show “tier unknown” and are not tier-gated.
- **Talent links** are kept as plain text. The book’s icons that tell Dependencies from Single Choice links don’t survive text extraction, so Single Choice lock-outs are not enforced.
- **Kobold Stamina**: the ancestry table lists 18 + 2D4 but the Kobold entry lists 18 + 3D4. The app uses the entry.
- **Crusader requirements**: the quick-start list (p. 67) and the style page (p. 333) differ. The app follows the style page.
- Background and ancestry effects that are situational (for example “+2 rerolls when…”) are shown as text and not automated.

## Content and licence

The code is GPLv3 (inherited from COMP/CON). The Inversion RPG rules text and data in `src/data/` belong to the game’s author and are included for this companion app; confirm you have permission before redistributing them.
