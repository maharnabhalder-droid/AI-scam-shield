import type { RedFlag } from '@scam-shield/shared';

const EMAIL_ADDR_REGEX = /[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/;
const AUTH_FAIL_REGEX = /\b(spf|dkim|dmarc)=(fail|softfail|temperror|permerror)\b/gi;
const BRAND_NAME_REGEX = /\b(sbi|hdfc|icici|axis|paytm|phonepe|gpay|npci|rbi|amazon|flipkart)\b/i;
const FREE_MAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'aol.com']);

export interface EmailHeaderAnalysis {
  score: number;
  flags: RedFlag[];
}

function extractDomain(lineValue: string): string | undefined {
  const match = EMAIL_ADDR_REGEX.exec(lineValue);
  return match?.[1]?.toLowerCase();
}

export function analyzeEmailHeaders(rawHeaders: string): EmailHeaderAnalysis {
  if (!rawHeaders.trim()) return { score: 0, flags: [] };

  const lines = rawHeaders.split('\n');
  let fromLine = '';
  let replyToLine = '';
  let returnPathLine = '';
  const authLines: string[] = [];

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.startsWith('from:')) fromLine = line;
    else if (lower.startsWith('reply-to:')) replyToLine = line;
    else if (lower.startsWith('return-path:')) returnPathLine = line;
    else if (lower.startsWith('authentication-results:') || lower.startsWith('received-spf:')) {
      authLines.push(line);
    }
  }

  const flags: RedFlag[] = [];
  let score = 0;

  const fromDomain = extractDomain(fromLine);
  const replyDomain = extractDomain(replyToLine);
  const returnDomain = extractDomain(returnPathLine);

  if (fromDomain && replyDomain && fromDomain !== replyDomain) {
    score += 35;
    flags.push({
      id: 'email-reply-mismatch',
      title: 'Sender and Reply-To domains do not match',
      description: `The email claims to be from ${fromDomain}, but replies go to ${replyDomain}.`,
      matchedExcerpt: `${fromLine.trim()} | ${replyToLine.trim()}`.slice(0, 180),
      severity: 'high',
    });
  }

  if (fromDomain && returnDomain && fromDomain !== returnDomain) {
    score += 20;
    flags.push({
      id: 'email-return-path-mismatch',
      title: 'Return-Path domain mismatch',
      description: `Bounce/return address (${returnDomain}) differs from sender (${fromDomain}).`,
      matchedExcerpt: returnPathLine.trim().slice(0, 180),
      severity: 'medium',
    });
  }

  if (fromLine && fromDomain && FREE_MAIL_DOMAINS.has(fromDomain) && BRAND_NAME_REGEX.test(fromLine)) {
    score += 40;
    flags.push({
      id: 'email-freemail-brand',
      title: 'Official brand name using free email account',
      description: `Banks and payment providers do not send official alerts from ${fromDomain}.`,
      matchedExcerpt: fromLine.trim().slice(0, 180),
      severity: 'high',
    });
  }

  const authCombined = authLines.join(' ');
  const authMatches = authCombined.match(AUTH_FAIL_REGEX);
  if (authMatches && authMatches.length > 0) {
    score += 35;
    flags.push({
      id: 'email-auth-fail',
      title: 'Email authentication check failed (SPF/DKIM/DMARC)',
      description: 'The sending server failed cryptographic verification, a strong sign of spoofing.',
      matchedExcerpt: authMatches.slice(0, 3).join(', '),
      severity: 'high',
    });
  }

  return { score: Math.min(100, score), flags };
}
