# Learning Content Library & Digital Resource Management Portal (LCDRMP)

Centralized platform for creating, organizing, versioning, categorizing, and publishing enterprise learning assets.

## Documentation

- [Security Model (v1.0.0)](./docs/security/security-model.md)
- [RBAC Permission Matrix](./docs/security/matrix/permission-matrix.md)
- [OIDC Integration Requirements](./docs/security/oidc-integration-requirements.md)

## Services

| Service | Path | Description |
| --- | --- | --- |
| Auth | [`services/auth`](./services/auth) | OAuth2/OIDC middleware (Keycloak): login, token issuance, refresh, JWT validation |

## Local Identity Provider

Keycloak + PostgreSQL for development: [`infra/keycloak`](./infra/keycloak)
