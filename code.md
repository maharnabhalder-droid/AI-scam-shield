# code.md — Code Standards for AI Scam Shield

## 1. Stack (locked)

| Layer | Choice |
|---|---|
| Language | TypeScript (strict mode) everywhere |
| Frontend | Next.js (App Router) + React |
| Backend | Node.js + Express (separate API service) |
| AI | LLM API called only from the backend |
| Validation | Zod (shared schemas between frontend and backend) |
| Testing | Vitest + React Testing Library (frontend), Vitest + Supertest (backend) |
| Quality | ESLint, Prettier, Husky + lint-staged, GitHub Actions CI |

## 2. Core Principles

1. **Minimum lines, maximum clarity.** If a line does not add behaviour, delete it.
2. **Small pure functions.** One function, one job, under ~25 lines.
3. **No dead code, no commented-out code, no unused dependencies.**
4. **Prefer the platform.** Use built-in JS/Next features before adding a library.
5. **Readable names over comments.** Comment only the "why", never the "what".

## 3. Efficiency (least computational time)

### Detection pipeline
- Run **cheap rule-based checks first** (URL heuristics, known scam keywords, urgency patterns, domain age/lookalike checks). Call the LLM **only when rules are inconclusive** or when an explanation is needed.
- Run independent checks in parallel with `Promise.all`.
- **Cache** repeated scans (hash of normalized input → result) using an in-memory LRU cache with TTL.
- **Stream** the LLM explanation to the UI (SSE / streaming response) so users see output immediately.
- Cap input length before processing; truncate safely.
- Set timeouts on every outbound call and fail fast with a clear message.

### Algorithms and data
- Use `Map` / `Set` for lookups (O(1)) instead of array `.includes()` in loops.
- Compile regexes once at module level, never inside functions or loops.
- Avoid nested loops over user input; keep all processing O(n).
- Avoid unnecessary copies (`structuredClone`, spread in loops).

### Frontend performance
- Default to **Server Components**; use `"use client"` only where interactivity is needed.
- **Code splitting and lazy loading:** `next/dynamic` for heavy components (charts, result panels, modals); route-level splitting by default.
- Debounce live input; never scan on every keystroke.
- Avoid unnecessary re-renders: stable props, state kept local and as low as possible. Use `memo` / `useMemo` only where profiling shows a benefit.
- Use `next/image`, `next/font`, and compress responses (gzip/brotli).
- Set a **bundle budget** (e.g., initial JS under 150 KB gzipped) and check it in CI.
- Target Lighthouse Performance 90+.

## 4. Project Structure

```
/apps
  /web                 # Next.js frontend
    /app               # routes (App Router)
    /components        # small reusable UI components
    /lib               # helpers, API client, hooks
  /api                 # Express backend
    /routes            # thin route handlers
    /services          # detection logic, LLM calls
    /middleware        # validation, rate limit, errors
/packages
  /shared              # Zod schemas and shared types
```

- Route handlers stay thin; logic lives in `services`.
- Shared types and schemas live in one place (no duplication).

## 5. TypeScript Rules
- `strict: true`, no `any` (use `unknown` and narrow).
- Infer types from Zod schemas (`z.infer`) instead of rewriting types by hand.
- Use `const`, early returns, optional chaining, and destructuring to cut lines.

## 6. Error Handling
- One centralized Express error middleware; consistent JSON error shape.
- Never leak stack traces or internal messages to the client.
- Friendly, actionable UI error states (never a blank screen).
- Graceful fallback to rule-based result if the LLM call fails.

## 7. Testing
- **Unit tests:** detection rules, URL parsing, scoring logic, utility functions.
- **Integration tests:** API endpoints with Supertest (valid, invalid, oversized, and malicious inputs), LLM client mocked.
- **Component tests:** result display, theme toggle, form validation.
- Target 80%+ coverage on detection and scoring logic.
- Tests run on every push in CI; the build fails if tests fail.

## 8. Linting, Formatting and CI
- ESLint (with `@typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `eslint-plugin-security`) and Prettier.
- Husky + lint-staged: lint and format on commit.
- GitHub Actions pipeline: install, lint, type-check, test, build, `npm audit`.
- Conventional commit messages.

## 9. Definition of Done
- [ ] Type-check, lint, and tests pass
- [ ] No unused code or dependencies
- [ ] Function sizes and naming reviewed
- [ ] Bundle budget respected
- [ ] Error and loading states handled