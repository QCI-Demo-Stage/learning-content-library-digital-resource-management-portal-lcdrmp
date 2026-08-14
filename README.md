# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — a production-ready React + TypeScript scaffold with accessible core layout, responsive grid, theming, and enforced code quality tooling.

## Prerequisites

- Node.js 20+ (22 recommended)
- npm 10+

## Getting started

```bash
# Clone the repository
git clone <repository-url>
cd hedcsp-web-portal

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Other scripts

| Script                  | Description                                       |
| ----------------------- | ------------------------------------------------- |
| `npm run build`         | Type-check and build production assets to `dist/` |
| `npm run preview`       | Preview the production build locally              |
| `npm run lint`          | Run ESLint                                        |
| `npm run lint:fix`      | Run ESLint with auto-fix                          |
| `npm run format`        | Format the codebase with Prettier                 |
| `npm run format:check`  | Verify Prettier formatting                        |
| `npm run typecheck`     | Run the TypeScript compiler in no-emit mode       |
| `npm test`              | Run Jest unit tests                               |
| `npm run test:watch`    | Run Jest in watch mode                            |
| `npm run test:coverage` | Run Jest with coverage report                     |

## Folder structure

```text
src/
  components/
    layout/           # App shell, Header, Footer, Navigation
  styles/             # Global CSS, grid system, theme tokens
  theme/              # ThemeProvider (CSS variables + React context)
  types/              # Shared TypeScript types
  test/               # Jest setup and test utilities
  App.tsx             # Application entry composition
  main.tsx            # React DOM bootstrap
public/               # Static assets
```

### Component organization

- Place reusable UI pieces under `src/components/`.
- Layout primitives live in `src/components/layout/<Name>/` with co-located CSS and tests.
- Feature modules (devices, OTA, docs) should be added later under `src/features/` or `src/pages/` as the portal grows.
- Prefer path alias imports: `@/components/...`, `@/styles/...`, etc.

## Architecture notes

### Layout

- `AppShell` composes `Header`, a `<main id="main-content">` landmark, and `Footer`.
- `Header`, `Navigation`, and `Footer` use semantic HTML5 elements (`header`, `nav`, `footer`) and ARIA landmarks (`banner`, `contentinfo`, labeled `navigation`).
- Navigation links are fully keyboard-focusable; the mobile menu exposes `aria-expanded` / `aria-controls`.
- A skip link in `index.html` jumps directly to main content.

### Responsive grid

- CSS Grid utilities in `src/styles/grid.css`.
- Breakpoints:
  - **Mobile:** &lt; 768px (4 columns)
  - **Tablet:** ≥ 768px (8 columns)
  - **Desktop:** ≥ 1024px (12 columns)
- Use `.container`, `.grid`, and `.col-*` / `.col-tablet-*` / `.col-desktop-*` helpers.

### Theming

- Design tokens are defined in `src/styles/theme.ts`.
- `ThemeProvider` applies tokens as CSS custom properties and persists light/dark preference.
- Color pairs target **WCAG 2.1 AA** contrast (normal text ≥ 4.5:1).
- Toggle theme from the header control.

## Coding standards

- **Language:** TypeScript only (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **Linting:** ESLint flat config with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react`, `react-hooks`, `react-refresh`, and `eslint-config-prettier`.
- **Formatting:** Prettier (single quotes, trailing commas, 80 print width).
- **Accessibility:** Semantic landmarks, keyboard support, visible focus styles, skip link, reduced-motion respect.
- **Components:** Function components with typed props; co-locate styles and tests.

Run before opening a pull request:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```

## Testing

Unit tests use **Jest** and **React Testing Library**.

```bash
npm test
```

Sample coverage includes:

- Header rendering, brand landmark, and theme toggle
- Navigation links, active state, keyboard focus, and mobile menu disclosure
- Footer contentinfo landmark and secondary links

Shared helpers live in `src/test/test-utils.tsx` (`renderWithProviders` wraps `ThemeProvider`).

## Contribution guidelines

1. Create a feature branch from the default branch:
   ```bash
   git checkout -b feature/<short-description>
   ```
2. Keep commits focused and descriptive (imperative mood).
3. Ensure lint, format, typecheck, and tests pass locally.
4. Open a pull request against the default branch with:
   - Summary of changes
   - Testing notes
   - Accessibility considerations when UI changes
5. Prefer small PRs that deliver one cohesive change.

### Branch naming

| Prefix      | Use                                            |
| ----------- | ---------------------------------------------- |
| `feature/`  | New functionality                              |
| `fix/`      | Bug fixes                                      |
| `chore/`    | Tooling, deps, docs-only                       |
| `refactor/` | Internal restructuring without behavior change |

### Code review expectations

- No secrets or credentials in source or commits
- Prefer accessible markup over purely visual workarounds
- Match existing folder conventions and TypeScript strictness

## License

Proprietary — HEDCSP project. All rights reserved.
