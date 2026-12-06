# AI Scam Shield — Project Tasks & Design Context

## Design Context

### Users
Everyday Digital Payments & UPI Users receiving suspicious SMS, WhatsApp/Telegram messages, payment links, emails, or QR/payment screenshots. They are often under artificial urgency ("KYC expired", "account blocked in 24h", "scan QR to receive cashback") and need fast, unambiguous answers and step-by-step safe actions in English, Bengali, or Hindi.

### Brand Personality
- **3-Word Personality**: Vigilant, Sharp, Protective
- **Voice & Tone**: Authoritative yet plainspoken—never alarmist or jargon-heavy, always giving concrete next steps (e.g., "Never enter UPI PIN to receive money", "Call 1930 / report at cybercrime.gov.in").
- **Emotional Goals**: Immediate clarity and confidence under pressure, backed by visible security telemetry.

### Aesthetic Direction
- **Visual Tone**: Bold Cyber-Defense Dashboard (Cloudflare / VirusTotal feel) — high-contrast telemetry, glowing primary/status accents, frosted-glass panels over a subtle cyber-grid backdrop, and a 2-Column Command Center on desktop (Scan Studio on the left + Live Result / UPI Safety Playbook on the right) that fills the viewport cleanly.
- **Theme**: Both Light and Dark modes (defaulting to system preference) with WCAG AA contrast, CSS design tokens, and `prefers-reduced-motion` support.
- **Anti-References**: No generic cramped single-column forms, no clickable scanned links, no cluttered ad-like banners, and no celebratory confetti on risky verdicts.

### Design Principles
1. **Command-Center Clarity**: Fill desktop viewports with a balanced 2-column layout—input controls on the left, live telemetry/results or actionable UPI defense playbook on the right—collapsing cleanly to a single column down to 320px.
2. **Evidence-First Explanations**: Every verdict (`Safe` / `Suspicious` / `Dangerous`) pairs color + icon + text label with exact matched excerpts and defanged, non-clickable links.
3. **Zero-Friction Multilingual Access**: All UI copy, safety playbooks, and AI explanations adapt seamlessly across English, Bengali, and Hindi.
4. **Defense-in-Depth by Default**: Treat all scanned content as hostile—no `dangerouslySetInnerHTML`, strict CSP with nonces, and clear privacy guarantees ("nothing stored").
