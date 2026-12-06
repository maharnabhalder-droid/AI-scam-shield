// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const MULTI_SPACE_REGEX = /[ \t]{2,}/g;
const MULTI_NEWLINE_REGEX = /\n{3,}/g;

/**
 * Normalizes untrusted text: NFC Unicode normalization, strips control chars,
 * and caps length before any rule or LLM processing.
 */
export function normalizeText(raw: string, maxLength: number): string {
  const nfc = raw.normalize('NFC');
  const cleaned = nfc
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(/\r\n/g, '\n')
    .replace(MULTI_SPACE_REGEX, ' ')
    .replace(MULTI_NEWLINE_REGEX, '\n\n')
    .trim();

  return cleaned.length > maxLength ? cleaned.slice(0, maxLength) : cleaned;
}
