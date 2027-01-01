#!/usr/bin/env python3
"""Extract structured game data from the Inversion RPG rulebook PDF.

Usage:
    python3 -I scripts/rulebook/extract.py path/to/Inversion_RPG.pdf [out_dir]

Needs `pdftotext` (poppler-utils) on PATH. Writes JSON files into out_dir
(default: src/data/generated). The hand-written tables (ancestries, skills,
armor, weapons, ...) live in src/data/*.ts and are NOT produced here; this
script handles the long lists that would be tedious to retype:

  * developments.json     Abyss Influence, Contacts & Resources, Talents & Gifts
  * magic_items.json      Magic Items chapter
  * tech_items.json       Tech Items chapter
  * fighting_styles.json  Fighting Styles chapter (talents by tier, abilities)
  * consumables.json, adventuring_gear.json, mounts.json
                          Equipment chapter tables and their description pages

The page numbers below match "Inversion RPG Beta 4.2" (PDF page = book page).
When a new beta is released, check the table of contents and update PAGES.

The book is laid out as cards: an upper-case name, one or more small upper-case
lines ("TIER 2", "6 SKILL POINTS", "ATTUNE 4 // BOOTS", "RANGE: WEAPON",
"COST: 2 ACTIONS"), then "◆" bullets. Words are read with their positions
(`pdftotext -bbox`), so a page splits cleanly into its two columns and the card
parts can be told apart by text height. Parsing is heuristic: review the output
after each run.
"""

from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
from typing import Any

# Book pages (inclusive). Card pages start after each section's intro page.
PAGES: dict[str, Any] = {
    'developments': [
        ('Abyss Influence', 218, 221),
        ('Contacts & Resources', 223, 232),
        ('Talents & Gifts', 234, 245),
    ],
    'magic_items': (302, 313),
    'tech_items': (316, 327),
    'fighting_styles': [
        ('Warrior', 248, 251),
        ('Scholar', 252, 255),
        ('Bard', 256, 259),
        ('Nomad', 260, 263),
        ('Rune Gunner', 264, 267),
        ('Engineer', 268, 271),
        ('Abyssalist', 272, 275),
        ('Crusader', 276, 283),
        ('Dragon Monk', 284, 287),
        ('Firelord', 288, 291),
        ('Shaper', 292, 295),
        ('Storm Guard', 296, 299),
    ],
    # (type, table pages, description pages)
    'consumables': [
        ('Potion', [183], [184, 185]),
        ('Scroll', [186], [186, 187, 188, 189]),
        ('Tech', [190], [190, 191, 192, 193]),
        ('Utility', [194], [195, 196, 197]),
    ],
    'adventuring_gear': [
        ('Adventure Gear', [199], [200, 201, 202, 203, 204, 205]),
        ('Mundane Gear', [206], [207]),
        ('Clothes', [208], []),
        ('Drinks', [208], []),
        ('Food', [208], []),
        ('Inns & Resting', [209], []),
    ],
    'mounts': ([212], [212, 213, 214, 215]),
}

SPLIT_X = 299  # fallback: words starting right of this are in the right-hand column

# Text heights (yMax - yMin) used by the book's styles.
HEADING = (15.3, 16.3)  # card names
META = (12.0, 13.3)  # small upper-case lines under a card name
BODY = (12.0, 15.0)  # bullets and paragraphs

ACRONYMS = {'AE', 'AI', 'RF', 'DSR', 'IFT', 'DCM', 'SMG', 'MP', 'FP', 'TL', 'II', 'III', 'IV',
            'XP', 'DNA', 'AR', 'EMP', 'UV', 'RPC', 'MP', 'FP'}
SMALL = {'of', 'the', 'and', 'a', 'an', 'to', 'in', 'on', 'or', 'for', 'with', 'by', 'at'}
COST_PHRASE = re.compile(
    r'^(?:[\d,]+s|\d+ copper|\d+s \d+ copper|\d+ \+ \d+D\d+s|\d+ x silver|N/A|Varies|Variable)$')


# ---------------------------------------------------------------- reading the PDF

class Word:
    __slots__ = ('x0', 'y0', 'x1', 'y1', 'text')

    def __init__(self, x0: float, y0: float, x1: float, y1: float, text: str):
        self.x0, self.y0, self.x1, self.y1, self.text = x0, y0, x1, y1, text

    @property
    def h(self) -> float:
        return self.y1 - self.y0


class Line:
    def __init__(self, words: list[Word]):
        self.words = sorted(words, key=lambda w: w.x0)
        self.x0 = self.words[0].x0
        self.x1 = max(w.x1 for w in self.words)
        self.y0 = min(w.y0 for w in self.words)
        self.y1 = max(w.y1 for w in self.words)
        self.h = max(w.h for w in self.words)
        self.text = ' '.join(w.text for w in self.words)
        self.page = 0

    def __repr__(self) -> str:
        return f'<{self.page} {self.x0:.0f},{self.y0:.0f} h{self.h:.1f} {self.text!r}>'


_WORDS: dict[tuple[str, int], list[Word]] = {}


def words(pdf: str, page: int) -> list[Word]:
    key = (pdf, page)
    if key not in _WORDS:
        out = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'],
                             check=True, capture_output=True, text=True).stdout
        ws = []
        for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" '
                             r'yMax="([\d.]+)">(.*?)</word>', out):
            x0, y0, x1, y1 = (float(v) for v in m.groups()[:4])
            text = html.unescape(m.group(5)).replace('\u00a0', ' ')
            # Chapter tab numbers in the margin, and page numbers.
            if re.fullmatch(r'\d{1,3}', text) and (y1 - y0 > 30 or y0 > 750):
                continue
            ws.append(Word(x0, y0, x1, y1, text))
        _WORDS[key] = ws
    return _WORDS[key]


def group_lines(ws: list[Word], tol: float = 2.5) -> list[Line]:
    groups: list[list[Word]] = []
    for w in sorted(ws, key=lambda w: w.y1):
        if groups and abs(groups[-1][-1].y1 - w.y1) < tol:
            groups[-1].append(w)
        else:
            groups.append([w])
    return [Line(g) for g in groups]


def split_x(ws: list[Word]) -> float:
    """Where the right-hand column starts: the commonest left edge mid-page.

    Margins differ between odd and even pages, and between chapters.
    """
    counts: dict[int, int] = {}
    for w in ws:
        if 240 < w.x0 < 420:
            counts[round(w.x0)] = counts.get(round(w.x0), 0) + 1
    if not counts:
        return SPLIT_X
    x, n = max(counts.items(), key=lambda kv: kv[1])
    return x - 2 if n >= 5 else SPLIT_X


def column_lines(pdf: str, start: int, end: int, auto_split: bool = False) -> list[Line]:
    """Lines of a page range in reading order: left column, then right, per page.

    Card pages split at SPLIT_X. Prose pages have their own margins
    (auto_split finds them).
    """
    out: list[Line] = []
    for page in range(start, end + 1):
        ws = words(pdf, page)
        split = split_x(ws) if auto_split else SPLIT_X
        for right in (False, True):
            for line in group_lines([w for w in ws if (w.x0 >= split) == right]):
                line.page = page
                out.append(line)
    return out


def within(h: float, rng: tuple[float, float]) -> bool:
    return rng[0] <= h <= rng[1]


def is_noise(line: Line) -> bool:
    """Page numbers, chapter tab numbers and big display text."""
    if re.fullmatch(r'\d{1,3}', line.text):
        return True
    return line.h > 18.0


# ---------------------------------------------------------------- text helpers

def title_case(text: str) -> str:
    text = text.strip()
    out = []
    for i, word in enumerate(text.split(' ')):
        parts = re.split(r'([-/])', word)
        fixed = []
        for p in parts:
            core = re.sub(r'[^A-Za-z]', '', p)
            if core.upper() in ACRONYMS and core.isupper():
                fixed.append(p)
            elif i > 0 and p.lower() in SMALL:
                fixed.append(p.lower())
            else:
                low = p.lower()
                m = re.search(r'[a-z0-9]', low)
                fixed.append(low[:m.start()] + low[m.start()].upper() + low[m.start() + 1:]
                             if m else p)
        out.append(''.join(fixed))
    s = ' '.join(out)
    return re.sub(r"(['’])S\b", r'\1s', s)


def slug(text: str) -> str:
    s = text.lower().replace('’', '').replace("'", '')
    return re.sub(r'[^a-z0-9]+', '_', s).strip('_')


def is_upper(text: str) -> bool:
    return bool(re.search(r'[A-Z]', text)) and not re.search(r'[a-z]', text)


def join_lines(lines: list[Line]) -> str:
    """Bullets ("◆", "O") become "- " lines; wrapped lines are joined."""
    paras: list[str] = []
    cur = ''
    bullet_x: float | None = None
    prev: Line | None = None
    for line in lines:
        text = line.text.strip()
        gap = line.y0 - prev.y1 if prev is not None and prev.page == line.page else 0
        m = re.match(r'^(◆|O)\s+(.*)$', text)
        if m and (m.group(1) == '◆' or line.x0 < (bullet_x or 1e9) + 30):
            if cur:
                paras.append(cur)
            cur = '- ' + m.group(2)
            bullet_x = line.x0
        elif text == '◆':
            pass
        elif cur and (gap < 8 or (bullet_x is not None and line.x0 > bullet_x + 6
                                  and cur.startswith('- '))):
            cur += ' ' + text
        else:
            if cur:
                paras.append(cur)
            cur = text
            bullet_x = None
        prev = line
    if cur:
        paras.append(cur)
    text = '\n'.join(re.sub(r'\s+', ' ', p).strip() for p in paras if p.strip())
    text = text.replace(' ,', ',').replace(' .', '.').replace(' :', ':')
    return text.replace('�', '•')


# ---------------------------------------------------------------- cards

def cards(lines: list[Line]) -> list[dict[str, Any]]:
    """Split a run of lines into cards: name, meta lines, body lines."""
    out: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    in_meta = False
    for line in lines:
        if is_noise(line):
            continue
        if within(line.h, HEADING) and is_upper(line.text) and len(line.text) > 2:
            cur = {'name': title_case(line.text), 'meta': [], 'body': [], 'page': line.page}
            out.append(cur)
            in_meta = True
            continue
        if cur is None:
            continue
        if in_meta and within(line.h, META) and is_upper(line.text):
            cur['meta'].append(line.text.replace('�', '•'))
            continue
        in_meta = False
        if within(line.h, BODY):
            cur['body'].append(line)
    return out


def take_prefixed(body: list[Line], prefix: str) -> tuple[str, list[Line]]:
    """Remove a "Prefix: ..." paragraph (it may wrap) from the start of a card body."""
    for i, line in enumerate(body):
        if line.text.startswith(prefix):
            parts = [line.text[len(prefix):].strip()]
            j = i + 1
            while j < len(body) and not body[j].text.startswith(('◆', 'Cost:', 'Requires:')) \
                    and body[j].y0 - body[j - 1].y1 < 4:
                parts.append(body[j].text)
                j += 1
            return ' '.join(parts).strip(), body[:i] + body[j:]
    return '', body


def ability_from(card: dict[str, Any]) -> dict[str, str]:
    ability: dict[str, str] = {'name': card['name']}
    other = []
    for meta in card['meta']:
        if meta.startswith('RANGE:'):
            ability['range'] = title_case(meta[len('RANGE:'):].strip())
        elif meta.startswith('COST:'):
            ability['cost'] = title_case(meta[len('COST:'):].strip())
        else:
            other.append(meta.title().replace(' Ft', ' ft'))
    if other:
        ability['usage'] = ' • '.join(other)
    effect = join_lines(card['body'])
    m = re.match(r'^- Requires: (.*?)(?:\n|$)', effect)
    if m:
        ability['requires'] = m.group(1).strip()
        effect = effect[m.end():]
    ability['effect'] = effect.strip()
    return ability


def is_ability(card: dict[str, Any]) -> bool:
    return any(m.startswith(('RANGE:', 'COST:', 'SPEED')) for m in card['meta'])


def dedupe(entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: dict[str, int] = {}
    for e in entries:
        key = e['id']
        seen[key] = seen.get(key, 0) + 1
        if seen[key] > 1:
            e['id'] = f'{key}_{seen[key]}'
    return entries


# ---------------------------------------------------------------- developments

def extract_developments(pdf: str) -> list[dict[str, Any]]:
    entries = []
    for category, start, end in PAGES['developments']:
        for card in cards(column_lines(pdf, start, end)):
            m = next((re.match(r'^(\d+) SKILL POINTS?$', x) for x in card['meta']
                      if re.match(r'^(\d+) SKILL POINTS?$', x)), None)
            if not m:
                continue
            requires, body = take_prefixed(card['body'], 'Requires:')
            entries.append({
                'id': slug(card['name']),
                'name': card['name'],
                'category': category,
                'cost': int(m.group(1)),
                'requires': requires or '-',
                'description': join_lines(body),
            })
    return dedupe(entries)


# ---------------------------------------------------------------- items

def extract_items(pdf: str, kind: str) -> list[dict[str, Any]]:
    start, end = PAGES[kind]
    items = []
    for card in cards(column_lines(pdf, start, end)):
        head = card['meta'][0] if card['meta'] else ''
        if kind == 'magic_items':
            m = re.match(r'^ATTUNE\s+(\d+|-|X)?\s*//\s*(.+)$', head)
        else:
            m = re.match(r'^TECH LEVEL\s+(\d+)\s*//\s*(.+)$', head)
        if not m:
            continue
        text = join_lines(card['body'])
        flavor, effects = [], []
        for para in text.split('\n'):
            (effects if effects or para.startswith('- ') else flavor).append(para)
        item: dict[str, Any] = {'id': slug(card['name']), 'name': card['name']}
        if kind == 'tech_items':
            item['techLevel'] = int(m.group(1))
        item['slot'] = title_case(m.group(2)).replace('(', '(').strip()
        if kind == 'magic_items':
            item['attune'] = int(m.group(1)) if m.group(1) and m.group(1).isdigit() else None
        item['flavor'] = ' '.join(flavor).strip()
        item['description'] = '\n'.join(effects).strip()
        items.append(item)
    return dedupe(items)


# ---------------------------------------------------------------- fighting styles

def extract_styles(pdf: str) -> list[dict[str, Any]]:
    styles = []
    for name, start, end in PAGES['fighting_styles']:
        lines = column_lines(pdf, start, end)
        # The opening quote runs across both columns of the first two pages.
        flavor = ' '.join(l.text for p in (start, start + 1) for l in group_lines(
            [w for w in words(pdf, p) if 18.0 <= w.h <= 18.8]))
        # Sections drawn before the first card (e.g. "Bard Influence").
        sections: list[str] = []
        first_card = next((i for i, l in enumerate(lines)
                           if within(l.h, HEADING) and is_upper(l.text)), len(lines))
        sec: list[Line] = []
        for line in lines[:first_card]:
            if 18.8 < line.h < 19.5:
                if sec:
                    sections.append(join_lines(sec))
                sections.append('### ' + line.text)
                sec = []
            elif sections and (within(line.h, BODY) or line.text.startswith('O ')):
                sec.append(line)
        if sec:
            sections.append(join_lines(sec))
        talents: list[dict[str, Any]] = []
        orphans: list[dict[str, str]] = []
        for card in cards(lines):
            tier = next((int(m.group(1)) for x in card['meta']
                         if (m := re.match(r'^TIER (\d)$', x))), None)
            if is_ability(card) and tier is None:
                ability = ability_from(card)
                if talents:
                    talents[-1]['abilities'].append(ability)
                else:
                    orphans.append(ability)
                continue
            if tier is None:
                continue
            requires, body = take_prefixed(card['body'], 'Requires:')
            cost_text, body = take_prefixed(body, 'Cost:')
            cost = re.match(r'(\d+)', cost_text)
            talents.append({
                'id': slug(card['name']),
                'name': card['name'],
                'tier': tier,
                'cost': int(cost.group(1)) if cost else 0,
                'requires': requires,
                'links': '',
                'description': join_lines(body),
                'abilities': orphans,
            })
            orphans = []
        # A talent's ability card can come before the talent in reading order
        # (other column). Move abilities to the talent that says it grants them.
        for t in talents:
            for a in list(t['abilities']):
                owner = next((o for o in talents if o is not t and re.search(
                    r'\b' + re.escape(a['name'].lower()) + r'\b', o['description'].lower())
                    and not re.search(r'\b' + re.escape(a['name'].lower()) + r'\b',
                                      t['description'].lower())), None)
                if owner:
                    t['abilities'].remove(a)
                    owner['abilities'].append(a)
        tree: dict[str, str] = {}
        for t in talents:
            tree.setdefault(str(t['tier']), [])  # type: ignore[arg-type]
        for tier in tree:
            tree[tier] = ' | '.join(t['name'] for t in talents if str(t['tier']) == tier)
        styles.append({
            'id': slug(name),
            'name': name,
            'tree': tree,
            'overview': '\n'.join([flavor] + sections).strip(),
            'talents': dedupe(talents),
        })
    return styles


# ---------------------------------------------------------------- equipment tables

def phrases(line: Line, gap: float = 7.0) -> list[tuple[float, float, str]]:
    """Runs of words on a line separated by wide gaps: (x0, x1, text)."""
    out: list[list[Word]] = []
    for w in line.words:
        if out and w.x0 - out[-1][-1].x1 < gap:
            out[-1].append(w)
        else:
            out.append([w])
    return [(g[0].x0, g[-1].x1, ' '.join(w.text for w in g)) for g in out]


def tables(pdf: str, page: int) -> list[dict[str, Any]]:
    """Tables on a page. Each has a title (first header cell), columns and rows.

    Rows are anchored on the name column; wrapped description lines and costs
    are given to the nearest row by height on the page.
    """
    lines = group_lines(words(pdf, page))
    found = []
    for i, line in enumerate(lines):
        texts = [p[2] for p in phrases(line, 5)]
        if line.h > 16 and 'Cost' in texts and len(texts) >= 3:
            found.append((i, [(p[0], p[2]) for p in phrases(line, 5)]))
    out = []
    for n, (i, header) in enumerate(found):
        stop = found[n + 1][0] if n + 1 < len(found) else len(lines)
        # Roll columns ("D20", "D6") come before the name column.
        cols = [(x, t) for x, t in header if not re.fullmatch(r'D\d+', t)]
        name_x = cols[0][0]
        rows: list[dict[str, Any]] = []
        loose: list[tuple[float, str, str]] = []  # (y, column, text)
        last_y = lines[i].y1
        for line in lines[i + 1:stop]:
            if line.h > 15.5 or not within(line.h, BODY) or line.y0 - last_y > 16:
                if rows:
                    break
                continue
            last_y = line.y1
            y = (line.y0 + line.y1) / 2
            cells: dict[str, str] = {}
            for x0, _x1, text in phrases(line):
                if x0 < name_x - 3:
                    continue  # roll numbers, chapter tab
                if COST_PHRASE.match(text) and x0 > cols[-1][0] - 60:
                    col = cols[-1][1]
                else:
                    col = cols[0][1]
                    for cx, ct in cols[:-1]:
                        if x0 >= cx - 6:
                            col = ct
                    # Centred numbers sit a little left of their header.
                    if col == cols[0][1] and re.fullmatch(r'\d+', text):
                        col = min(cols[1:-1], key=lambda c: abs(c[0] - x0))[1] \
                            if len(cols) > 2 else col
                cells[col] = (cells.get(col, '') + ' ' + text).strip()
            if cols[0][1] in cells:
                rows.append({'y': y, 'cells': cells})
            else:
                for col, text in cells.items():
                    loose.append((y, col, text))
        for y, col, text in loose:
            if not rows:
                break
            row = min(rows, key=lambda r: abs(r['y'] - y))
            if col in row['cells'] and col != cols[-1][1]:
                before = y < row['y']
                row['cells'][col] = (text + ' ' + row['cells'][col]) if before \
                    else (row['cells'][col] + ' ' + text)
            else:
                row['cells'][col] = text
        out.append({'title': cols[0][1], 'columns': [c[1] for c in cols],
                    'rows': [r['cells'] for r in rows]})
    return out


def parse_cost(text: str) -> int | None:
    m = re.fullmatch(r'([\d,]+)s', text.strip())
    return int(m.group(1).replace(',', '')) if m else None


def descriptions(pdf: str, pages: list[int], names: list[str]) -> dict[str, str]:
    """Full entries from description pages: "Name: text ..." in reading order."""
    lines: list[Line] = []
    for p in pages:
        lines += column_lines(pdf, p, p, auto_split=True)
    norm = {re.sub(r'[^a-z0-9]', '', n.lower()): n for n in names}
    out: dict[str, list[Line]] = {}
    cur: str | None = None
    for line in lines:
        if is_noise(line) or line.h > 17.5:
            continue
        m = re.match(r'^(.{3,48}?)\s?:\s*(.*)$', line.text)
        key = re.sub(r'[^a-z0-9]', '', m.group(1).lower()) if m else ''
        if m and key in norm:
            cur = norm[key]
            first = Line(line.words)
            first.page = line.page
            first.text = m.group(2)
            out[cur] = [first]
            continue
        if cur is not None and within(line.h, (11.5, 17.5)):
            if line.text.startswith('O ') or within(line.h, BODY):
                out[cur].append(line)
    return {k: join_lines(v) for k, v in out.items()}


def extract_consumables(pdf: str) -> list[dict[str, Any]]:
    items = []
    for kind, table_pages, desc_pages in PAGES['consumables']:
        rows = [r for p in table_pages for t in tables(pdf, p) if t['title'] == kind
                for r in t['rows']]
        desc = descriptions(pdf, desc_pages, [r[kind] for r in rows])
        for r in rows:
            name = r[kind]
            items.append({'id': slug(name), 'name': name, 'type': kind,
                          'summary': r.get('Description', ''),
                          'description': desc.get(name, ''),
                          'cost': parse_cost(r.get('Cost', ''))})
    return dedupe(items)


def extract_adventuring_gear(pdf: str) -> list[dict[str, Any]]:
    items = []
    for kind, table_pages, desc_pages in PAGES['adventuring_gear']:
        rows = [r for p in table_pages for t in tables(pdf, p) if t['title'] == kind
                for r in t['rows']]
        desc = descriptions(pdf, desc_pages, [r[kind] for r in rows]) if desc_pages else {}
        for r in rows:
            name = r[kind]
            carry = r.get('Carry', '')
            items.append({'id': slug(name), 'name': name, 'category': kind,
                          'carry': int(carry) if carry.isdigit() else 0,
                          'summary': r.get('Description', ''),
                          'description': desc.get(name, ''),
                          'cost': parse_cost(r.get('Cost', '')),
                          'costText': r.get('Cost', '')})
    return dedupe(items)


def layout_rows(pdf: str, page: int) -> list[list[str]]:
    text = subprocess.run(['pdftotext', '-layout', '-f', str(page), '-l', str(page), pdf, '-'],
                          check=True, capture_output=True, text=True).stdout
    return [[c.strip() for c in re.split(r'\s{2,}', raw.strip()) if c.strip()]
            for raw in text.splitlines()]


def extract_mounts(pdf: str) -> list[dict[str, Any]]:
    table_pages, card_pages = PAGES['mounts']
    # One line per row with centred cells: the plain layout text splits it best.
    header = ['Mount', 'Ride', 'Loyalty', 'Size', 'Carry Load', 'Speed', 'Cost']
    rows = []
    for p in table_pages:
        for cells in layout_rows(pdf, p):
            if re.fullmatch(r'\d+', cells[0] if cells else ''):
                cells = cells[1:]  # chapter tab number
            if len(cells) == 7 and cells[1].startswith('Ride ') and COST_PHRASE.match(cells[6]):
                rows.append(dict(zip(header, cells)))
    details = {}
    for card in cards(column_lines(pdf, card_pages[0], card_pages[-1])):
        if card['meta'] and card['meta'][0].startswith('RIDE'):
            details[slug(card['name'])] = join_lines(card['body'])
    items = []
    for r in rows:
        speed = re.match(r'(\d+)', r.get('Speed', ''))
        carry = r.get('Carry Load', '')
        items.append({
            'id': slug(r['Mount']),
            'name': r['Mount'],
            'ride': int(re.sub(r'\D', '', r.get('Ride', '')) or 0),
            'loyalty': r.get('Loyalty', ''),
            'size': r.get('Size', ''),
            'carry': int(carry) if carry.isdigit() else 0,
            'speed': int(speed.group(1)) if speed else 0,
            'description': details.get(slug(r['Mount']), ''),
            'cost': parse_cost(r.get('Cost', '')),
        })
    return dedupe(items)


# ---------------------------------------------------------------- main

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
