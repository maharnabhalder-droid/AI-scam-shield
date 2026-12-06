import crypto from 'node:crypto';
import type {
  DetectionSource,
  GeminiAnalysis,
  RedFlag,
  ScanRequest,
  ScanResult,
} from '@scam-shield/shared';
import { normalizeText } from '../utils/normalize.js';
import { LruTtlCache } from './cache.js';
import { analyzeEmailHeaders } from './email-analyzer.js';
import type { GeminiClient } from './gemini.js';
import { sanitizeImageBase64 } from './image-sanitizer.js';
import { buildFallbackAnalysis } from './localized-fallback.js';
import { analyzeTextContent, scoreToVerdict } from './rules.js';
import { analyzeUrl } from './url-analyzer.js';

export interface PipelineDeps {
  cache: LruTtlCache;
  gemini: GeminiClient;
}

export interface StreamCallbacks {
  onStage?: (stage: string) => void;
  onToken?: (chunk: string) => void;
}

function buildCacheKey(req: ScanRequest, normalizedBody: string): string {
  return LruTtlCache.buildKey([req.type, req.language, normalizedBody]);
}

export async function runScanPipeline(
  req: ScanRequest,
  deps: PipelineDeps,
  callbacks?: StreamCallbacks,
): Promise<ScanResult> {
  const start = Date.now();
  callbacks?.onStage?.('normalizing');

  let normalizedForCache = '';
  let contentForLlm = '';
  let cleanCaption = '';
  let ruleScore = 0;
  let ruleFlags: RedFlag[] = [];
  let defangedLinks: string[] = [];
  let imagePngBase64: string | undefined;

  if (req.type === 'text') {
    const clean = normalizeText(req.content, 10_000);
    normalizedForCache = clean;
    contentForLlm = clean;

    const cached = deps.cache.get(buildCacheKey(req, normalizedForCache));
    if (cached) {
      return { ...cached, cached: true, scanId: crypto.randomUUID(), durationMs: Date.now() - start };
    }

    callbacks?.onStage?.('analyzing_rules');
    const res = await analyzeTextContent(clean);
    ruleScore = res.score;
    ruleFlags = res.flags;
    defangedLinks = res.defangedLinks;
  } else if (req.type === 'url') {
    const cleanUrl = normalizeText(req.url, 2_048);
    normalizedForCache = cleanUrl;
    contentForLlm = cleanUrl;

    const cached = deps.cache.get(buildCacheKey(req, normalizedForCache));
    if (cached) {
      return { ...cached, cached: true, scanId: crypto.randomUUID(), durationMs: Date.now() - start };
    }

    callbacks?.onStage?.('analyzing_url');
    const res = await analyzeUrl(cleanUrl);
    ruleScore = res.score;
    ruleFlags = res.flags;
    defangedLinks = [res.defanged];
  } else if (req.type === 'email') {
    const cleanHeaders = normalizeText(req.headers, 10_000);
    const cleanBody = normalizeText(req.body, 10_000);
    normalizedForCache = `${cleanHeaders}\n---\n${cleanBody}`;
    contentForLlm = `Headers:\n${cleanHeaders}\n\nBody:\n${cleanBody}`;

    const cached = deps.cache.get(buildCacheKey(req, normalizedForCache));
    if (cached) {
      return { ...cached, cached: true, scanId: crypto.randomUUID(), durationMs: Date.now() - start };
    }

    callbacks?.onStage?.('analyzing_email');
    const [headerRes, bodyRes] = await Promise.all([
      Promise.resolve(analyzeEmailHeaders(cleanHeaders)),
      analyzeTextContent(cleanBody),
    ]);
    ruleScore = Math.min(100, headerRes.score + bodyRes.score);
    ruleFlags = [...headerRes.flags, ...bodyRes.flags].slice(0, 10);
    defangedLinks = bodyRes.defangedLinks;
  } else if (req.type === 'screenshot') {
    cleanCaption = req.caption ? normalizeText(req.caption, 500) : '';
    const imageHash = crypto.createHash('sha256').update(req.imageBase64).digest('hex');
    normalizedForCache = `${imageHash}:${cleanCaption}`;

    const cached = deps.cache.get(buildCacheKey(req, normalizedForCache));
    if (cached) {
      return { ...cached, cached: true, scanId: crypto.randomUUID(), durationMs: Date.now() - start };
    }

    callbacks?.onStage?.('sanitizing_image');
    const [sanitized, captionRes] = await Promise.all([
      sanitizeImageBase64(req.imageBase64, req.mimeType),
      cleanCaption
        ? analyzeTextContent(cleanCaption)
        : Promise.resolve({ score: 0, flags: [], defangedLinks: [], hasUrls: false }),
    ]);
    imagePngBase64 = sanitized.pngBase64;
    ruleScore = captionRes.score;
    ruleFlags = captionRes.flags;
    defangedLinks = captionRes.defangedLinks;
    contentForLlm = cleanCaption || 'Analyze the uploaded payment/message screenshot for scam signs.';
  }

  // Efficiency-first: skip Gemini only when rules are overwhelmingly decisive on English text/url/email;
  // for screenshots, non-English explanations, or scores below 75 (including 0/100 subtle scams), invoke Gemini with fallback.
  const shouldCallGemini =
    req.type === 'screenshot' || req.language !== 'en' || ruleScore < 75;

  let finalAnalysis: GeminiAnalysis | null = null;
  let source: DetectionSource = 'rules';

  if (shouldCallGemini) {
    callbacks?.onStage?.('analyzing_ai');
    finalAnalysis = await deps.gemini.analyze({
      inputType: req.type,
      language: req.language,
      content: contentForLlm,
      ruleScore,
      ruleFlags,
      imagePngBase64,
    });
    source = finalAnalysis ? 'hybrid' : 'gemini-fallback';
  }

  if (!finalAnalysis) {
    const verdict =
      req.type === 'screenshot' && !cleanCaption ? 'Uncertain' : scoreToVerdict(ruleScore);
    finalAnalysis = buildFallbackAnalysis({
      verdict,
      riskScore: ruleScore,
      redFlags: ruleFlags,
      language: req.language,
      inputType: req.type,
    });
  }

  // Stream explanation summary chunks for progressive UI rendering
  if (callbacks?.onToken) {
    const words = finalAnalysis.summary.split(' ');
    for (let i = 0; i < words.length; i += 4) {
      callbacks.onToken(`${words.slice(i, i + 4).join(' ')} `);
    }
  }

  const result: ScanResult = {
    ...finalAnalysis,
    scanId: crypto.randomUUID(),
    inputType: req.type,
    language: req.language,
    source,
    cached: false,
    defangedLinks,
    durationMs: Date.now() - start,
  };

  deps.cache.set(buildCacheKey(req, normalizedForCache), result);
  return result;
}
