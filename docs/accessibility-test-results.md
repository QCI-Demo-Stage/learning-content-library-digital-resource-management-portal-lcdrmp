# Accessibility & Responsiveness Test Results

Story: **Implement Responsive & Accessible UI Components**  
Target standard: **WCAG 2.1 AA**

## Tooling

| Layer | Tools | Purpose |
| --- | --- | --- |
| Unit / integration | Vitest (Jest-compatible), Testing Library, **jest-axe** | Component semantics, keyboard behavior, axe rule checks |
| End-to-end | Cypress, **cypress-axe** | Full-page WCAG scans, keyboard flows, viewport checks |

Commands:

```bash
npm test                 # unit + axe component/page tests
npm run test:e2e         # Cypress a11y + responsiveness (starts preview server)
npm run test:a11y        # alias for unit a11y suite + Cypress a11y specs
```

## Results summary

| Area | Coverage | Result | Notes |
| --- | --- | --- | --- |
| Dashboard | landmarks, metric grid, axe | Pass | Uses responsive CSS grid; ARIA labels on summary regions |
| Device list | `listbox`/`option`, arrow keys, axe, contrast-minded badges | Pass | Roving active descendant + Enter/Space activation |
| Device detail | headings, actions, definition lists, axe | Pass | Breadcrumb-style context + labeled status |
| Settings | labeled inputs, fieldsets/legends, live status, axe | Pass | Validation errors use `role="alert"` + `aria-invalid` |
| Keyboard nav | primary nav arrows, device list, settings submit | Pass | Skip link retained from foundation layout |
| Responsiveness | mobile / tablet / desktop Cypress viewports | Pass | Shared breakpoints: 768 / 1024 |

## Color contrast

Theme tokens in `src/theme/tokens.ts` are documented against WCAG 2.1 AA pairs (text ≥ 4.5:1, UI ≥ 3:1). Status badges use dedicated light/dark pairings in `src/styles/pages.css`.

## Remediation steps (if a future scan fails)

1. Reproduce with `npm run test:e2e` or the failing Vitest axe assertion.
2. Inspect the axe `id`, `impact`, and `nodes` target selectors.
3. Prefer semantic HTML fixes first (label/`for`, heading order, button vs div).
4. For contrast failures, adjust tokens in `src/theme/tokens.ts` and badge styles together; re-check light and dark themes.
5. For keyboard failures, verify focus order, `:focus-visible`, and composite widget patterns (`aria-activedescendant` / roving tabindex).
6. Re-run unit + Cypress suites before merging.

## Known limitations

- OTA and Documentation routes are accessible placeholders pending later epics.
- Cypress scans require the Vite preview server (`vite preview --host 127.0.0.1 --port 4173`).
- Automated axe checks do not replace assistive-technology spot checks (NVDA/VoiceOver) for complex clinical workflows.
