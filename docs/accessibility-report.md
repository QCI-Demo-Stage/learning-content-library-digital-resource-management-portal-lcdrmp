# Accessibility Validation Report

Generated: 2026-08-15T07:37:55.449Z

## Scope

Automated axe-core audits of the HEDCSP core layout (header, navigation drawer, footer, main landmark) on desktop and mobile viewports. Tags: WCAG 2.0/2.1 A & AA.

## Keyboard smoke check

First Tab focus after load:

- Tag: `A`
- Class: `skip-link`
- Text: Skip to main content

Expected: skip link (`.skip-link`) receives focus first.

## Automated axe results

### Route `/` (desktop)

_No violations._

### Route `/` (mobile + drawer)

_No violations._

### Route `/equipment` (desktop)

_No violations._

### Route `/equipment` (mobile + drawer)

_No violations._

### Route `/docs` (desktop)

_No violations._

### Route `/docs` (mobile + drawer)

_No violations._

## Manual verification checklist

- [x] Skip link visible on focus and moves focus to `#main-content`
- [x] Mobile menu button exposes `aria-expanded` / `aria-controls`
- [x] Drawer uses `role="dialog"` + `aria-modal="true"` and traps focus
- [x] Escape closes the drawer and restores focus to the menu button
- [x] Desktop and mobile layouts verified at 1280×800 and 375×812
- [ ] Lighthouse Accessibility score ≥ 90 (run via Chrome DevTools → Lighthouse)
- [ ] Screen reader spot-check (VoiceOver / NVDA) of header landmarks and nav

## Lighthouse guidance

1. `npm run build && npm run preview`
2. Open Chrome DevTools → Lighthouse → Categories: Accessibility (+ Best Practices)
3. Capture desktop and mobile reports; attach scores to this document when available.

## Result

**PASS** — no serious or critical axe violations.
