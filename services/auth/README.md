# Auth Service — OAuth2/OIDC middleware for LCDRMP
#
# Implements login, authorization-code token exchange, refresh, and JWT
# validation against Keycloak, aligned with docs/security/oidc-integration-requirements.md.

## Prerequisites

- Node.js 20+
- Docker + Docker Compose (for local Keycloak)
- OpenSSL (to generate JWT signing keys)

## Quick start

```bash
# 1. Start Keycloak + PostgreSQL
docker compose -f ../../infra/keycloak/docker-compose.yml up -d

# 2. (Optional) Re-apply realm/client via Admin CLI
../../infra/keycloak/scripts/setup-realm.sh

# 3. Verify client can obtain tokens
../../infra/keycloak/scripts/verify-tokens.sh

# 4. Configure and run Auth service
cp .env.example .env
npm install
npm run generate-keys   # if keys/ is missing
npm run dev
```

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Liveness |
| `GET` | `/login` | Start OIDC Auth Code + PKCE flow (redirects to Keycloak) |
| `GET` | `/token` | Authorization code callback; exchanges code and returns signed JWT |
| `POST` | `/refresh` | Exchange refresh token for a new access token |
| `GET` | `/me` | Example protected route (Bearer JWT required) |

## Tests

```bash
npm test
```

Keycloak is mocked with `nock` — Docker is not required for unit tests.

## Security notes (OWASP)

- Authorization Code + PKCE (`S256`) only for interactive login
- Implicit and ROPC are not exposed by this service
- State + nonce bound to short-lived server-side sessions
- Helmet security headers, rate limiting, CORS allow-list
- JWTs signed with RS256 service private key; validate `iss`, `aud`, `exp`
- Secrets via environment variables — never committed
