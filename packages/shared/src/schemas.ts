import { z } from 'zod';

export const MAX_TEXT_LENGTH = 10_000;
export const MAX_URL_LENGTH = 2_048;
export const MAX_HEADERS_LENGTH = 10_000;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB raw image limit
export const MAX_IMAGE_BASE64_LENGTH = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 64;

export const ScanTypeSchema = z.enum(['text', 'url', 'email', 'screenshot']);
export type ScanType = z.infer<typeof ScanTypeSchema>;

export const LanguageSchema = z.enum(['en', 'bn', 'hi']);
export type Language = z.infer<typeof LanguageSchema>;

export const VerdictSchema = z.enum(['Safe', 'Suspicious', 'Dangerous', 'Uncertain']);
export type Verdict = z.infer<typeof VerdictSchema>;

export const SeveritySchema = z.enum(['low', 'medium', 'high']);
export type Severity = z.infer<typeof SeveritySchema>;

export const AllowedImageMimeSchema = z.enum(['image/png', 'image/jpeg', 'image/webp']);
export type AllowedImageMime = z.infer<typeof AllowedImageMimeSchema>;

export const TextScanInputSchema = z
  .object({
    type: z.literal('text'),
    content: z.string().trim().min(1, 'Message text is required').max(MAX_TEXT_LENGTH),
    language: LanguageSchema.default('en'),
  })
  .strict();

export const UrlScanInputSchema = z
  .object({
    type: z.literal('url'),
    url: z.string().trim().min(1, 'URL is required').max(MAX_URL_LENGTH),
    language: LanguageSchema.default('en'),
  })
  .strict();

export const EmailScanInputSchema = z
  .object({
    type: z.literal('email'),
    headers: z.string().trim().max(MAX_HEADERS_LENGTH).default(''),
    body: z.string().trim().min(1, 'Email body is required').max(MAX_TEXT_LENGTH),
    language: LanguageSchema.default('en'),
  })
  .strict();

export const ScreenshotScanInputSchema = z
  .object({
    type: z.literal('screenshot'),
    imageBase64: z.string().min(1, 'Screenshot image is required').max(MAX_IMAGE_BASE64_LENGTH),
    mimeType: AllowedImageMimeSchema,
    caption: z.string().trim().max(500).optional(),
    language: LanguageSchema.default('en'),
  })
  .strict();

export const ScanRequestSchema = z.discriminatedUnion('type', [
  TextScanInputSchema,
  UrlScanInputSchema,
  EmailScanInputSchema,
  ScreenshotScanInputSchema,
]);
export type ScanRequest = z.infer<typeof ScanRequestSchema>;

export const RedFlagSchema = z
  .object({
    id: z.string().min(1).max(64),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(400),
    matchedExcerpt: z.string().max(240),
    severity: SeveritySchema,
  })
  .strict();
export type RedFlag = z.infer<typeof RedFlagSchema>;

export const GeminiAnalysisSchema = z
  .object({
    verdict: VerdictSchema,
    riskScore: z.number().int().min(0).max(100),
    summary: z.string().min(1).max(600),
    redFlags: z.array(RedFlagSchema).max(10),
    actions: z.array(z.string().min(1).max(300)).min(1).max(8),
    spotTip: z.string().min(1).max(400),
  })
  .strict();
export type GeminiAnalysis = z.infer<typeof GeminiAnalysisSchema>;

export const DetectionSourceSchema = z.enum(['rules', 'hybrid', 'gemini-fallback']);
export type DetectionSource = z.infer<typeof DetectionSourceSchema>;

export const ScanResultSchema = GeminiAnalysisSchema.extend({
  scanId: z.string().min(1),
  inputType: ScanTypeSchema,
  language: LanguageSchema,
  source: DetectionSourceSchema,
  cached: z.boolean(),
  defangedLinks: z.array(z.string().max(300)).max(20),
  durationMs: z.number().nonnegative(),
}).strict();
export type ScanResult = z.infer<typeof ScanResultSchema>;

export const ApiErrorSchema = z
  .object({
    error: z
      .object({
        code: z.string().min(1),
        message: z.string().min(1),
        requestId: z.string().optional(),
      })
      .strict(),
  })
  .strict();
export type ApiError = z.infer<typeof ApiErrorSchema>;
