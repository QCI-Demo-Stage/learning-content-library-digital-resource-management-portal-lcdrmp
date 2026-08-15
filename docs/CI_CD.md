# CI/CD Pipeline

## Workflow: `.github/workflows/ci.yml`

| Job                   | Steps                                                                | Failure behavior                                            |
| --------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `quality-gate`        | `npm ci` → format check → ESLint → typecheck → build → upload `dist` | Any non-zero exit fails the workflow                        |
| `accessibility-smoke` | Build + preview + axe WCAG scan                                      | Depends on `quality-gate`; axe `--exit` fails on violations |

Triggers: `push` and `pull_request` to `main`/`master` (and `tymeline-**` pushes).

No deploy, publish, or production apply steps are included. Humans promote artifacts
outside this pipeline.

## Sonar quality gate

`sonar-project.properties` documents project key, source paths, and expected ratings.
Enable analysis in your SonarCloud/SonarQube org and add `SONAR_TOKEN` when ready.

## Local parity

```bash
npm run ci
```
