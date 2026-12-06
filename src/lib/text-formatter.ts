export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function toTitleCaseName(rawName: string): string {
  const cleaned = normalizeWhitespace(rawName);
  if (!cleaned) return '';

  const lowerWords = new Set(['dan', 'di', 'ke', 'dari', 'yang', 'of', 'the', 'and', 'bin', 'binti']);
  return cleaned
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      if (index > 0 && lowerWords.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed);
}

export function sanitizeFileName(name: string): string {
  const safe = normalizeWhitespace(name)
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');
  return safe || 'Peserta';
}
