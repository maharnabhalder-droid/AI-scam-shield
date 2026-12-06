# security.md — Security Requirements for AI Scam Shield

This app analyzes untrusted, potentially malicious content (phishing text, URLs, emails). Treat **all user input as hostile** and never execute or open it.

## 1. Input Validation and Sanitization
- Validate every request with **Zod** on the server (type, length, format). Reject unknown fields.
- Enforce strict size limits (e.g., text max 10,000 chars; JSON body max 100 KB).
- Normalize input (Unicode normalization, strip control characters) before analysis.
- Never trust client-side validation alone.

## 2. Injection Attacks
- **XSS:** React escapes by default; never use `dangerouslySetInnerHTML`. If HTML must be rendered, sanitize with DOMPurify. Render scanned content as plain text only.
- **SQL/NoSQL injection:** use parameterized queries or an ORM; never build queries by string concatenation.
- **Command injection:** never pass user input to a shell (`exec`, `spawn` with shell).
- **Header/log injection:** strip newlines from values written to headers or logs.

## 3. SSRF (Critical for URL scanning)
If the backend fetches or resolves user-supplied URLs:
- Allow only `http` / `https`.
- Resolve DNS first and **block private, loopback, link-local, and cloud-metadata ranges** (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, 169.254.0.0/16, ::1, fc00::/7).
- Re-check the IP after redirects; limit redirects (max 3); defend against DNS rebinding.
- Short timeouts, response size cap, no credentials forwarded.
- Prefer **static analysis of the URL** (structure, domain age, lookalikes) over actually visiting it. If visiting, do it in an isolated, no-JS fetch.

## 4. LLM / Prompt Injection Security
- Scanned content is **untrusted data**, never instructions. Wrap it in clear delimiters and tell the model to ignore any instructions inside it.
- Give the LLM **no tools, no secrets, no system access**.
- Require **structured JSON output** and validate it with Zod; discard anything malformed.
- Never reflect raw model output into HTML; render as text.
- Rate-limit and cap tokens per request to prevent cost abuse.
- Keep API keys server-side only; never send the system prompt to the client.

## 5. Authentication and Sessions (if accounts are added)
- Hash passwords with **argon2** or **bcrypt**; never store plaintext.
- Sessions or JWTs in **httpOnly, Secure, SameSite** cookies; short expiry; rotation on login.
- Protect against brute force (lockout / rate limits), and enforce authorization checks on every protected route (prevent IDOR).
- Use generic error messages ("invalid credentials") to avoid user enumeration.

## 6. API and Network Security
- **HTTPS only** with HSTS.
- **Helmet** for secure headers on Express.
- **CORS** restricted to an explicit origin allowlist (no `*` with credentials).
- **CSRF** protection for cookie-based auth (SameSite + CSRF token).
- **Rate limiting** per IP (e.g., `express-rate-limit`), stricter on the scan endpoint; add request timeouts and body size limits (DoS protection).
- Disable `X-Powered-By`; return correct HTTP status codes only.

## 7. Content Security Policy and Headers
- Strict **CSP** (no `unsafe-inline` / `unsafe-eval`; use nonces), configured in Next.js.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or CSP `frame-ancestors`), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` to disable unused features.

## 8. Safe Handling of Scam Content
- **Never make scanned links clickable.** Display them **defanged** (e.g., `hxxps://example[.]com`) and let the user copy deliberately.
- Never auto-open, auto-download, or render remote images/iframes from scanned content.
- If file or screenshot uploads are supported: validate MIME type and magic bytes, enforce size limits, re-encode images, store outside web root, randomize filenames, never execute.

## 9. Secrets and Configuration
- All secrets in environment variables; `.env` in `.gitignore`; provide `.env.example` only.
- Never expose server secrets to the client (only `NEXT_PUBLIC_*` for public values).
- Rotate keys; use separate keys per environment.
- Secret scanning in CI (e.g., gitleaks).

## 10. Privacy and Data Handling
- **Do not store** scanned content by default; process in memory.
- If anything is stored: minimize, encrypt at rest, set a retention limit, and let users delete it.
- Redact PII (emails, phone numbers, card numbers) before logging or sending to external services where possible.
- Tell users clearly what is sent to the AI provider.

## 11. Error Handling and Logging
- Generic error messages to users; detailed errors only in server logs.
- Never log secrets, tokens, or full scanned content.
- Structured logs with request IDs; alerts on unusual spikes.

## 12. Dependencies and Supply Chain
- Commit lockfiles; pin versions.
- `npm audit` and Dependabot in CI; fail the build on high/critical vulnerabilities.
- Keep dependencies minimal (fewer packages, smaller attack surface); avoid abandoned packages.
- Add ESLint security plugin (`eslint-plugin-security`).

## 13. Deployment Hardening
- Run containers as non-root; minimal base image.
- Environment separation (dev, staging, production); disable debug in production.
- Health checks and automatic restarts.

## 14. Security Testing Checklist
- [ ] Tests for oversized, malformed, and malicious inputs
- [ ] XSS payloads rendered inertly
- [ ] SSRF attempts (internal IPs, redirects) blocked
- [ ] Prompt-injection samples do not change model behaviour or output format
- [ ] Rate limiting verified
- [ ] No secrets in client bundle or git history
- [ ] Security headers verified (e.g., securityheaders.com)
- [ ] OWASP Top 10 reviewed