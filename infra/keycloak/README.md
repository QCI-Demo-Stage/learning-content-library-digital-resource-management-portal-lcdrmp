# Keycloak Development Instance (LCDRMP Auth)

Local OpenID Connect provider for the Auth microservice.

## Stack

| Service | Image | Port |
| --- | --- | --- |
| Keycloak | `quay.io/keycloak/keycloak:24.0.5` | `8080` |
| PostgreSQL | `postgres:16-alpine` | internal |

## Start

```bash
docker compose -f infra/keycloak/docker-compose.yml up -d
```

Realm `lcdrmp` and confidential client `lcdrmp-auth-service` are imported from `realm/lcdrmp-realm.json` on first start (`--import-realm`).

## Admin CLI setup (optional re-apply)

```bash
./infra/keycloak/scripts/setup-realm.sh
```

## Verify token issuance with curl

```bash
./infra/keycloak/scripts/verify-tokens.sh
```

## Local-only credentials

Defaults are for **local development only**. Override via environment variables / compose `.env`:

| Variable | Default (dev) |
| --- | --- |
| `KEYCLOAK_ADMIN` | `admin` |
| `KEYCLOAK_ADMIN_PASSWORD` | `admin_dev_change_me` |
| `KEYCLOAK_DB_PASSWORD` | `keycloak_dev_password` |
| Client secret | `lcdrmp-auth-dev-client-secret-change-me` |

Do not reuse these values outside local development.
