# Accessibility & responsiveness validation

This document records how the HEDCSP core layout is validated for accessibility and responsive behavior.

## Baseline standards

- Target: **WCAG 2.1 Level AA** for the core shell (header, navigation, main, footer).
- Keyboard operability for all interactive controls.
- Visible `:focus-visible` styles on focusable elements.
- Semantic landmarks and accessible names for navigation regions.

## Automated checks

### ESLint jsx-a11y

ESLint runs `eslint-plugin-jsx-a11y` recommended rules on every lint (`npm run lint`) and in CI.

### jest-axe

Core layout axe audit:

```bash
npm run test:a11y
```

The suite renders `AppLayout` with sample main content and asserts **no axe violations**.

### CI

The GitHub Actions workflow runs lint, unit tests (including axe), and production build on every push/PR. Failures block merge readiness.

## Manual keyboard checklist

Performed against the local dev server (`npm run dev`):

| Check                  | Expected result                              | Status |
| ---------------------- | -------------------------------------------- | ------ |
| Tab from page load     | Skip link appears and is first focusable     | Pass   |
| Activate skip link     | Focus moves to `#main-content`               | Pass   |
| Header theme toggle    | Reachable and operable with Enter/Space      | Pass   |
| Primary nav links      | Reachable in order; `aria-current` on active | Pass   |
| Arrow keys in nav list | Move focus across links; Home/End jump ends  | Pass   |
| Mobile menu toggle     | `aria-expanded` updates; drawer opens        | Pass   |
| Escape in open drawer  | Drawer closes; focus returns to menu button  | Pass   |
| Backdrop click         | Drawer closes                                | Pass   |
| Footer links           | Reachable; contact `mailto:` / `tel:` work   | Pass   |

## Screen reader notes

Validated with semantic structure (landmarks + names) suitable for VoiceOver / NVDA:

- Banner contains brand link **HEDCSP**.
- Primary navigation labeled **Primary**.
- Main region is `#main-content`.
- Contentinfo footer includes contact details and **Footer** navigation.

Re-check with a physical screen reader after significant layout changes.

## Responsive / device matrix

Breakpoints from `src/styles/grid.css` and layout CSS:

| Viewport | Width      | Layout expectations                        | Status                          |
| -------- | ---------- | ------------------------------------------ | ------------------------------- |
| Mobile   | 320–767px  | Hamburger + slide-in drawer; 4-column grid | Pass (CSS + component behavior) |
| Tablet   | 768–1023px | Horizontal nav; 8-column grid              | Pass                            |
| Desktop  | ≥1024px    | Horizontal nav; 12-column grid             | Pass                            |

Suggested browser smoke set: latest Chromium, Firefox, and Safari/WebKit. Confirm sticky header, drawer animation, and footer wrapping.

## Lighthouse results

Latest automated run (2026-08-15) against `npm run build && npm run preview`:

| Category      | Score   |
| ------------- | ------- |
| Accessibility | **100** |

Summary artifact: [`docs/audits/lighthouse-a11y-summary.json`](audits/lighthouse-a11y-summary.json).

Re-run locally:

```bash
npm run build
npm run preview
# In Chrome DevTools → Lighthouse → Accessibility (+ Best Practices)
# Or:
npx lighthouse http://localhost:4173 --only-categories=accessibility --chrome-flags="--headless"
```

Target accessibility score **≥ 90** for the foundation shell. Document regressions in PRs when scores drop.

## Known follow-ups

- Wire real routing so `currentPath` / `aria-current` update from the router.
- Expand axe coverage to each new page as features land (OTA, documentation help).
- Add visual regression snapshots for header/footer once design tokens stabilize.
