import net from 'node:net';
import { defangUrl, type RedFlag } from '@scam-shield/shared';
import { assertSafeDnsResolution, validateExternalUrl } from '../utils/ssrf.js';

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
  'goo.gl',
  'ow.ly',
]);

const RISKY_TLDS = new Set([
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.buzz',
  '.loan',
  '.win',
  '.icu',
]);

const TRUSTED_BRANDS = new Map<string, string[]>([
  ['sbi', ['onlinesbi.sbi', 'sbi.co.in', 'sbi.bank.in']],
  ['hdfc', ['hdfcbank.com']],
  ['icici', ['icicibank.com']],
  ['axis', ['axisbank.com']],
  ['paytm', ['paytm.com']],
  ['phonepe', ['phonepe.com']],
  ['gpay', ['pay.google.com', 'google.com']],
  ['npci', ['npci.org.in']],
  ['bhim', ['bhimupi.org.in']],
  ['rbi', ['rbi.org.in']],
  ['uidai', ['uidai.gov.in']],
  ['irctc', ['irctc.co.in']],
  ['amazon', ['amazon.in', 'amazon.com']],
  ['flipkart', ['flipkart.com']],
]);

const SUSPICIOUS_PATH_REGEX = /(kyc|verify|upi|refund|claim|cashback|login|otp|wallet|reward)/i;

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min((dp[j] ?? 0) + 1, (dp[j - 1] ?? 0) + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[b.length] ?? 3;
}

function isOfficialDomain(hostname: string, officialList: string[]): boolean {
  return officialList.some((dom) => hostname === dom || hostname.endsWith(`.${dom}`));
}

export interface UrlAnalysisResult {
  score: number;
  flags: RedFlag[];
  defanged: string;
  ssrfBlocked: boolean;
}

export async function analyzeUrl(rawUrl: string): Promise<UrlAnalysisResult> {
  const defanged = defangUrl(rawUrl);
  const validation = validateExternalUrl(rawUrl);

  if (!validation.valid || !validation.parsed) {
    return {
      score: 75,
      defanged,
      ssrfBlocked: true,
      flags: [
        {
          id: 'url-unsafe-or-internal',
          title: 'Blocked or malformed link',
          description: validation.reason ?? 'The link uses an unsafe scheme or internal address.',
          matchedExcerpt: defanged.slice(0, 120),
          severity: 'high',
        },
      ],
    };
  }

  const parsed = validation.parsed;
  const hostname = parsed.hostname.toLowerCase();
  const flags: RedFlag[] = [];
  let score = 0;
  let ssrfBlocked = false;

  const dnsSafe = await assertSafeDnsResolution(hostname);
  if (!dnsSafe) {
    ssrfBlocked = true;
    score += 85;
    flags.push({
      id: 'url-ssrf-dns',
      title: 'Link resolves to private or unresolvable network',
      description: 'This domain resolves to an internal/reserved IP address or failed safe DNS resolution.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'high',
    });
  }

  if (parsed.username || parsed.password) {
    score += 35;
    flags.push({
      id: 'url-credential-trick',
      title: 'Deceptive @ credential trick in URL',
      description: 'Attackers place a trusted domain before "@" to hide the real destination.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'high',
    });
  }

  if (net.isIPv4(hostname)) {
    score += 40;
    flags.push({
      id: 'url-ip-literal',
      title: 'Raw IP address instead of domain name',
      description: 'Legitimate banks and UPI apps never send links using raw IP addresses.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'high',
    });
  }

  if (hostname.includes('xn--')) {
    score += 35;
    flags.push({
      id: 'url-punycode',
      title: 'Lookalike internationalized domain (Punycode)',
      description: 'The domain uses hidden Unicode characters to imitate a trusted brand.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'high',
    });
  }

  if (SHORTENER_HOSTS.has(hostname)) {
    score += 25;
    flags.push({
      id: 'url-shortener',
      title: 'Shortened link hides real destination',
      description: 'Scammers use URL shorteners in SMS/WhatsApp to mask phishing domains.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'medium',
    });
  }

  for (const tld of RISKY_TLDS) {
    if (hostname.endsWith(tld)) {
      score += 25;
      flags.push({
        id: 'url-risky-tld',
        title: `High-risk domain extension (${tld})`,
        description: 'Cheap or disposable domain extensions are heavily abused in payment scams.',
        matchedExcerpt: defanged.slice(0, 120),
        severity: 'medium',
      });
      break;
    }
  }

  if (parsed.protocol === 'http:') {
    score += 15;
    flags.push({
      id: 'url-insecure-http',
      title: 'Unencrypted HTTP link',
      description: 'Official banking and payment portals always use HTTPS encryption.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'medium',
    });
  }

  const labels = hostname.split('.');
  if (labels.length >= 4) {
    score += 15;
    flags.push({
      id: 'url-many-subdomains',
      title: 'Excessive subdomains',
      description: 'Multiple subdomains are often used to make a fake site look official.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'medium',
    });
  }

  // Brand impersonation / typosquatting check
  const sld = labels.length >= 2 ? (labels[labels.length - 2] ?? '') : hostname;
  for (const [brand, officialDomains] of TRUSTED_BRANDS.entries()) {
    if (isOfficialDomain(hostname, officialDomains)) {
      break;
    }
    const containsBrand = hostname.includes(brand);
    const closeTyposquat = sld.length >= 4 && levenshtein(sld, brand) <= 1;
    if (containsBrand || closeTyposquat) {
      score += 45;
      flags.push({
        id: 'url-brand-impersonation',
        title: `Possible ${brand.toUpperCase()} lookalike domain`,
        description: `The domain references "${brand}" but does not match an official ${brand.toUpperCase()} domain.`,
        matchedExcerpt: defanged.slice(0, 120),
        severity: 'high',
      });
      break;
    }
  }

  if (SUSPICIOUS_PATH_REGEX.test(parsed.pathname + parsed.search) && score > 0) {
    score += 15;
    flags.push({
      id: 'url-suspicious-path',
      title: 'Payment/KYC lure in link path',
      description: 'The URL path uses urgent payment, KYC, or reward keywords.',
      matchedExcerpt: defanged.slice(0, 120),
      severity: 'medium',
    });
  }

  return {
    score: Math.min(100, score),
    flags,
    defanged,
    ssrfBlocked,
  };
}
