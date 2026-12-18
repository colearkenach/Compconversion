#!/usr/bin/env python3
"""Extract structured game data from the Inversion RPG rulebook PDF.

Usage:
    python3 -I scripts/rulebook/extract.py path/to/Inversion_RPG.pdf [out_dir]

Needs `pdftotext` (poppler-utils) on PATH. Writes JSON files into out_dir
(default: src/data/generated). The hand-written tables (ancestries, skills,
armor, weapons, ...) live in src/data/*.ts and are NOT produced here; this
script handles the long lists that would be tedious to retype:

  * developments.json     Abyss Influence, Friends & Enemies, Talents & Tricks
  * magic_items.json      Chapter 4
  * tech_items.json       Chapter 5
  * fighting_styles.json  Chapter 7 (styles, requirements, talent tiers, talents)
  * consumables.json, gear_kits.json, adventuring_gear.json, mounts.json
                          Chapter 3 summary tables

The page ranges below match "Inversion RPG Beta 3". When a new beta is
released, check the table of contents and update PAGE_RANGES.

The book is laid out in two columns. Each page is extracted one column at a
time (left, then right) so entries read in order. Glyph bullets come through
as letters: "9" is a check bullet, "h" an ability/heading bullet and "▪" a
sub-bullet. Parsing is heuristic: review the output after each run.
"""

from __future__ import annotations

import difflib
import json
import os
import re
import subprocess
import sys
from typing import Any

PAGE_W = 612
PAGE_H = 792
COL_W = PAGE_W // 2

PAGE_RANGES: dict[str, Any] = {
    'developments': [
        ('Abyss Influence', 245, 248),
        ('Friends & Enemies', 250, 265),
        ('Talents & Tricks', 266, 283),
    ],
    'consumables': [139, 141, 143, 146],
    'gear_kits': [151, 154],
    'adventuring_gear': [159],
    'mounts': [169],
    'magic_items': (176, 207),
    'tech_items': (210, 243),
    'fighting_styles': [
        ('Warrior', 287, 296),
        ('Scholar', 297, 306),
        ('Nomad', 307, 312),
        ('Rune Gunner', 313, 320),
        ('Engineer', 321, 332),
        ('Crusader', 333, 344),
        ('Bard', 345, 354),
        ('Dragon Monk', 355, 362),
        ('Abyssalist', 363, 370),
        ('Shaper', 371, 378),
        ('Storm Guard', 379, 386),
        ('Firelord', 387, 395),
    ],
}

SKILLS = [
    'Offense', 'Defense', 'Health', 'Guns', 'Bluff', 'Charm', 'Intimidate', 'Negotiate',
    'Arcana', 'History', 'Streetwise', 'Technology', 'Wilderness', 'Acrobatics', 'Brawn',
    'Finesse', 'Mechanics', 'Medicine', 'Perception', 'Perform', 'Ride', 'Stealth', 'Volition',
]

SP_RE = re.compile(r'^(\d+)\s+Skill Points?\b\s*(?:•\s*(.*))?$')
TL_RE = re.compile(r'^TL(\d+)\s+(.+)$')
ITEM_SLOTS = {
    'Weapon', 'Trinket', 'Ring', 'Shield', 'Armor', 'Wand', 'Cloak', 'Helm', 'Amulet', 'Belt',
    'Bracer', 'Glove', 'Boot', 'Ammunition', 'Dagger', 'Staff', 'Gun', 'Orb', 'Rod', 'Book',
    'Spellbook', 'Whip', 'Instrument', 'Implement', 'Drone', 'Consumable',
}
SLOT_RE = re.compile(r'^([A-Z][A-Za-z ()/,-]+?)\s*•\s*(.*)$')


def pdftotext(pdf: str, page: int, x: int = 0, w: int = PAGE_W, layout: bool = False) -> str:
    args = ['pdftotext', '-f', str(page), '-l', str(page), '-x', str(x), '-y', '0',
            '-W', str(w), '-H', str(PAGE_H)]
    if layout:
        args.append('-layout')
    args += [pdf, '-']
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def column_lines(pdf: str, start: int, end: int) -> list[str]:
    """All lines of a page range, left column then right column per page."""
    out: list[str] = []
    for page in range(start, end + 1):
        for x in (0, COL_W):
            text = pdftotext(pdf, page, x=x, w=COL_W)
            for raw in text.splitlines():
                line = raw.replace('\u00a0', ' ').replace('\f', '').strip()
                if not line:
                    out.append('')
                    continue
                # Drop page numbers and chapter tab numbers.
                if re.fullmatch(r'\d{1,3}', line):
                    continue
                out.append(line)
    return out


def clean_body(lines: list[str]) -> str:
    """Join wrapped lines into paragraphs; turn glyph bullets into markdown-ish text."""
    # A blank line followed by a lowercase line is a column-wrap artefact, not a break.
    merged: list[str] = []
    for line in lines:
        if line and merged and merged[-1] == '' and line[:1].islower() and len(merged) > 1:
            merged.pop()
        merged.append(line)
    paras: list[str] = []
    cur = ''
    for line in merged:
        if not line:
            if cur:
                paras.append(cur)
                cur = ''
            continue
        bullet = re.match(r'^(9|h|▪)\s+(.*)$', line)
        if bullet:
            if cur:
                paras.append(cur)
            glyph, rest = bullet.groups()
            cur = ('- ' if glyph in ('9', '▪') else '### ') + rest
            continue
        if cur and not cur.endswith(('.', ':', '!', '?')) and line[:1].islower():
            cur += ' ' + line
        elif cur and cur.startswith(('- ', '### ')) and not line.startswith(('Range:', '•')):
            cur += ' ' + line
        elif cur:
            cur += ' ' + line
        else:
            cur = line
    if cur:
        paras.append(cur)
    text = '\n'.join(p.strip() for p in paras if p.strip())
    text = re.sub(r'[ \t]+', ' ', text)
    return text


def parse_abilities(body: str) -> list[dict[str, str]]:
    """Abilities are '### Name' then a 'Range: ... • cost' line and '- effect' lines."""
    abilities: list[dict[str, str]] = []
    cur: dict[str, Any] | None = None
    for line in body.split('\n'):
        if line.startswith('### '):
            if cur:
                abilities.append(finish_ability(cur))
            cur = {'name': line[4:].strip(), 'header': [], 'effects': []}
        elif cur is not None:
            if line.startswith('- '):
                cur['effects'].append(line[2:])
            elif not cur['effects']:
                cur['header'].append(line)
            else:
                cur['effects'][-1] += ' ' + line
    if cur:
        abilities.append(finish_ability(cur))
    return abilities


def finish_ability(cur: dict[str, Any]) -> dict[str, str]:
    name = cur['name']
    header = ' '.join(cur['header'])
    # "Range: 8 • Requires: 1 free hand. • 1 Actions and 6 MP" may be glued to the name line.
    m = re.match(r'^(.*?)\s+(Range:.*)$', name)
    if m:
        name, header = m.group(1), (m.group(2) + ' ' + header).strip()
    m = re.match(r'^(.*?)\s+((?:Free Action|\d+ Actions?)\s*•.*)$', name)
    if m:
        name, header = m.group(1), (m.group(2) + ' ' + header).strip()
    parts = [p.strip() for p in header.split('•') if p.strip()]
    ability: dict[str, str] = {'name': name.strip()}
    for p in parts:
        if p.startswith('Range:'):
            ability['range'] = p[len('Range:'):].strip()
        elif p.startswith('Requires:'):
            ability['requires'] = p[len('Requires:'):].strip()
        else:
            ability['cost'] = (ability.get('cost', '') + ' ' + p).strip()
    ability['effect'] = '\n'.join('- ' + e for e in cur['effects'])
    return ability


def slug(text: str) -> str:
    s = text.lower().replace('’', '').replace("'", '')
    s = re.sub(r'[^a-z0-9]+', '_', s).strip('_')
    return s


def is_heading(line: str) -> bool:
    if not line or len(line) > 48:
        return False
    if line.startswith(('9 ', 'h ', '▪', '-', '•', 'Requires:', 'Range:', '“', '”')):
        return False
    if line[0].islower() or line.endswith(('.', ',', ':')):
        return False
    return True


# ---------------------------------------------------------------- developments

def extract_developments(pdf: str) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    for category, start, end in PAGE_RANGES['developments']:
        lines = column_lines(pdf, start, end)
        idx = [i for i, l in enumerate(lines) if SP_RE.match(l) and i > 0]
        for n, i in enumerate(idx):
            name_i = i - 1
            while name_i >= 0 and not lines[name_i]:
                name_i -= 1
            name = lines[name_i]
            if not is_heading(name):
                continue
            cost = int(SP_RE.match(lines[i]).group(1))
            nxt = idx[n + 1] - 1 if n + 1 < len(idx) else len(lines)
            # step back over the next entry's name line
            while nxt > i and nxt < len(lines) and not lines[nxt - 1]:
                nxt -= 1
            body_lines = lines[i + 1:nxt]
            if n + 1 < len(idx):
                nm = idx[n + 1] - 1
                while nm > i and not lines[nm]:
                    nm -= 1
                body_lines = lines[i + 1:nm]
            requires = '-'
            rest: list[str] = []
            in_req = False
            for bl in body_lines:
                if bl.startswith('Requires:') and requires == '-':
                    requires = bl[len('Requires:'):].strip() or '-'
                    in_req = True
                elif in_req and bl and not bl.startswith(('9 ', 'h ')):
                    requires += ' ' + bl
                else:
                    in_req = False if bl else in_req
                    if bl.startswith(('9 ', 'h ')):
                        in_req = False
                    rest.append(bl)
            body = drop_sidebars(clean_body(rest))
            entries.append({
                'id': slug(name),
                'name': name,
                'category': category,
                'cost': cost,
                'requires': requires,
                'description': body,
            })
    return dedupe(entries)


def drop_sidebars(body: str) -> str:
    """Drop plain paragraphs that follow the bullet list.

    Development and talent text is all bullets ("- ") and abilities ("### ").
    Plain paragraphs after the first bullet are sidebar stories or section
    quotes that the column crop picked up.
    """
    out: list[str] = []
    seen_bullet = False
    for para in body.split('\n'):
        if para.startswith(('- ', '### ')):
            seen_bullet = True
            out.append(para)
        elif not seen_bullet:
            out.append(para)
        elif out and out[-1].startswith('### '):
            out.append(para)  # ability header lines (Range / cost)
        elif para.startswith(('Range:', '•', 'Range', 'Free Action', '1 Action', '2 Action', '3 Action')):
            out.append(para)
    return '\n'.join(out).strip()


def dedupe(entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: dict[str, int] = {}
    out = []
    for e in entries:
        key = e['id']
        if key in seen:
            seen[key] += 1
            e['id'] = f'{key}_{seen[key]}'
        else:
            seen[key] = 1
        out.append(e)
    return out


# ---------------------------------------------------------------- equipment tables

COST_RE = re.compile(r'^(?:[\d,]+s|Var\.)$')


def layout_rows(pdf: str, page: int) -> list[list[str]]:
    rows = []
    for raw in pdftotext(pdf, page, layout=True).splitlines():
        cells = [c.strip() for c in re.split(r'\s{2,}', raw.strip()) if c.strip()]
        rows.append(cells)
    return rows


def parse_cost(text: str) -> int | None:
    text = text.strip()
    if text.endswith('s') and text[:-1].replace(',', '').isdigit():
        return int(text[:-1].replace(',', ''))
    return None


def extract_consumables(pdf: str) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for page in PAGE_RANGES['consumables']:
        rows = layout_rows(pdf, page)
        pending_desc: list[str] = []
        for n, cells in enumerate(rows):
            if not cells or cells[0].startswith(('C ONSUMABLES', 'NAME')) or re.fullmatch(r'\d+', cells[0]):
                continue
            if len(cells) >= 4 and COST_RE.match(cells[-1]):
                items.append({'name': cells[0], 'type': cells[1], 'summary': ' '.join(cells[2:-1]),
                              'cost': parse_cost(cells[-1])})
                pending_desc = []
            elif len(cells) == 3 and COST_RE.match(cells[-1]):
                after = rows[n + 1] if n + 1 < len(rows) and len(rows[n + 1]) == 1 else []
                summary = ' '.join(pending_desc + after)
                items.append({'name': cells[0], 'type': cells[1], 'summary': summary,
                              'cost': parse_cost(cells[-1])})
                pending_desc = []
            elif len(cells) == 1:
                pending_desc = [cells[0]]
    for it in items:
        it['id'] = slug(it['name'])
    return dedupe(items)


def extract_gear_kits(pdf: str) -> list[dict[str, Any]]:
    items = []
    for page in PAGE_RANGES['gear_kits']:
        for cells in layout_rows(pdf, page):
            if len(cells) >= 3 and COST_RE.match(cells[-1]) and cells[0] != 'NAME':
                items.append({'id': slug(cells[0]), 'name': cells[0],
                              'summary': ' '.join(cells[1:-1]), 'cost': parse_cost(cells[-1])})
    return dedupe(items)


def extract_adventuring_gear(pdf: str) -> list[dict[str, Any]]:
    items = []
    for page in PAGE_RANGES['adventuring_gear']:
        for cells in layout_rows(pdf, page):
            # Two side-by-side tables: name, carry, cost, name, carry, cost
            i = 0
            while i + 2 < len(cells):
                name, carry, cost = cells[i], cells[i + 1], cells[i + 2]
                if carry.isdigit() and COST_RE.match(cost):
                    items.append({'id': slug(name), 'name': name, 'carry': int(carry),
                                  'cost': parse_cost(cost), 'costText': cost})
                    i += 3
                else:
                    i += 1
    return dedupe(items)


def extract_mounts(pdf: str) -> list[dict[str, Any]]:
    items = []
    for page in PAGE_RANGES['mounts']:
        rows = layout_rows(pdf, page)
        for n, cells in enumerate(rows):
            if len(cells) >= 5 and COST_RE.match(cells[-1]) and cells[1].isdigit():
                size = rows[n - 1][-1] if n > 0 and rows[n - 1] else ''
                area = rows[n + 1][-1] if n + 1 < len(rows) and rows[n + 1] else ''
                prop = cells[4] if len(cells) >= 6 else ''
                items.append({'id': slug(cells[0]), 'name': cells[0], 'size': f'{size} {area}'.strip(),
                              'carry': int(cells[1]), 'speed': int(cells[2]), 'loyalty': cells[3],
                              'properties': prop, 'cost': parse_cost(cells[-1])})
    return dedupe(items)


# ---------------------------------------------------------------- items

def extract_items(pdf: str, kind: str) -> list[dict[str, Any]]:
    start, end = PAGE_RANGES[kind]
    lines = column_lines(pdf, start, end)
    starts: list[tuple[int, int, dict[str, Any]]] = []
    for i, line in enumerate(lines):
        name_i = i - 1
        while name_i >= 0 and not lines[name_i]:
            name_i -= 1
        if name_i < 0 or not is_heading(lines[name_i]):
            continue
        if kind == 'tech_items':
            m = TL_RE.match(line)
            if m and m.group(2).split()[0].split('/')[0].rstrip('s') in ITEM_SLOTS:
                starts.append((name_i, i, {'techLevel': int(m.group(1)), 'slot': m.group(2).strip()}))
        else:
            m = SLOT_RE.match(line)
            if m and m.group(1).split()[0].split('/')[0].rstrip('s') in ITEM_SLOTS:
                starts.append((name_i, i, {'slot': m.group(1).strip(), 'tags': m.group(2).strip()}))
    items: list[dict[str, Any]] = []
    for n, (name_i, i, meta) in enumerate(starts):
        name = lines[name_i]
        end_i = starts[n + 1][0] if n + 1 < len(starts) else len(lines)
        body_lines = lines[i + 1:end_i]
        attune = None
        rest = []
        for bl in body_lines:
            m = SP_RE.match(bl)
            if m and attune is None:
                attune = int(m.group(1))
            else:
                rest.append(bl)
        body = clean_body(rest)
        flavor_lines = []
        effects = []
        for para in body.split('\n'):
            if not effects and not para.startswith(('- ', '### ')):
                flavor_lines.append(para)
            else:
                effects.append(para)
        item: dict[str, Any] = {'id': slug(name), 'name': name, **meta}
        if kind == 'magic_items':
            item['attune'] = attune
            item.pop('tags', None)
        item['flavor'] = ' '.join(flavor_lines).strip()
        item['description'] = '\n'.join(effects).strip()
        items.append(item)
    return dedupe(items)


# ---------------------------------------------------------------- fighting styles

def extract_styles(pdf: str) -> list[dict[str, Any]]:
    styles = []
    for name, start, end in PAGE_RANGES['fighting_styles']:
        overview = pdftotext(pdf, start, layout=True) + pdftotext(pdf, start + 1, layout=True)
        tiers: dict[int, str] = {}
        for raw in overview.splitlines():
            m = re.match(r'^\s*([0-6])\s{2,}(\S.*)$', raw)
            if m and int(m.group(1)) not in tiers:
                tiers[int(m.group(1))] = re.sub(r'\s{2,}', ' | ', m.group(2).strip())
        requirements = []
        for m in re.finditer(r'9 ((?:' + '|'.join(SKILLS) + r')(?: \([^)]*\))?) ?(\d)', overview):
            requirements.append({'skill': m.group(1), 'rank': int(m.group(2))})
        intro_lines = column_lines(pdf, start, start)
        intro = clean_body([l for l in intro_lines if len(l) > 40])
        lines = column_lines(pdf, start + 1, end)
        talents = parse_talents(lines)
        for t in talents:
            t['tier'] = tier_for(t['name'], tiers)
        styles.append({
            'id': slug(name),
            'name': name,
            'requirements': requirements,
            'tree': {str(k): v for k, v in sorted(tiers.items())},
            'overview': intro,
            'talents': talents,
        })
    return styles


def _norm(text: str) -> str:
    text = text.lower().replace('’', "'").replace("'s ", ' ')
    return re.sub(r'[^a-z0-9]+', ' ', text).strip()


def tier_for(talent: str, tiers: dict[int, str]) -> int | None:
    """Find a talent's row in the tree text. Names in the tree are sometimes
    shortened ("Train" for "Weapon Talent: Train") or glued together."""
    t = _norm(talent.split(':')[-1])
    for tier, row in tiers.items():
        if any(_norm(cell) == t for cell in row.split('|')):
            return tier
    for tier, row in tiers.items():
        if re.search(r'(^| )' + re.escape(t) + r'( |$)', _norm(row)):
            return tier
    for tier, row in tiers.items():
        for cell in row.split('|'):
            c = _norm(cell)
            if c and (t.startswith(c) or c.startswith(t)):
                return tier
    best = (0.0, None)
    for tier, row in tiers.items():
        for cell in row.split('|'):
            ratio = difflib.SequenceMatcher(None, t, _norm(cell)).ratio()
            if ratio > best[0]:
                best = (ratio, tier)
    return best[1] if best[0] >= 0.8 else None


def parse_talents(lines: list[str]) -> list[dict[str, Any]]:
    idx = [i for i, l in enumerate(lines) if SP_RE.match(l) and i > 0]
    talents = []
    for n, i in enumerate(idx):
        name_i = i - 1
        while name_i >= 0 and not lines[name_i]:
            name_i -= 1
        name = lines[name_i]
        if not is_heading(name):
            continue
        m = SP_RE.match(lines[i])
        cost = int(m.group(1))
        links = (m.group(2) or '').strip()
        end_i = len(lines)
        if n + 1 < len(idx):
            end_i = idx[n + 1] - 1
            while end_i > i and not lines[end_i]:
                end_i -= 1
        body_lines = lines[i + 1:end_i]
        # "N Skill Points •" is followed by the names of linked talents (single
        # choice or dependency). They can wrap onto the next few lines.
        if m.group(2) is not None or '•' in lines[i]:
            while body_lines and not body_lines[0]:
                body_lines.pop(0)
            while body_lines and body_lines[0] and len(body_lines[0]) < 40 \
                    and not body_lines[0].startswith(('9 ', 'h ', 'Gain ', '▪')):
                links = (links + ' ' + body_lines.pop(0)).strip()
                while body_lines and not body_lines[0]:
                    body_lines.pop(0)
        body = drop_sidebars(clean_body(body_lines))
        talents.append({
            'id': slug(name),
            'name': name,
            'cost': cost,
            # Linked talents (single choice or dependency). The book marks which
            # with an icon that does not survive text extraction, so keep text.
            'links': re.sub(r'\s*[•,]\s*', ', ', links).strip(', '),
            'description': body,
            'abilities': parse_abilities(body),
        })
    return dedupe(talents)


def main() -> None:
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    pdf = sys.argv[1]
    out_dir = sys.argv[2] if len(sys.argv) > 2 else os.path.join('src', 'data', 'generated')
    os.makedirs(out_dir, exist_ok=True)
    outputs = {
        'developments.json': extract_developments(pdf),
        'magic_items.json': extract_items(pdf, 'magic_items'),
        'tech_items.json': extract_items(pdf, 'tech_items'),
        'fighting_styles.json': extract_styles(pdf),
        'consumables.json': extract_consumables(pdf),
        'gear_kits.json': extract_gear_kits(pdf),
        'adventuring_gear.json': extract_adventuring_gear(pdf),
        'mounts.json': extract_mounts(pdf),
    }
    for fname, data in outputs.items():
        with open(os.path.join(out_dir, fname), 'w', encoding='utf-8') as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write('\n')
        print(f'{fname}: {len(data)} entries')


if __name__ == '__main__':
    main()
