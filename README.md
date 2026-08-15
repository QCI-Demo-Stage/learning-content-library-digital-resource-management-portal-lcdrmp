# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — React + TypeScript foundation with accessible core layout, responsive grid, and theming.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

## Setup

```bash
git clone <repository-url>
cd hedcsp-web-portal
npm install
```

## Scripts

| Command                 | Description                                     |
| ----------------------- | ----------------------------------------------- |
| `npm run dev`           | Start Vite development server                   |
| `npm run build`         | Type-check and produce production build         |
| `npm run preview`       | Preview the production build                    |
| `npm run lint`          | Run ESLint                                      |
| `npm run lint:fix`      | Run ESLint with auto-fix                        |
| `npm run format`        | Format files with Prettier                      |
| `npm run format:check`  | Check Prettier formatting                       |
| `npm run typecheck`     | Run TypeScript project references build         |
| `npm test`              | Run unit tests (Vitest + React Testing Library) |
| `npm run test:watch`    | Run tests in watch mode                         |
| `npm run test:coverage` | Run tests with coverage report                  |

## Running the app

```bash
npm run dev
```

Open the URL printed in the terminal (typically `http://localhost:5173`).

## Folder structure

```text
src/
  components/
    layout/           # Header, Footer, Navigation, AppLayout
    dashboard/        # Responsive dashboard metrics & attention list
    devices/          # Accessible device list (keyboard listbox)
  hooks/              # Shared React hooks (reserved)
  pages/              # Settings, Devices, Device Detail pages
  data/               # Sample device inventory for UI development
  styles/             # Global CSS, grid system, design tokens
  theme/              # Theme tokens + ThemeProvider (CSS variables)
  test/               # Test setup, shared utilities, a11y integration tests
  utils/              # Shared helpers (reserved)
  App.tsx             # Portal shell with view navigation
  main.tsx            # Entry point
cypress/              # Cypress + axe end-to-end accessibility suites
docs/                 # Accessibility test results & remediation notes
public/               # Static assets
```

### Component organization

- Layout components live under `src/components/layout/<Name>/`.
- Each component folder includes the component, styles, tests, and a barrel `index.ts`.
- Feature modules should follow the same colocation pattern as features are added.

## Architecture notes

- **Bundler:** Vite
- **UI:** React 19 + TypeScript (strict)
- **Layout:** Semantic HTML5 landmarks (`header`, `nav`, `main`, `footer`) with ARIA labels
- **Grid:** CSS Grid / Flexbox utilities in `src/styles/grid.css`
- **Theming:** CSS custom properties applied via `ThemeProvider` (light/dark, WCAG 2.1 AA oriented contrast)
- **Breakpoints:** mobile `< 640px`, tablet `640–1023px`, desktop `≥ 1024px`

## Coding standards

- Prefer **TypeScript** for all application code (no plain JavaScript sources).
- Use functional React components and hooks.
- Keep components focused; colocate styles and tests with the component.
- Use semantic HTML and ensure interactive controls are keyboard reachable.
- Respect `prefers-reduced-motion` for animations.

### Linting & formatting

- **ESLint** flat config (`eslint.config.js`) with:
  - `@eslint/js` recommended
  - `typescript-eslint` recommended
  - `eslint-plugin-react` / `react-hooks` / `react-refresh`
  - `eslint-config-prettier` + `eslint-plugin-prettier`
- **Prettier** (`.prettierrc.json`) enforces consistent formatting.
- TypeScript is configured with `strict: true` and additional safety flags (`noUncheckedIndexedAccess`, `noImplicitOverride`, etc.).

Run before opening a PR:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```

## Testing

Unit/integration tests use **Vitest** (Jest-compatible API), **React Testing Library**, and **jest-axe**. End-to-end accessibility and responsive checks use **Cypress** + **cypress-axe**.

```bash
npm test
npm run test:watch
npm run test:coverage
npm run test:a11y
npm run test:e2e
```

Test setup lives in `src/test/setup.ts`. Use `renderWithProviders` from `src/test/test-utils.tsx` so components under test receive `ThemeProvider`.

Accessibility results and remediation notes: [`docs/accessibility-test-results.md`](docs/accessibility-test-results.md).

## Contribution guidelines

1. Create a feature branch from the default branch: `feature/<short-description>` or `fix/<issue-id>`.
2. Keep commits focused and descriptive.
3. Ensure lint, format, typecheck, and tests pass locally.
4. Open a pull request with a clear summary of changes and testing notes.
5. Prefer small, reviewable PRs that land one concern at a time.

### Branching model

- `main` — production-ready default branch
- `feature/*` — new functionality
- `fix/*` — bug fixes
- `chore/*` — tooling, docs, dependency updates

## Accessibility

- Skip link to main content
- Landmark roles on header/nav/main/footer
- Visible `:focus-visible` outlines
- Theme colors selected for WCAG 2.1 AA contrast on text and primary controls
- Mobile navigation uses `aria-expanded` / `aria-controls`
- Dashboard, Device List, Device Detail, and Settings pages include ARIA labels, keyboard selection, and labeled forms
- Device List supports arrow-key listbox navigation; Settings announces validation via `role="alert"`

## License

Proprietary — internal HEDCSP project use.
