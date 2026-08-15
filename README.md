# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — React + TypeScript with responsive, WCAG 2.1 AA–oriented UI for dashboard, devices, device detail, and settings.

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

| Script                  | Description                                              |
| ----------------------- | -------------------------------------------------------- |
| `npm run build`         | Type-check and create a production build in `dist/`      |
| `npm run preview`       | Preview the production build locally                     |
| `npm run lint`          | Run ESLint                                               |
| `npm run typecheck`     | Run the TypeScript project references build              |
| `npm test`              | Unit/integration tests (Vitest + Testing Library + axe)  |
| `npm run test:e2e`      | Cypress accessibility + responsiveness (preview server)  |
| `npm run test:a11y`     | Unit a11y suite, build, then Cypress e2e                 |
| `npm run test:coverage` | Vitest coverage report                                   |

## Primary routes

| Path                   | Purpose                                      |
| ---------------------- | -------------------------------------------- |
| `/`                    | Responsive dashboard with fleet metrics      |
| `/devices`             | Accessible device inventory list + filters   |
| `/devices/:deviceId`   | Device detail with labeled actions           |
| `/settings`            | Profile, notifications, accessibility prefs  |

## Accessibility & responsiveness

- Semantic landmarks, skip link, focus-visible styles
- Device list `listbox`/`option` keyboard selection
- Settings form labels, fieldsets, live status, validation alerts
- Theme tokens targeted to WCAG 2.1 AA contrast
- Breakpoints: mobile `<768`, tablet `≥768`, desktop `≥1024`

See [docs/accessibility-test-results.md](docs/accessibility-test-results.md) for tooling, results, and remediation guidance.

## Folder structure

```text
src/
  components/
    layout/       # Header, Footer, Navigation, Layout shell
    dashboard/    # Dashboard metrics + panels
    devices/      # DeviceList, DeviceDetail
    settings/     # SettingsForm
  pages/          # Route-level page compositions
  data/           # Sample device inventory
  styles/         # Global, grid, layout, page styles
  theme/          # ThemeProvider + WCAG-oriented tokens
  test/           # Vitest setup + render helpers
cypress/          # E2E accessibility and responsiveness specs
docs/             # Accessibility test results documentation
```

## Coding standards

- TypeScript only
- Prefer semantic HTML and ARIA over div-only structures
- Colocate unit tests as `*.test.tsx`
- Path alias: `@/...` → `src/...`

## License

Proprietary — internal HEDCSP project use unless otherwise specified.
