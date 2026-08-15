# Accessibility & Responsiveness Test Results

Story: **Implement Responsive & Accessible UI Components** (`2fe90092-4133-42d0-b637-01432d7973ae`)  
Standard: **WCAG 2.1 AA**  
Date: **2026-08-15**

## Tooling

| Layer                                | Tooling                                  | Command                          |
| ------------------------------------ | ---------------------------------------- | -------------------------------- |
| Unit / integration (Jest-compatible) | Vitest + Testing Library + **jest-axe**  | `npm test` / `npm run test:a11y` |
| End-to-end                           | **Cypress** + **cypress-axe** + axe-core | `npm run test:e2e`               |

Vitest provides a Jest-compatible API (`describe`/`it`/`expect`) so axe assertions via `jest-axe` run in the existing Vite foundation without a second unit-test runner.

## Coverage map

| Task          | Component / page   | Automated checks                                                      |
| ------------- | ------------------ | --------------------------------------------------------------------- |
| Settings      | `SettingsPage`     | axe violations, labeled controls, keyboard save, validation alerts    |
| Device detail | `DeviceDetailPage` | axe violations, status semantics, keyboard back navigation            |
| Device list   | `DeviceList`       | axe violations, listbox ARIA, arrow-key selection, live region counts |
| Dashboard     | `Dashboard`        | axe violations, responsive metric grid, keyboard device actions       |
| Integration   | `App` portal shell | cross-view navigation + axe on dashboard/settings/devices/detail      |
| E2E           | Cypress suite      | mobile / tablet / desktop viewports + keyboard flows + form labels    |

## Latest results

### Unit & integration (`npm test`)

- **8** files passed
- **30** tests passed
- **0** axe violations on Settings, Device Detail, Device List, Dashboard, and portal integration views

### Cypress e2e (`npm run test:e2e`)

- **5** specs passed in `cypress/e2e/accessibility.cy.ts`
- Viewports validated: iPhone 6, iPad 2, 1280×720
- Keyboard navigation across Dashboard → Devices → Device Detail → Settings verified
- Form controls on Settings confirmed labeled and focusable

## Remediation log

| Finding                                                                                                               | Source          | Remediation                                                                                            |
| --------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| `aria-allowed-role` on dashboard metric `<article role="listitem">`                                                   | jest-axe        | Replaced with semantic `<ul>/<li>` wrappers around metric articles                                     |
| Duplicate landmark names on Devices page (`section` + nested `DeviceList` section sharing heading)                    | jest-axe        | Nested list container changed to a non-landmark `<div>`                                                |
| Intermittent `color-contrast` on `.button--primary` under Cypress Electron (especially while entrance animations run) | cypress-axe     | Deepened primary token to `#064a45` (~10:1 on white); Cypress disables CSS animations before axe scans |
| Primary nav links hidden in jsdom / mobile header                                                                     | RTL integration | Tests open the mobile menu control before navigating                                                   |

## Manual screen-reader checklist (recommended)

1. Navigate Dashboard metrics and “Needs attention” actions with VoiceOver / NVDA.
2. Confirm Device List announces option count changes when filtering.
3. Confirm Settings validation errors are spoken via `role="alert"`.
4. Confirm Device Detail status (`role="status"`) and back button accessible name.

## How to re-run

```bash
npm install
npm test
npm run test:e2e
```
