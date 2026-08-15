# HEDCSP Frontend

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) web frontend.

This repository is the production-ready React + TypeScript foundation for the HEDCSP portal: core layout (header, navigation, footer), responsive CSS Grid, WCAG-oriented theming, and enforced lint/format/test tooling.

## Prerequisites

- Node.js 20+ (22 LTS recommended)
- npm 10+

## Getting started

```bash
# Clone the repository
git clone <repository-url>
cd <repository-directory>

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Other scripts

| Script                  | Description                                     |
| ----------------------- | ----------------------------------------------- |
| `npm run dev`           | Start Vite development server                   |
| `npm run build`         | Type-check and create a production build        |
| `npm run preview`       | Preview the production build locally            |
| `npm run lint`          | Run ESLint (React, TypeScript, a11y, Prettier)  |
| `npm run lint:fix`      | Auto-fix ESLint issues where possible           |
| `npm run format`        | Format files with Prettier                      |
| `npm run format:check`  | Check Prettier formatting without writing       |
| `npm run typecheck`     | Run the TypeScript project build check          |
| `npm test`              | Run Jest unit tests                             |
| `npm run test:watch`    | Run Jest in watch mode                          |
| `npm run test:coverage` | Run Jest with coverage report                   |
| `npm run test:a11y`     | Run accessibility-focused Jest suites           |
| `npm run test:e2e`      | Run Cypress a11y/responsive checks against Vite |
| `npm run cy:open`       | Open Cypress interactive runner                 |

## Folder structure

```text
src/
  components/
    layout/           # Header, Footer, Navigation, AppLayout
    devices/          # Accessible DeviceList listbox
  pages/              # Dashboard, Devices, Device Detail, Settings
  data/               # Sample device fixtures
  hooks/              # Hash routing helpers
  styles/
    global.css        # Base styles, skip link, focus styles
    grid.css          # Responsive CSS Grid / layout utilities
  theme/              # Theme tokens + ThemeProvider (CSS variables)
  test/               # Jest setup and mocks
  App.tsx             # Application shell + hash routes
  main.tsx            # Entry point
cypress/              # Cypress + axe end-to-end accessibility tests
docs/                 # Accessibility test results and remediation notes
public/               # Static assets
```

### Component organization

- **Layout components** live under `src/components/layout` and are the shared chrome for all pages.
- **Pages** compose layout + feature content and remain thin until feature modules are added.
- **Feature modules** (future) should be added as `src/features/<feature-name>/` with co-located components, hooks, and tests.
- **Shared UI** (future) belongs in `src/components/ui/`.

## Architecture notes

### Layout & accessibility

- Semantic landmarks: `<header role="banner">`, `<nav aria-label="...">`, `<main>`, `<footer role="contentinfo">`.
- Skip link to `#main-content` for keyboard users.
- Primary navigation supports arrow-key, Home, and End movement between links.
- Mobile navigation uses an `aria-expanded` menu toggle.

### Responsive grid

Breakpoints:

| Name    | Width                   |
| ------- | ----------------------- |
| Mobile  | `< 768px` (4 columns)   |
| Tablet  | `≥ 768px` (8 columns)   |
| Desktop | `≥ 1024px` (12 columns) |

Use `.container`, `.grid`, and column span utilities from `src/styles/grid.css`.

### Theming

- Theme tokens are defined in `src/theme/theme.ts`.
- `ThemeProvider` applies tokens as CSS custom properties and persists the preference in `localStorage`.
- Light and dark palettes are tuned for WCAG 2.1 AA contrast for normal text (≥ 4.5:1) on their respective surfaces.
- Toggle the theme from the header control.

## Coding standards

- **TypeScript only** — do not add plain JavaScript source files.
- **Strict TypeScript** — `strict` and additional safety flags are enabled in `tsconfig.app.json`.
- **ESLint** — React, React Hooks, JSX A11y, TypeScript ESLint recommended rules, plus Prettier as an ESLint rule.
- **Prettier** — single quotes, trailing commas, 80-character print width (see `.prettierrc.json`).
- Prefer semantic HTML and accessible names for interactive controls.
- Keep components focused; co-locate styles and tests with the component when practical.

### Suggested PR checklist

- [ ] `npm run lint` passes
- [ ] `npm run format:check` passes
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes
- [ ] UI remains keyboard-accessible and responsive

## Testing

Tests use **Jest**, **React Testing Library**, **jest-axe**, and **Cypress + cypress-axe**.

Coverage includes:

- Layout landmarks/ARIA and keyboard navigation
- Dashboard, Device List, Device Detail, and Settings pages
- Color-contrast-safe theme tokens and responsive grid behavior
- Documented results in `docs/accessibility-test-results.md`

```bash
npm test
npm run test:a11y
npm run test:coverage
npm run test:e2e
```

## Contribution guidelines

1. Create a feature branch from the default branch:
   ```bash
   git checkout -b feature/<short-description>
   ```
2. Keep commits focused and descriptive.
3. Run lint, format check, typecheck, and tests before opening a pull request.
4. Prefer small PRs that deliver one vertical slice (component, styles, tests, docs).
5. Do not commit secrets, credentials, or local environment files.
6. Use conventional branch prefixes when helpful: `feature/`, `fix/`, `chore/`, `docs/`.

### Branching model

- `main` — stable, releasable history
- `feature/*` — new work
- `fix/*` — bug fixes
- Short-lived branches; rebase or merge via pull request after review

## Tech stack

- React 19 + TypeScript
- Vite
- ESLint 9 (flat config) + Prettier
- Jest + React Testing Library + jest-axe
- Cypress + cypress-axe (WCAG 2.1 AA checks)
- CSS custom properties (theming) + CSS Grid (layout)

## License

Proprietary — internal HEDCSP project use unless otherwise specified by the organization.
