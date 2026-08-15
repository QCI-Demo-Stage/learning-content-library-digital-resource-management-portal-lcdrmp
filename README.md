# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — React + TypeScript UI with WCAG 2.1 AA-oriented accessibility, responsive layout, and automated a11y checks.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint (React + TypeScript + Prettier) |
| `npm run typecheck` | TypeScript project build |
| `npm test` | Unit/integration tests (Vitest + jest-axe) |
| `npm run test:a11y` | Accessibility-focused unit/integration suite |
| `npm run test:e2e` | Cypress + cypress-axe against the dev server |
| `npm run test:all` | Unit tests then Cypress e2e |

## Routes

| Path | Page |
| --- | --- |
| `/` | Responsive operations dashboard |
| `/devices` | Accessible device inventory list |
| `/devices/:deviceId` | Device detail |
| `/settings` | Labeled, keyboard-friendly settings form |

## Accessibility

- Semantic landmarks, skip link, and focus-visible outlines
- Device listbox with arrow-key selection and screen-reader status updates
- Settings fieldsets with explicit labels and live-region confirmations
- Theme tokens targeting WCAG 2.1 AA contrast
- Automated coverage documented in [`docs/accessibility-test-results.md`](docs/accessibility-test-results.md)

## Folder structure

```text
src/
  components/
    layout/     # Header, Footer, Navigation, Layout shell
    devices/    # DeviceList, status badge
  pages/        # Dashboard, Devices, Device detail, Settings
  data/         # Sample device inventory
  styles/       # Global, grid, layout, shared component styles
  theme/        # Theme provider + WCAG-oriented tokens
  test/         # Vitest setup + render helpers
cypress/        # End-to-end accessibility & responsiveness specs
docs/           # Accessibility test results and remediation notes
```
