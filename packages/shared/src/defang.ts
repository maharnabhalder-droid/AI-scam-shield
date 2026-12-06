const URL_REGEX = /https?:\/\/[^\s<>"'`]+/gi;

/**
 * Defangs a single URL so it cannot be accidentally clicked or auto-linked.
 * Example: https://sbi-kyc.example.com/login -> hxxps://sbi-kyc[.]example[.]com/login
 */
export function defangUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const schemeDefanged = trimmed
    .replace(/^https:\/\//i, 'hxxps://')
    .replace(/^http:\/\//i, 'hxxp://');

  const slashIdx = schemeDefanged.indexOf('/', 8);
  const hostPart = slashIdx === -1 ? schemeDefanged : schemeDefanged.slice(0, slashIdx);
  const rest = slashIdx === -1 ? '' : schemeDefanged.slice(slashIdx);
  return `${hostPart.replace(/\./g, '[.]')}${rest}`;
}

/**
 * Extracts and defangs unique URLs found in arbitrary text.
 */
export function extractDefangedUrls(text: string, limit = 20): string[] {
  const matches = text.match(URL_REGEX);
  if (!matches) return [];
  const unique = new Set<string>();
  for (const m of matches) {
    unique.add(defangUrl(m));
    if (unique.size >= limit) break;
  }
  return Array.from(unique);
}
