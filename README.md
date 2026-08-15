# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend — React + TypeScript foundation with accessible core layout components.

## Stack

| Concern    | Choice                                                |
| ---------- | ----------------------------------------------------- |
| Framework  | React 19 + TypeScript                                 |
| Bundler    | Vite 8                                                |
| Routing    | React Router 7                                        |
| Lint       | ESLint 9 (flat config) + `eslint-plugin-jsx-a11y`     |
| Format     | Prettier                                              |
| CI         | GitHub Actions (lint, format check, typecheck, build) |
| A11y audit | axe-core via Puppeteer (`npm run a11y:check`)         |

## Prerequisites

- Node.js 22+ (LTS recommended)
- npm 10+

## Getting started

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev

# Production build
npm run build

# Preview the production build locally
npm run preview
```

Open the URL printed by Vite (typically `http://localhost:5173`).

## Scripts

| Script                 | Description                                                                |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Local development server with HMR                                          |
| `npm run build`        | Typecheck (`tsc -b`) and production build                                  |
| `npm run preview`      | Serve the `dist/` output                                                   |
| `npm run lint`         | ESLint (fails on errors)                                                   |
| `npm run lint:fix`     | ESLint with auto-fix                                                       |
| `npm run format`       | Format the repo with Prettier                                              |
| `npm run format:check` | Verify Prettier formatting (CI)                                            |
| `npm run typecheck`    | TypeScript project build check                                             |
| `npm run a11y:check`   | Build, serve `dist/`, run axe audits, write `docs/accessibility-report.md` |
| `npm run ci`           | format-check → lint → typecheck → build                                    |

## Folder structure

```text
.
├── .github/workflows/ci.yml   # Lint + build pipeline
├── docs/                      # Accessibility reports and project docs
├── public/                    # Static assets copied as-is
├── scripts/                   # Tooling scripts (a11y audit)
└── src/
    ├── assets/                # Images and static media imported by the app
    │   └── images/
    ├── components/            # Reusable UI components
    │   └── layout/            # Header, Footer, Navigation, Layout shell
    ├── pages/                 # Route-level page components
    ├── utilities/             # Shared helpers and constants
    ├── App.tsx                # Router and top-level composition
    ├── index.css              # Design tokens and global styles
    └── main.tsx               # Application entry
```

### Naming conventions

- **Components**: PascalCase files and exports (`Header.tsx`, `export function Header`).
- **Utilities**: camelCase files (`navLinks.ts`, `focusTrap.ts`).
- **CSS**: Colocate with the component (`Header.css`) using BEM-style class names (`site-header__brand`).
- **Routes**: Prefer noun paths (`/equipment`, `/ota`, `/docs`).
- **Always TypeScript** — do not add `.js` / `.jsx` source files under `src/`.

## Core layout

The application shell (`Layout`) provides:

1. **Skip link** — first focusable control; jumps to `#main-content`.
2. **Header** — HEDCSP logo/brand, desktop navigation, mobile menu toggle.
3. **Navigation** — shared link list for desktop and the mobile drawer.
4. **Mobile navigation drawer** — `role="dialog"`, `aria-modal`, focus trap, Escape to close.
5. **Footer** — contact details and legal links.
6. **Main landmark** — `id="main-content"` for skip-target and screen readers.

ARIA and keyboard support:

- `aria-expanded` / `aria-controls` on the menu button
- Focus restoration when the drawer closes
- Visible `:focus-visible` outlines on interactive controls
- `prefers-reduced-motion` respected for drawer and hero motion

## CI/CD pipeline

Workflow: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

Runs on every push and pull request:

1. `npm ci`
2. `npm run format:check` — fails on Prettier drift
3. `npm run lint` — fails on ESLint errors
4. `npm run typecheck` — fails on TypeScript errors
5. `npm run build` — fails on build errors
6. Uploads `dist/` as a build artifact

The job exits non-zero if any step fails, blocking merge when branch protection is enabled.

### Running CI locally

```bash
npm run ci
```

## Accessibility & responsiveness

Baseline validation for this story:

```bash
npm run a11y:check
```

This generates [`docs/accessibility-report.md`](docs/accessibility-report.md) with axe results for desktop and mobile (including the open navigation drawer), plus a keyboard smoke check.

### Lighthouse (manual)

1. `npm run build && npm run preview`
2. Chrome DevTools → **Lighthouse** → enable **Accessibility**
3. Capture desktop and mobile scores (target ≥ 90)

### Device / browser checklist

- Desktop: Chromium / Firefox / Safari at ≥ 1280px
- Tablet: ~768px width (drawer navigation)
- Mobile: ~375px width (drawer navigation)
- Keyboard-only: Tab / Shift+Tab / Enter / Escape through header and drawer

## Code style & contribution guidelines

1. Prefer small, focused TypeScript components with clear ARIA semantics.
2. Run `npm run format` and `npm run lint` before opening a PR.
3. Keep design tokens in `src/index.css` (`--color-*`, `--font-*`); avoid one-off hex values when a token exists.
4. Do not commit secrets, `.env` files, or `node_modules/`.
5. New interactive UI must be operable by keyboard and announced correctly to assistive technology.
6. Match existing folder layout: pages under `src/pages`, shared UI under `src/components`, helpers under `src/utilities`.

### ESLint + Prettier

- ESLint config: `eslint.config.js` (TypeScript + React + jsx-a11y + Prettier compatibility).
- Prettier config: `.prettierrc.json` (single quotes, trailing commas, organize-imports plugin).
- EditorConfig: `.editorconfig` for consistent indentation across editors.

## Project context

This repository implements the **Frontend Project Foundation & Core Layout** story for the HEDCSP epic:

- Initialize React/TypeScript tooling
- Core layout (Header, Footer, Navigation)
- CI lint/build pipeline
- Accessibility validation
- Project documentation

Later stories will expand equipment management, OTA update flows, and the documentation help system on top of this shell.
