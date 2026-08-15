# Accessibility & Responsiveness Test Results

Story: Implement Responsive & Accessible UI Components  
Target standard: **WCAG 2.1 AA**

## Tooling

| Layer | Tooling | Scope |
| --- | --- | --- |
| Unit / integration | Vitest (Jest-compatible API) + Testing Library + **jest-axe** | ARIA roles, keyboard selection, labeled forms, axe rule set |
| End-to-end | **Cypress** + **cypress-axe** + Testing Library commands | Full-page WCAG checks, keyboard flows, viewport breakpoints |

> Note: The project foundation uses Vitest. Tests intentionally keep a Jest-compatible assertion style and use `jest-axe` so accessibility checks align with the story’s Jest + axe requirement without maintaining a second unit-test runner.

## How to run

```bash
# Unit + integration (includes axe)
npm test

# End-to-end accessibility + responsiveness (starts Vite, then Cypress)
npm run test:e2e
```

## Coverage map

| Area | Assertions |
| --- | --- |
| Dashboard | Landmark headings, summary grid tiles, axe scan |
| Device list | `listbox` / `option` roles, arrow-key + Space selection, font-size floor, axe scan |
| Device detail | Breadcrumb, labeled actions, keyboard focus order, not-found state, axe scan |
| Settings | Fieldset legends, `htmlFor` labels, live-region save status, theme toggles, axe scan |
| Responsiveness | Cypress viewports: 375×812, 768×1024, 1280×800 |

## Results summary

| Suite | Result | Notes |
| --- | --- | --- |
| Vitest unit/integration | **26/26 passed** | Includes jest-axe scans for dashboard, devices, detail, settings, and device list |
| Cypress e2e a11y | **7/7 passed** | Mobile/tablet/desktop dashboard scans, keyboard nav, listbox selection, detail + settings |

Last verified locally with `npm test` and `npm run test:e2e`.

## Known remediation patterns applied

1. **Nested interactive controls** — Removed links from inside `role="option"` items. Selection stays on the listbox; details open via Enter or a separate button to avoid axe `nested-interactive` failures.
2. **Unlabeled form controls** — Settings and device filters use explicit `<label htmlFor>` associations and `aria-describedby` hints.
3. **Focus visibility** — Global `:focus-visible` outline uses the theme focus token (`--color-focus`) meeting ≥3:1 UI contrast.
4. **Color is not the only status cue** — Status badges include text labels plus a decorative indicator.
5. **Keyboard operability** — Primary nav supports arrow keys/Home/End; device listbox supports Arrow/Home/End/Space/Enter; settings controls participate in natural tab order.
6. **Live regions** — Selection and save confirmations use `role="status"` + `aria-live="polite"`.
7. **Responsive layout** — CSS Grid breakpoints at 768px and 1024px; Cypress validates key pages at mobile/tablet/desktop widths.

## Follow-up recommendations

- Re-run Cypress against production builds (`npm run preview`) before release.
- Add visual regression snapshots if design tokens change.
- Include screen-reader smoke checks (NVDA/VoiceOver) in UAT for device listbox announcements.
