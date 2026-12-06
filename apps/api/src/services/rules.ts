import type { RedFlag, Verdict } from '@scam-shield/shared';
import { analyzeUrl } from './url-analyzer.js';

interface TextRule {
  id: string;
  title: string;
  description: string;
  weight: number;
  severity: 'low' | 'medium' | 'high';
  regex: RegExp;
  mustAlsoMatch?: RegExp;
}

const URL_EXTRACT_REGEX = /https?:\/\/[^\s<>"'`]+/gi;

// Compiled once at module level for O(n) single-pass matching per rule
const TEXT_RULES: TextRule[] = [
  {
    id: 'rule-otp-pin-request',
    title: 'Asks for OTP, UPI PIN, or CVV',
    description:
      'Legitimate banks, NPCI, and UPI apps never ask you to share an OTP or enter your UPI PIN to receive money.',
    weight: 45,
    severity: 'high',
    regex:
      /\b(share\s+otp|share\s+your\s+otp|enter\s+pin|enter\s+your\s+pin|enter\s+upi\s+pin|enter\s+your\s+upi\s+pin|cvv|card\s+pin|approve\s+collect\s+request|approve\s+the\s+collect\s+request|scan\s+qr\s+to\s+receive|scan\s+code\s+to\s+receive)\b/i,
  },
  {
    id: 'rule-remote-access',
    title: 'Requests remote screen-sharing app',
    description:
      'Scammers use AnyDesk, TeamViewer, or QuickSupport to watch your screen and steal banking credentials.',
    weight: 50,
    severity: 'high',
    regex: /\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s*share)\b/i,
  },
  {
    id: 'rule-urgency-freeze',
    title: 'Creates artificial urgency or account-freeze threat',
    description:
      'Phrases threatening immediate account suspension, KYC expiry, or SIM block pressure you into acting without verifying.',
    weight: 30,
    severity: 'high',
    regex:
      /\b(account\s+blocked|account\s+suspended|account\s+frozen|account\s+will\s+be\s+blocked|kyc\s+expired|kyc\s+pending|kyc\s+suspended|within\s+24\s+hours|last\s+warning|pan\s+card\s+update|sim\s+blocked)\b/i,
  },
  {
    id: 'rule-upi-payment-lure',
    title: 'Fake cashback, refund, or lottery reward',
    description:
      'Unsolicited prize, scratch-card, or cashback claims are classic lures to trick you into approving a debit.',
    weight: 30,
    severity: 'medium',
    regex:
      /\b(won\s+rs\.?\s*\d+|won\s+₹\s*\d+|won\s+\$\s*\d+|cashback\s+credited|cashback\s+reward|cashback\s+claim|scratch\s+card|lottery\s+winner|claim\s+prize|claim\s+reward|claim\s+refund|claim\s+your\s+prize|claim\s+your\s+reward|claim\s+your\s+refund)\b/i,
  },
  {
    id: 'rule-impersonation',
    title: 'Impersonates a bank, UPI provider, or government agency',
    description:
      'Mentions trusted payment brands or regulators alongside unofficial instructions or links.',
    weight: 20,
    severity: 'medium',
    regex:
      /\b(sbi|hdfc|icici|axis\s*bank|paytm|phonepe|gpay|google\s*pay|npci|bhim|rbi|uidai|aadhaar|electricity\s*department|trai|customs\s*department)\b/i,
  },
  {
    id: 'rule-job-loan-scam',
    title: 'Suspicious easy-income, task, or instant-loan offer',
    description:
      'Promises of guaranteed daily income for simple tasks or instant zero-document loans often demand upfront fees.',
    weight: 30,
    severity: 'medium',
    regex:
      /\b(part[-\s]?time\s*job|earn\s*(?:rs\.?|₹)\s*\d+\s*(?:daily|per\s*day)|work\s*from\s*home\s*(?:daily|income)|instant\s*loan\s*approved|pre-?approved\s*loan|processing\s*fee\s*first)\b/i,
  },
  {
    id: 'rule-payment-pressure',
    title: 'Pressures immediate transfer or fee payment',
    description:
      'Demanding urgent UPI transfer, customs duty, or verification fee is a hallmark of social engineering.',
    weight: 25,
    severity: 'medium',
    regex:
      /\b(pay\s*immediately|urgent\s*(?:transfer|payment)|verification\s*fee|customs\s*(?:duty|clearance)|courier\s*held)\b/i,
  },
  {
    id: 'rule-ceo-giftcard',
    title: 'Urgent executive / boss gift-card or favor request',
    description:
      'Impersonating a manager or CEO to request confidential gift cards or urgent wire transfers is a common Business Email Compromise (BEC) scam.',
    weight: 35,
    severity: 'high',
    regex: /\b(gift\s*cards?|apple\s+cards?|google\s+play\s+cards?|amazon\s+vouchers?)\b/i,
    mustAlsoMatch:
      /\b(meeting|confidential\s+favor|urgent\s+favor|urgently|right\s+now|asap|codes?|pins?)\b/i,
  },
  {
    id: 'rule-fake-invoice-callback',
    title: 'Fake invoice or unauthorized auto-debit callback trap',
    description:
      'Scammers send fake renewal invoices or auto-debit alerts urging you to call a toll-free number to cancel and then steal banking access.',
    weight: 35,
    severity: 'high',
    regex:
      /\b(auto-?debit|auto-?renewal|subscription\s+renewed|invoice\s+paid|invoice\s+charged)\b[^.!?\n]{0,120}\b(call\s+us|call\s+now|call\s+to\s+cancel|helpline|toll-?free|refund\s+desk)\b|\b(call\s+to\s+cancel\s+this\s+charge|call\s+immediately\s+to\s+cancel|call\s+to\s+dispute\s+this\s+charge)\b/i,
  },
  {
    id: 'rule-crypto-investment-lure',
    title: 'Guaranteed-return crypto or UPI investment scheme',
    description:
      'Promises of guaranteed daily profits, doubled returns, or VIP trading groups are hallmarks of investment and Ponzi scams.',
    weight: 35,
    severity: 'high',
    regex:
      /\b(guaranteed\s+returns?|guaranteed\s+profit|guaranteed\s+roi|double\s+your\s+money|double\s+your\s+investment|100%\s+profit\s+daily|200%\s+profit|vip\s+crypto\s+group|vip\s+trading\s+group|vip\s+telegram\s+group|invest\s+₹\s*\d+|invest\s+rs\.?\s*\d+)\b/i,
  },
];

export function scoreToVerdict(score: number): Verdict {
  if (score >= 65) return 'Dangerous';
  if (score >= 25) return 'Suspicious';
  return 'Safe';
}

export interface TextRuleResult {
  score: number;
  flags: RedFlag[];
  defangedLinks: string[];
  hasUrls: boolean;
}

export async function analyzeTextContent(text: string): Promise<TextRuleResult> {
  const flags: RedFlag[] = [];
  let score = 0;

  for (const rule of TEXT_RULES) {
    const match = rule.regex.exec(text);
    if (match && (!rule.mustAlsoMatch || rule.mustAlsoMatch.test(text))) {
      score += rule.weight;
      flags.push({
        id: rule.id,
        title: rule.title,
        description: rule.description,
        matchedExcerpt: match[0].slice(0, 120),
        severity: rule.severity,
      });
    }
  }

  const rawUrls = text.match(URL_EXTRACT_REGEX) ?? [];
  const uniqueUrls = Array.from(new Set(rawUrls)).slice(0, 10);
  const hasUrls = uniqueUrls.length > 0;

  // Reduce false-positive weight on brand impersonation when no URLs, OTP/PIN/remote-access, or urgency/payment pressure are present
  const highRiskSignals = new Set([
    'rule-otp-pin-request',
    'rule-remote-access',
    'rule-urgency-freeze',
    'rule-payment-pressure',
  ]);
  const hasHighRiskSignal = flags.some((f) => highRiskSignals.has(f.id));
  if (!hasUrls && !hasHighRiskSignal) {
    const impFlag = flags.find((f) => f.id === 'rule-impersonation');
    if (impFlag) {
      score = Math.max(0, score - 15);
      impFlag.severity = 'low';
    }
  }

  if (hasUrls) {
    const urlResults = await Promise.all(uniqueUrls.map((u) => analyzeUrl(u)));
    let maxUrlScore = 0;
    const defangedLinks: string[] = [];

    for (const res of urlResults) {
      defangedLinks.push(res.defanged);
      if (res.score > maxUrlScore) maxUrlScore = res.score;
      for (const f of res.flags) {
        if (flags.length < 10) flags.push(f);
      }
    }

    score = Math.min(100, score + maxUrlScore);
    return { score, flags, defangedLinks, hasUrls: true };
  }

  return {
    score: Math.min(100, score),
    flags,
    defangedLinks: [],
    hasUrls: false,
  };
}
