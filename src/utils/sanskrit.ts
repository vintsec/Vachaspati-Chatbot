/**
 * Normalizes Sanskrit and English text for robust searching and matching.
 * Strips footnote markers, diacritics, punctuation variations, and collapses whitespace.
 */
export function normalizeSanskritText(str: string): string {
  if (!str) return "";
  return str
    .replace(/\[\^?\d+\]/g, "") // remove footnotes like [^1], [1]
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip combining diacritics
    .toLowerCase()
    .replace(/['‘’`]/g, "'") // unify apostrophes
    .replace(/["“”]/g, '"') // unify quotes
    .replace(/[^\w\s]/g, " ") // replace punctuation with space
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}
