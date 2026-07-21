# IAM / RBAC Service (`svc-iam`)

Centralized role–permission engine for LCDRMP. Stores RBAC relationships in PostgreSQL (or an in-memory store for local/tests), exposes CRUD APIs for roles and permissions, assignment endpoints, and a permission-check API for downstream services.

Aligned with:

- Security Model & Permission Matrix v1.0.0
- Platform architecture service `svc-iam`
- Schema docs: [`docs/rbac/schema.md`](../../docs/rbac/schema.md)

## Endpoints

| Method | Path | Description | Status codes |
| --- | --- | --- | --- |
| `POST` | `/roles` | Create role (unique name) | `201`, `400`, `409` |
| `GET` | `/roles` | List roles | `200` |
| `GET` | `/roles/:id` | Get role | `200`, `404` |
| `PUT` | `/roles/:id` | Update role | `200`, `400`, `404` |
| `DELETE` | `/roles/:id` | Delete non-system role | `204`, `403`, `404`, `409` |
| `POST` | `/roles/:roleId/permissions` | Grant permission to role | `201`, `404`, `409` |
| `POST` | `/permissions` | Create permission record | `201`, `400`, `409` |
| `GET` | `/permissions` | List permission catalog | `200` |
| `POST` | `/permissions/check` | Batch permission check | `200`, `400` |
| `POST` | `/assign` | Assign role to user (`userId`, `roleId`) | `201`, `400`, `404`, `409` |
| `GET` | `/health` | Liveness | `200` |
| `GET` | `/audit/events` | Recent RBAC audit events | `200` |

Versioned aliases are also mounted under `/api/v1/...`.

Mutating requests should send `X-Actor-Id` (required when `REQUIRE_ACTOR_HEADER=true`). Role assignment requires `reasonCode` (privileged `iam:roles:write`).

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

Default store is in-memory with system roles/permissions seeded from the security matrix.

### PostgreSQL

```bash
# Apply schema
psql "$DATABASE_URL" -f ../../db/migrations/001_rbac_schema.sql

# Or set in .env:
# RBAC_STORE=postgres
# DATABASE_URL=postgres://...
# RBAC_AUTO_MIGRATE=true
npm run dev
```

## Tests

```bash
npm test
```

## Security notes

- Deny-by-default permission checks
- Role name uniqueness enforced
- System roles (`Viewer`, `Editor`, `Admin`, `Service`) cannot be deleted
- Permission keys validated as `domain:resource:action`
- Audit events emitted for create/assign/check mutations
- Helmet, rate limiting, CORS allow-list
- No credential storage in this service (identity remains with corporate IdP)
