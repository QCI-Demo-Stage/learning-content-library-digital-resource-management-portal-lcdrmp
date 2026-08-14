# HEDCSP Web Portal (Frontend)

Healthcare Equipment Digital Configuration & Support Portal — React + TypeScript frontend foundation.

This repository delivers a production-ready scaffold: Vite tooling, strict TypeScript, ESLint + Prettier, accessible core layout (header / navigation / footer), responsive CSS Grid system, WCAG-oriented theming, and sample unit tests.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

## Getting started

```bash
# Clone the repository
git clone <repository-url> hedcsp-web
cd hedcsp-web

# Install dependencies
npm install

# Start the development server
npm run dev

# Production build
npm run build
npm run preview
```

Open the printed local URL (typically `http://localhost:5173`).

## Available scripts

| Script                  | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Start Vite development server with HMR         |
| `npm run build`         | Type-check and build for production            |
| `npm run preview`       | Preview the production build locally           |
| `npm run lint`          | Run ESLint (React, TypeScript, a11y, Prettier) |
| `npm run lint:fix`      | Auto-fix ESLint issues where possible          |
| `npm run format`        | Format the codebase with Prettier              |
| `npm run format:check`  | Check formatting without writing               |
| `npm run typecheck`     | Run the TypeScript project build (no emit)     |
| `npm test`              | Run unit tests once (Vitest + Testing Library) |
| `npm run test:watch`    | Run tests in watch mode                        |
| `npm run test:coverage` | Run tests with coverage reporting              |

## Folder structure

```text
src/
  components/
    layout/           # Header, Footer, Navigation, Layout shell
  styles/
    global.css        # Base typography, focus, app shell
    grid.css          # Responsive grid / layout utilities
  theme/
    tokens.ts         # Design tokens (WCAG-oriented palettes)
    ThemeProvider.tsx # Theme context + CSS variable application
  test/
    setup.ts          # Vitest / jest-dom setup
    test-utils.tsx    # Render helpers with ThemeProvider
  App.tsx             # Home / scaffold composition
  main.tsx            # Application entry
public/               # Static assets (favicon, etc.)
```

### Component organization

- **Layout components** live under `src/components/layout` and are re-exported from `index.ts`.
- Prefer **feature folders** under `src/components/<feature>` as new domains (OTA, docs, devices) are added.
- Shared types and helpers belong in `src/types` and `src/utils` when introduced.
- Import with the `@/` path alias (mapped to `src/`).

## Architecture notes

- **Stack:** React 19, TypeScript (strict), Vite 8
- **Layout:** Semantic `header` / `nav` / `main` / `footer`, skip link, ARIA landmarks and labels
- **Responsive system:** CSS Grid + Flexbox utilities with breakpoints:
  - Mobile: default (&lt; 768px)
  - Tablet: ≥ 768px
  - Desktop: ≥ 1024px
- **Theming:** CSS custom properties applied by `ThemeProvider` (light / dark). Tokens target **WCAG 2.1 AA** contrast for text and interactive controls.
- **Accessibility:** `eslint-plugin-jsx-a11y`, visible `:focus-visible` styles, keyboard-operable navigation, `prefers-reduced-motion` support

## Coding standards

- **TypeScript only** — do not add JavaScript source files.
- **Strict compiler options** enabled (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, etc.).
- **ESLint** enforces React Hooks, JSX a11y, TypeScript recommended type-checked rules, and Prettier as an error.
- **Prettier** is the single formatter (see `.prettierrc.json`).
- Prefer semantic HTML and accessible names over ARIA when native elements suffice.
- Keep components focused; colocate CSS next to the component when scoped.

### Linting & formatting locally

```bash
npm run lint
npm run format
npm run typecheck
```

IDE tip: install the recommended VS Code extensions (ESLint + Prettier). Format on save is enabled via `.vscode/settings.json`.

## Testing

Unit tests use **Vitest** (Jest-compatible API) and **React Testing Library**.

```bash
npm test
npm run test:watch
```

Sample coverage lives beside layout components:

- `Header.test.tsx` — banner landmark, nav links, menu expand/collapse, theme toggle
- `Footer.test.tsx` — contentinfo landmark and footer navigation
- `Navigation.test.tsx` — link rendering, keyboard activation, list structure

Use `renderWithProviders` from `src/test/test-utils.tsx` so components under test receive `ThemeProvider`.

## Contribution guidelines

1. Create a feature branch from the team default branch:
   - `feature/<ticket-or-short-name>`
   - `fix/<ticket-or-short-name>`
   - `chore/<short-name>`
2. Keep commits focused and descriptive.
3. Before opening a pull request, run:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
4. Ensure UI changes remain keyboard accessible and preserve contrast.
5. Prefer small PRs with a clear summary of user-facing impact.
6. Do not commit secrets, credentials, or environment files containing sensitive values.

### Branching model

- `main` (or team default) — production-ready
- Short-lived feature / fix branches merge via pull request
- Avoid long-lived personal branches; rebase or merge often from the default branch

## License

Proprietary — Internal HEDCSP project use unless otherwise stated by the organization.
