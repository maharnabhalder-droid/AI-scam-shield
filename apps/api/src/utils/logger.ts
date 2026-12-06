const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /\+\d{1,3}[-.\s]\d{10}\b|\b\d{10}\b/g;
const CARD_REGEX = /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{1,7}\b/g;
const UPI_REGEX = /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b/g;
const NEWLINE_REGEX = /[\r\n]+/g;

export function redactPii(text: string): string {
  return text
    .replace(EMAIL_REGEX, '[REDACTED_EMAIL]')
    .replace(UPI_REGEX, '[REDACTED_UPI]')
    .replace(CARD_REGEX, '[REDACTED_CARD]')
    .replace(PHONE_REGEX, '[REDACTED_PHONE]')
    .replace(NEWLINE_REGEX, ' ');
}

export function logInfo(message: string, meta: Record<string, unknown> = {}): void {
  const safeMeta = Object.fromEntries(
    Object.entries(meta).map(([k, v]) => [k, typeof v === 'string' ? redactPii(v) : v]),
  );
  console.log(
    JSON.stringify({
      level: 'info',
      ts: new Date().toISOString(),
      msg: redactPii(message),
      ...safeMeta,
    }),
  );
}

export function logError(message: string, meta: Record<string, unknown> = {}): void {
  const safeMeta = Object.fromEntries(
    Object.entries(meta).map(([k, v]) => [k, typeof v === 'string' ? redactPii(v) : v]),
  );
  console.error(
    JSON.stringify({
      level: 'error',
      ts: new Date().toISOString(),
      msg: redactPii(message),
      ...safeMeta,
    }),
  );
}
