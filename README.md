# HEDCSP Frontend

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) web frontend.

This repository is the React + TypeScript foundation for the HEDCSP portal: core layout (header, navigation drawer, footer), responsive CSS Grid, WCAG-oriented theming, ESLint/Prettier tooling, and CI that fails on lint or build errors.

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

### Scripts

| Script                  | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Start Vite development server                  |
| `npm run build`         | Type-check and create a production build       |
| `npm run preview`       | Preview the production build locally           |
| `npm run lint`          | Run ESLint (React, TypeScript, a11y, Prettier) |
| `npm run lint:fix`      | Auto-fix ESLint issues where possible          |
| `npm run format`        | Format files with Prettier                     |
| `npm run format:check`  | Check Prettier formatting without writing      |
| `npm run typecheck`     | Run the TypeScript project build check         |
| `npm test`              | Run Jest unit tests                            |
| `npm run test:a11y`     | Run Jest accessibility (axe) tests             |
| `npm run test:watch`    | Run Jest in watch mode                         |
| `npm run test:coverage` | Run Jest with coverage report                  |

## Folder structure

```text
src/
  assets/               # Static images and media imported by the app
  components/
    layout/             # Header, Footer, Navigation, AppLayout
  hooks/                # Shared React hooks (placeholder for growth)
  pages/                # Route-level page views (HomePage scaffold)
  styles/
    global.css          # Base styles, skip link, focus styles
    grid.css            # Responsive CSS Grid / layout utilities
  theme/                # Theme tokens + ThemeProvider (CSS variables)
  test/                 # Jest setup and mocks
  utilities/            # Pure helpers (formatting, etc.)
  App.tsx               # Application shell
  main.tsx              # Entry point
public/                 # Public static assets (favicon)
docs/                   # Project documentation (accessibility notes)
.github/workflows/      # CI pipeline definitions
```

### Naming conventions

- **Components**: PascalCase files and exports (`Header.tsx`, `export function Header`).
- **Hooks**: `use` prefix (`useTheme.ts`).
- **Utilities**: camelCase functions in camelCase files (`formatContact.ts`).
- **CSS**: Co-locate component styles as `ComponentName.css`.
- **Tests**: `*.test.tsx` / `*.a11y.test.tsx` next to the subject or under `__tests__/`.
- **TypeScript only** — do not add plain JavaScript source files.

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
- Mobile/tablet navigation uses a slide-in drawer with `aria-expanded`, backdrop dismiss, and Escape to close.
- Automated axe checks cover the core layout (`npm run test:a11y`). See [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).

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

## CI/CD pipeline

GitHub Actions workflow: [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

On every push and pull request the pipeline:

1. Installs dependencies with `npm ci`
2. Runs ESLint (`npm run lint`) — **fails the job on lint errors**
3. Runs Prettier check (`npm run format:check`)
4. Runs TypeScript check (`npm run typecheck`)
5. Runs unit tests including axe accessibility tests
6. Runs production build (`npm run build`) — **fails the job on build errors**

Locally mirror CI before opening a PR:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test -- --ci --coverage --watchAll=false
npm run build
```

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
- [ ] CI workflow is green on the PR branch

## Testing

Tests use **Jest**, **React Testing Library**, and **jest-axe**.

Layout coverage:

- `src/components/layout/__tests__/Header.test.tsx`
- `src/components/layout/__tests__/Footer.test.tsx`
- `src/components/layout/__tests__/Navigation.test.tsx`
- `src/components/layout/__tests__/AppLayout.a11y.test.tsx`

They cover rendering, landmarks/ARIA, keyboard navigation, the mobile drawer, and axe baseline checks.

```bash
npm test
npm run test:a11y
npm run test:coverage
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
- CSS custom properties (theming) + CSS Grid (layout)
- GitHub Actions (lint + build CI)

## License

Proprietary — internal HEDCSP project use unless otherwise specified by the organization.
