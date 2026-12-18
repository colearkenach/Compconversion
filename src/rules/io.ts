import { normalizeCharacter, uid, type Character } from './character'

export const EXPORT_KIND = 'inversion-character'

export function exportCharacter(c: Character): string {
  return JSON.stringify({ kind: EXPORT_KIND, version: 1, character: c }, null, 2)
}

/** Parse an exported file (one character, a list, or a bare character object). */
export function importCharacters(text: string, keepIds = false): Character[] {
  const data = JSON.parse(text)
  const raw: unknown[] = Array.isArray(data)
    ? data
    : data?.kind === EXPORT_KIND
      ? [data.character]
      : Array.isArray(data?.characters)
        ? data.characters
        : [data]
  return raw.map(r => {
    const c = normalizeCharacter(r)
    if (!keepIds) c.id = uid()
    return c
  })
}
