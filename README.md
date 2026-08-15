# HEDCSP Web Portal

Healthcare Equipment Digital Configuration & Support Portal (HEDCSP) frontend —
React + TypeScript foundation with accessible core layout, lint/build CI, and
accessibility validation tooling.

## Requirements

- Node.js 20+ (CI uses Node 22)
- npm 10+

## Quick start

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

## Scripts

| Script                    | Purpose                                             |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | Local development server                            |
| `npm run build`           | Typecheck + production build                        |
| `npm run preview`         | Serve the production build locally                  |
| `npm run lint`            | ESLint (includes jsx-a11y rules)                    |
| `npm run format`          | Format with Prettier                                |
| `npm run format:check`    | Fail if formatting drifts                           |
| `npm run typecheck`       | TypeScript project build check                      |
| `npm run ci`              | Format + lint + typecheck + build (local CI mirror) |
| `npm run a11y:axe`        | axe-core scan against preview build                 |
| `npm run a11y:lighthouse` | Lighthouse accessibility category scan              |
| `npm run a11y`            | Run both accessibility scanners                     |

Accessibility scripts expect a prior `npm run build` (they start `vite preview`
unless `PREVIEW_URL` is set).

## Folder structure

```
src/
  assets/          # Static images and icons referenced by the UI
  components/
    layout/        # Header, Footer, Navigation, AppLayout
    ui/            # Reusable presentational primitives (e.g. BrandMark)
  hooks/           # Shared React hooks (focus trap, scroll lock)
  pages/           # Route-level screens
  styles/          # Layout and component CSS
  utilities/       # Pure helpers and shared constants
  App.tsx          # Router + shell composition
  main.tsx         # Application entry
  index.css        # Design tokens and global styles
.github/workflows/ # CI quality gates
docs/              # Human documentation and a11y reports
scripts/           # Automation helpers (axe, Lighthouse)
```

### Naming conventions

- Components: `PascalCase` files matching the export (`Header.tsx`)
- Hooks: `use` prefix (`useFocusTrap.ts`)
- Utilities: `camelCase` modules
- CSS: layout/global styles under `src/styles` and `src/index.css`
- Prefer TypeScript (`.ts` / `.tsx`) for all application code

## Core layout

- **Header** — HEDCSP brand mark, desktop nav links, mobile menu toggle
- **Navigation** — shared primary nav used in header and drawer (`aria-label="Primary"`)
- **Mobile drawer** — `role="dialog"`, `aria-modal`, Escape to close, focus trap, backdrop dismiss
- **Footer** — contact details, legal links, copyright
- **Skip link** — keyboard users can jump to `#main-content`

## CI/CD pipeline

GitHub Actions workflow: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

On every push/PR the pipeline:

1. Installs dependencies with `npm ci`
2. Runs Prettier check, ESLint, TypeScript, and production build — **fails the job on any error**
3. Uploads the `dist/` artifact
4. Runs an axe WCAG smoke scan against the preview build

Sonar quality-gate settings live in [`sonar-project.properties`](sonar-project.properties).
Wire a `SONAR_TOKEN` secret when your SonarCloud/SonarQube project is ready; no
deployments are triggered from this workflow.

### Local verification of workflows

```bash
# Prefer actionlint when installed:
actionlint .github/workflows/*.yml

# Otherwise validate YAML parses:
python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in sys.argv[1:]]" .github/workflows/*.yml
```

## Accessibility & responsiveness

See [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) for axe/Lighthouse procedures,
keyboard/screen-reader checklist, and device matrix.

Baseline expectations:

- WCAG 2.x A/AA tags via axe
- Lighthouse accessibility score ≥ 0.9
- Responsive layout breakpoints at 768px for desktop navigation
- Visible `:focus-visible` outlines and reduced-motion support

## Code style & contribution

1. Use TypeScript for all new application code.
2. Run `npm run ci` before opening a PR.
3. Keep components focused; put shared logic in `hooks/` or `utilities/`.
4. Preserve ARIA roles, labels, and keyboard behavior when changing layout.
5. Match Prettier/ESLint; do not disable a11y rules without documenting why.
6. Do not commit secrets, `.env` files, or generated reports under
   `docs/a11y-reports/` (except `.gitkeep`).

### Pull request checklist

- [ ] `npm run ci` passes locally
- [ ] Layout changes verified with keyboard only
- [ ] Mobile drawer still traps focus and closes on Escape
- [ ] README / docs updated when structure or scripts change

## Design tokens

CSS custom properties in `src/index.css` define brand color (`--color-brand`),
typography (`--font-display`, `--font-body`), spacing, and motion. Prefer tokens
over hard-coded values so the portal stays visually consistent as features grow.
