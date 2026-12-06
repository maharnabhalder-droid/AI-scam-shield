# AI Scam Shield: Detect, Explain & Prevent Digital Scams

**AI Scam Shield** is a security-first, multilingual web application built for **Everyday Digital Payments & UPI Users**. It detects phishing messages, fraudulent payment links, spoofed emails, and suspicious payment screenshots, explains **why** the content looks risky with exact matched excerpts, and provides clear, actionable next steps.

## Architecture Overview

- **`packages/shared`**: Shared Zod schemas (`ScanRequestSchema`, `GeminiAnalysisSchema`, `ScanResultSchema`), inferred TypeScript types, and URL defanging utilities.
- **`apps/api`**: Express + TypeScript backend service with Helmet, strict CORS, rate limiting, PII-redacting structured logging, SSRF protection, `sharp` image re-encoding, an O(n) rule-based detection engine, LRU+TTL caching, and server-side Google Gemini API integration with SSE streaming and deterministic fallback.
- **`apps/web`**: Next.js (App Router) + React + TypeScript frontend featuring a Cyber-Shield glassmorphism UI, Light/Dark mode (`next-themes`), English/Bengali/Hindi localization, animated SVG Risk Gauge & Shield Mascot, `prefers-reduced-motion` support, and non-clickable defanged link display.

## How the Hybrid Detection Pipeline Works

1. **Input Normalization & Validation**: Every request is strictly validated with Zod (`.strict()`, rejecting unknown fields), Unicode-normalized (NFC), control-character stripped, and length-capped.
2. **LRU + TTL Cache**: Repeated scans (keyed by SHA-256 of normalized input + type + language) return immediately from an in-memory LRU cache.
3. **Fast Rule-Based Checks (Parallel)**:
   - **UPI & Social Engineering Rules**: Detects OTP/UPI PIN/CVV requests, remote-access apps (`AnyDesk`, `TeamViewer`), KYC/account-freeze urgency, fake cashback/lottery lures, and job/loan scams.
   - **URL & SSRF Analyzer**: Blocks private/loopback/metadata IPs (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, etc.) including DNS resolution checks; flags URL shorteners, risky TLDs, Punycode (`xn--`), credential `@` tricks, and typosquatted Indian banking/UPI brands.
   - **Email Header Analyzer**: Detects `From` vs `Reply-To`/`Return-Path` mismatches, free-mail brand spoofing, and `SPF`/`DKIM`/`DMARC` failures.
   - **Image Sanitizer**: Verifies magic bytes (PNG/JPEG/WebP), enforces 5 MB limit, and re-encodes to stripped PNG in memory via `sharp`.
4. **Gemini AI Enrichment & Graceful Fallback**: When rules are inconclusive, a screenshot is uploaded, or localized explanations are needed, the backend calls Gemini with `<UNTRUSTED_CONTENT>` delimiters, zero tools, and strict JSON schema validation. If Gemini is unavailable or fails, the pipeline falls back to localized rule-based explanations.

## Setup & Scripts

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Add your GEMINI_API_KEY in .env (optional; rule-based fallback works without it)

# 3. Build shared package
npm run build --workspace=packages/shared

# 4. Run development servers (web :3000 + api :4000)
npm run dev
```

### Other Scripts

- `npm run lint` — ESLint (TypeScript, React Hooks, jsx-a11y, security plugin)
- `npm run type-check` — Strict TypeScript check across all workspaces
- `npm test` — Vitest unit, Supertest integration, and React Testing Library component tests
- `npm run build` — Production build for shared, api, and web

## Demo Script (5 Sample Inputs)

1. **Dangerous (Text/SMS — Fake KYC + Lookalike Link)**:
   - Input: `"URGENT: Dear SBI customer, your YONO KYC is expired and account will be blocked within 24 hours. Share OTP or update immediately at https://sbi-kyc-update.xyz/login"`
   - Outcome: **Dangerous** (Score 90+), flags OTP request, urgency threat, brand impersonation, and risky `.xyz` domain; displays defanged `hxxps://sbi-kyc-update[.]xyz/login` and 1930 / `cybercrime.gov.in` reporting steps.
2. **Suspicious (URL — Shortened Cashback Link)**:
   - Input: `"https://bit.ly/claim-upi-now"`
   - Outcome: **Suspicious**, flags URL shortener hiding real destination and payment/claim lure.
3. **Dangerous (Email — Spoofed Bank Headers + Remote Access)**:
   - Headers: `From: "HDFC Support" <alerts@gmail.com>\nReply-To: verify@hdfc-kyc.top\nAuthentication-Results: spf=fail; dkim=fail`
   - Body: `"Install AnyDesk and share your OTP to unblock your UPI ID."`
   - Outcome: **Dangerous**, flags Reply-To mismatch, freemail brand spoofing, SPF/DKIM failure, and remote-access app request.
4. **Safe (Text/SMS — Legitimate Bank Debit Alert)**:
   - Input: `"Your A/c XX4812 is debited for INR 250.00 via UPI on 06-Dec-26. If not done by you, call 1800-11-2211 or check your official bank app."`
   - Outcome: **Safe** (Score < 25), triggers subtle confetti burst and safe verification reminder.
5. **Screenshot Upload (Multimodal)**:
   - Upload any PNG/JPEG/WebP screenshot of a suspicious QR payment request with caption `"They asked me to scan this QR code to receive ₹5,000 cashback"`.
   - Outcome: Image magic-byte validated and re-encoded via `sharp`; Gemini multimodal + caption rules flag the "scan QR to receive money" scam pattern.

### Demo Notes

- **Offline / No-Key Mode**: If `GEMINI_API_KEY` is omitted or the Gemini API is unreachable, all text, URL, and email scans still return full localized (`en`, `bn`, `hi`) red flags and dynamic summaries. Uncaptioned screenshots without AI return **`Uncertain`** so users are never falsely reassured with `Safe`.
- **Subtle Scams**: Try `"I'm stuck in a meeting, need a confidential favor — buy 5 Apple cards urgently"`, `"Your Norton subscription auto-debit $399 — call to cancel"`, or `"Join our VIP crypto group for 100% profit daily"`.

## Evaluation Criteria Mapping

| Criterion | Implementation Highlights | Key Files |
| --- | --- | --- |
| **Detection Accuracy & Explainability** | Hybrid O(n) rules + Gemini AI (`ruleScore < 75` always enriched), subtle scam rules (BEC gift-cards, fake invoice callback, crypto/UPI Ponzi), `Uncertain` verdict for unverified screenshots, exact matched excerpts, localized red flags & dynamic summaries (`en`/`bn`/`hi`). | [pipeline.ts](apps/api/src/services/pipeline.ts), [rules.ts](apps/api/src/services/rules.ts), [localized-fallback.ts](apps/api/src/services/localized-fallback.ts) |
| **Security & Privacy** | Zero-storage architecture, non-clickable defanged links, fail-closed SSRF & DNS checks, `sharp` magic-byte & EXIF-strip re-encoding, `<UNTRUSTED_CONTENT>` tag stripping, `x-goog-api-key` header auth, `trust proxy`, Helmet, rate limiting, PII-redacting logs, 0 high/critical `npm audit` vulnerabilities. | [ssrf.ts](apps/api/src/utils/ssrf.ts), [gemini.ts](apps/api/src/services/gemini.ts), [image-sanitizer.ts](apps/api/src/services/image-sanitizer.ts), [app.ts](apps/api/src/app.ts) |
| **Accessibility & UX** | `:focus-visible` ring, `role="tablist"` with `aria-controls`, roving `tabIndex`, and `ArrowLeft`/`ArrowRight` navigation, 44×44px touch targets, `prefers-reduced-motion`, Light/Dark theme, trilingual UI (`en`/`bn`/`hi`), Server Component hero + CSS animations (<140 kB First Load JS). | [globals.css](apps/web/app/globals.css), [ScanForm.tsx](apps/web/components/ScanForm.tsx), [Toast.tsx](apps/web/components/Toast.tsx), [page.tsx](apps/web/app/page.tsx) |
| **Testing & CI Quality** | 0 ESLint errors/warnings (`@next/eslint-plugin-next`, `security`, `jsx-a11y`), strict TypeScript, Vitest + Supertest + RTL unit/integration/component tests, ≥80% coverage enforced on `apps/api/src/services` in CI. | [ci.yml](.github/workflows/ci.yml), [rules.test.ts](apps/api/src/__tests__/rules.test.ts), [api.test.ts](apps/api/src/__tests__/api.test.ts), [components.test.tsx](apps/web/src/__tests__/components.test.tsx) |
