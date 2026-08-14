# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — a production-ready React + TypeScript scaffold with accessible core layout, responsive grid, theming, and enforced code quality.

## Prerequisites

- Node.js 20+ (LTS recommended)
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

| Script                  | Description                                          |
| ----------------------- | ---------------------------------------------------- |
| `npm run build`         | Type-check and create a production build in `dist/`  |
| `npm run preview`       | Preview the production build locally                 |
| `npm run lint`          | Run ESLint (React + TypeScript + Prettier rules)     |
| `npm run lint:fix`      | Auto-fix lint issues where possible                  |
| `npm run format`        | Format the codebase with Prettier                    |
| `npm run format:check`  | Check formatting without writing                     |
| `npm run typecheck`     | Run the TypeScript project references build          |
| `npm test`              | Run unit tests once (Vitest + React Testing Library) |
| `npm run test:watch`    | Run tests in watch mode                              |
| `npm run test:coverage` | Run tests with coverage report                       |

## Folder structure

```text
src/
  components/
    layout/           # Header, Footer, Navigation, Layout shell
  styles/
    global.css        # Base styles, focus, skip link
    grid.css          # Responsive CSS Grid utilities
    layout.css        # Shell / landmark component styles
  theme/
    ThemeProvider.tsx # Theme context + CSS variable application
    tokens.ts         # WCAG-oriented light/dark design tokens
  test/
    setup.ts          # Vitest + Testing Library setup
  App.tsx             # Application composition
  main.tsx            # Bootstrap entry
public/               # Static assets
```

### Component organization

- Put reusable UI in `src/components/` grouped by domain (`layout`, future `devices`, `ota`, etc.).
- Keep page-level composition thin; prefer composing layout + feature components.
- Colocate unit tests as `*.test.tsx` next to the component under test.
- Prefer TypeScript path aliases (`@/...`) for imports from `src`.

## Architecture notes

### Core layout

- Semantic landmarks: `<header role="banner">`, `<nav>`, `<main role="main">`, `<footer role="contentinfo">`
- Skip link to `#main-content`
- Keyboard support for navigation (Tab / Shift+Tab, Arrow keys, Home/End)
- Mobile nav disclosure with `aria-expanded` / `aria-controls`

### Responsive grid

- Mobile: 4 columns (`< 768px`)
- Tablet: 8 columns (`≥ 768px`)
- Desktop: 12 columns (`≥ 1024px`)
- Utility classes: `.container`, `.grid`, `.col-span-*`, `.stack`, `.cluster`

### Theming

- CSS custom properties driven by `ThemeProvider`
- Light/dark modes with persisted preference (`localStorage`) and `prefers-color-scheme` fallback
- Color pairs targeted to **WCAG 2.1 AA** contrast (text ≥ 4.5:1, UI ≥ 3:1)

## Coding standards

- **TypeScript only** — no new JavaScript source files
- **Strict TypeScript** enabled (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, etc.)
- **ESLint** with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react`, hooks, refresh, and Prettier integration
- **Prettier** as the single formatter (`prettier/prettier` is an ESLint error)
- Prefer semantic HTML and ARIA landmarks over div-only structures
- Keep components focused; extract shared types/helpers when reused

## Testing

Tests use **Vitest** (Jest-compatible API) with **React Testing Library** and **jsdom**.

```bash
npm test
npm run test:watch
npm run test:coverage
```

Sample coverage includes:

- Header rendering, theme toggle accessibility, keyboard menu control
- Footer landmark and footer navigation links
- Navigation landmark, `aria-current`, arrow-key focus movement, mobile open state

## Contribution guidelines

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/<short-description>
   ```
2. Keep changes focused on one concern (UI, theme, tests, docs).
3. Before opening a PR, run:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
4. Use clear commit messages (what/why), e.g. `feat(layout): add accessible primary navigation`.
5. Prefer small PRs with screenshots for visual changes and notes on accessibility impact.
6. Do not commit secrets, credentials, or environment-specific tokens. Use `.env.example` as the template for local env vars.

### Branching model

- `main` — stable, releasable
- `feature/*` — new functionality
- `fix/*` — bug fixes
- `chore/*` — tooling, docs, dependencies

## Accessibility baseline

- Landmarks and labels for assistive technologies
- Visible `:focus-visible` outlines
- Theme colors selected for AA contrast
- Keyboard operability for primary navigation and header controls

## License

Proprietary — internal HEDCSP project use unless otherwise specified.
