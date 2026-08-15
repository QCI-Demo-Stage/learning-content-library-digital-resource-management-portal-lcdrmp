# Accessibility & Responsiveness Validation

This document records how the HEDCSP core layout is audited for accessibility and
responsiveness. Automated checks run locally and in CI; manual checks are required
before release of layout changes.

## Automated checks

### 1. axe-core

```bash
npm run build
npm run a11y:axe
```

- Scans `http://127.0.0.1:4173/` (or `PREVIEW_URL`)
- Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`
- Exits non-zero on violations
- Writes `docs/a11y-reports/axe-report.json`

### 2. Lighthouse (accessibility category)

```bash
npm run build
npm run a11y:lighthouse
```

- Mobile form factor (375×667)
- Fails if accessibility score &lt; `0.9` (override with `A11Y_MIN_SCORE`)
- Writes JSON/HTML under `docs/a11y-reports/`

### 3. ESLint jsx-a11y

```bash
npm run lint
```

Static checks catch common issues (labels, ARIA, anchors) during development and CI.

## Manual keyboard checklist

Perform on Home with the layout shell visible:

1. **Skip link** — Tab once; “Skip to main content” appears; Enter moves focus to `#main-content`.
2. **Header brand** — Enter activates Home.
3. **Desktop nav** (≥768px) — Tab through Primary links; `aria-current="page"` on active route.
4. **Mobile menu** (&lt;768px) —
   - Open via “Open navigation menu”
   - Focus moves into the dialog
   - Tab cycles inside the drawer (focus trap)
   - Escape / close button / backdrop closes and restores focus
5. **Footer links** — Reachable and activatable via keyboard.

## Screen reader smoke test

| Platform | Tool                 | Expected                                                  |
| -------- | -------------------- | --------------------------------------------------------- |
| macOS    | VoiceOver            | Banner, navigation, main, contentinfo landmarks announced |
| Windows  | NVDA                 | Same landmarks; dialog announced when drawer opens        |
| Mobile   | TalkBack / VoiceOver | Menu button name/state; drawer title “Menu”               |

## Device & browser matrix

Verify the core layout (header brand, nav/drawer, footer) does not overflow or hide
controls on:

| Viewport        | Examples              |
| --------------- | --------------------- |
| Mobile ~375px   | Chrome, Safari iOS    |
| Tablet ~768px   | Chrome, Safari iPad   |
| Desktop ≥1280px | Chrome, Firefox, Edge |

Checks:

- Logo + wordmark remain legible
- Desktop nav visible ≥768px; hamburger below
- Drawer slides in without covering focus rings incorrectly
- Footer stacks on small screens; three columns on desktop

## Known baselines (initial foundation)

| Check                                                          | Status                       |
| -------------------------------------------------------------- | ---------------------------- |
| Skip link                                                      | Implemented                  |
| Landmark roles (`banner`, `navigation`, `main`, `contentinfo`) | Implemented                  |
| Mobile drawer dialog + focus trap                              | Implemented                  |
| `:focus-visible` outlines                                      | Implemented                  |
| `prefers-reduced-motion`                                       | Implemented                  |
| axe / Lighthouse scripts                                       | Implemented (`npm run a11y`) |

### Initial audit results (local foundation run)

| Tool                              | Result                     |
| --------------------------------- | -------------------------- |
| axe-core (WCAG 2 A/AA + 2.1 A/AA) | **0 violations**           |
| Lighthouse accessibility (mobile) | **0.99** (threshold ≥ 0.9) |

Re-run automated scans after any layout change and attach report summaries to the PR.
