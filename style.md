# style.md — UI/UX Style Guide for AI Scam Shield

## 1. Theme: Light and Dark Mode
- Two modes: **Light** and **Dark**.
- Default to the user's system preference (`prefers-color-scheme`); provide a visible **toggle** in the header.
- Persist the choice (localStorage) and apply it before first paint to avoid a flash of the wrong theme (e.g., `next-themes`).
- All colors come from **CSS variables / design tokens**; no hard-coded colors in components.
- Both themes must meet **WCAG AA contrast** (4.5:1 for text).

### Suggested tokens
| Token | Light | Dark |
|---|---|---|
| `--bg` | #F8FAFC | #0B1120 |
| `--surface` | #FFFFFF | #111A2E |
| `--text` | #0F172A | #E2E8F0 |
| `--muted` | #64748B | #94A3B8 |
| `--primary` | #2563EB | #3B82F6 |
| `--safe` | #16A34A | #22C55E |
| `--warn` | #D97706 | #F59E0B |
| `--danger` | #DC2626 | #EF4444 |

## 2. Animation
- Library: **Framer Motion** (or pure CSS where enough). Keep it light via lazy loading.
- Animate only `transform` and `opacity` (GPU-friendly, no layout thrash).
- Durations: 150–300 ms for micro-interactions, up to 600 ms for page and result reveals.
- Use ease-out for entering, ease-in for exiting.
- Required animations:
  - Page and section fade/slide-in on load
  - **Scanning animation** while analysis runs (pulse or progress)
  - **Animated risk meter / score** counting up to the result
  - Result cards and explanation list staggered reveal
  - Theme toggle transition (smooth, not jarring)
  - Skeleton loaders instead of spinners where possible
- **Respect `prefers-reduced-motion`**: disable or minimize all non-essential motion.

## 3. Buttons
- Variants: **Primary, Secondary, Ghost, Danger**.
- Sizes: small, medium, large; minimum touch target **44×44 px**.
- States for every variant: default, **hover**, **focus-visible** (clear ring), **active/pressed** (slight scale-down), **disabled**, and **loading** (inline spinner, label kept, click blocked).
- Rounded corners, consistent padding, subtle shadow that lifts on hover.
- Icons (e.g., Lucide) aligned with the label; icon-only buttons need an `aria-label`.
- Transition 150–200 ms on color, shadow, and transform.

## 4. Visual Language
- Clean, trustworthy, modern security-product look; generous whitespace.
- One font family via `next/font` (e.g., Inter), clear type scale, readable line length.
- Consistent spacing scale (4/8 px grid) and radius scale.
- **Risk levels** (Safe / Suspicious / Dangerous) use color **plus** icon **plus** text label, never color alone.
- Result screen order: verdict, risk score, why it looks risky, what to do next.

## 5. Responsive Design
- Mobile-first; works from 320 px up to desktop.
- Fluid layouts with CSS grid/flex; no horizontal scroll.

## 6. Accessibility
- Full keyboard navigation and logical focus order.
- Semantic HTML first; ARIA only where needed.
- Announce scan results to screen readers (`aria-live="polite"`).
- Visible labels on all inputs, clear error messages tied to fields.
- Alt text for images, proper heading hierarchy.

## 7. Feedback States
- Empty, loading, success, and error states designed for every screen.
- Toasts or inline messages for non-blocking feedback.

## 8. Visual Theme: Cyber-Shield Glassmorphism
- Frosted-glass cards (`backdrop-filter: blur`, translucent surface, 1px subtle border) over a soft gradient background; adapt opacity and borders per theme.
- Shield motif and soft neon glow accents (primary blue/teal) used sparingly; keep text contrast AA on glass surfaces.
- Provide a solid-surface fallback where `backdrop-filter` is unsupported, and keep blur modest for performance.

## 9. Animated Risk Gauge and Shield Mascot
- **Risk gauge:** semicircular or radial SVG meter that animates from 0 to the score; color shifts Safe → Suspicious → Dangerous, with the numeric score and text label shown beside it.
- **Shield mascot:** lightweight inline SVG (no heavy assets) with states: idle (gentle float), scanning (pulse/rotate ring), safe (check mark), suspicious (shake once), dangerous (red alert).
- Both fall back to static visuals under `prefers-reduced-motion`.

## 10. Micro-Feedback
- Toasts for copy, scan complete, errors, and language/theme changes (non-blocking, auto-dismiss, dismissible by keyboard).
- A short, subtle confetti burst only on a **Safe** verdict (lazy-loaded, disabled under reduced motion). Never celebrate Suspicious or Dangerous results.
- No sound or haptics.

## 11. Multi-Language Support (English + Bengali / Hindi)
- Use `next-intl` (or equivalent) with JSON message files: `en`, `bn`, `hi`.
- Language switcher in the header; persist the choice and set `<html lang>`.
- Load Bengali and Devanagari fonts via `next/font` with `display: swap` and subsets to keep the bundle small.
- Layouts must tolerate longer strings; no hard-coded text in components.
- AI explanations are returned in the selected language.