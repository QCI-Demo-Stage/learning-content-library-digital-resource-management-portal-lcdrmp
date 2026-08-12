# Library Service (`svc-library`)

Hierarchical libraries and folders for LCDRMP with Express CRUD controllers and RBAC enforcement on every endpoint.

Aligned with:

- Platform architecture service `svc-library`
- Security Model & Permission Matrix v1.0.0 (`lib:libraries:*`, `lib:folders:write`)
- Story: Develop Library and Folder CRUD APIs with RBAC Enforcement

## Controllers

| File | Responsibility |
| --- | --- |
| [`src/controllers/libraryController.ts`](src/controllers/libraryController.ts) | Library create / list (paginated) / get / update / delete |
| [`src/controllers/folderController.ts`](src/controllers/folderController.ts) | Folder create / hierarchical get (`depth`) / update / delete |

Every route invokes `rbacMiddleware` before the handler.

## Endpoints

| Method | Path | Permission | Status codes |
| --- | --- | --- | --- |
| `POST` | `/libraries` | `lib:libraries:write` | `201`, `400`, `403`, `409` |
| `GET` | `/libraries?page=&pageSize=` | `lib:libraries:read` | `200`, `403` |
| `GET` | `/libraries/:id` | `lib:libraries:read` | `200`, `400`, `403`, `404` |
| `PUT` | `/libraries/:id` | `lib:libraries:write` | `200`, `400`, `403`, `404`, `409` |
| `DELETE` | `/libraries/:id` | `lib:libraries:write` | `204`, `400`, `403`, `404` |
| `POST` | `/libraries/:libraryId/folders` | `lib:folders:write` | `201`, `400`, `403`, `404`, `409` |
| `GET` | `/libraries/:libraryId/folders?depth=` | `lib:libraries:read` | `200`, `400`, `403`, `404` |
| `GET` | `/libraries/:id/tree?depth=` | `lib:libraries:read` | `200`, `400`, `403`, `404` |
| `POST` | `/folders` | `lib:folders:write` | `201`, `400`, `403`, `404`, `409` |
| `GET` | `/folders/:id?depth=` | `lib:libraries:read` | `200`, `400`, `403`, `404` |
| `PUT` | `/folders/:id` | `lib:folders:write` | `200`, `400`, `403`, `404`, `409` |
| `DELETE` | `/folders/:id` | `lib:folders:write` | `204`, `400`, `403`, `404` |
| `GET` | `/health` | — | `200` |

Versioned aliases are also mounted under `/api/v1/...`.

### Headers

| Header | Purpose |
| --- | --- |
| `X-Actor-Id` | Acting user id (required for mutations when `REQUIRE_ACTOR_HEADER=true`) |
| `X-Actor-Roles` | Comma-separated LCDRMP roles (`Viewer`, `Editor`, `Admin`, …) used by `rbacMiddleware` |

### Pagination (`GET /libraries`)

```json
{
  "libraries": [{ "id": "…", "name": "…", "status": "active", "…": "…" }],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 42,
    "totalPages": 3
  }
}
```

### Folder depth

`GET /folders/:id?depth=N` and library tree endpoints accept `depth`:

- `0` — node only (no children)
- `1` — immediate children (default for single-folder get)
- `N` — nest up to N levels (capped at 50)

`parent_folder_id` / `parentFolderId` is validated as a foreign key (must exist and belong to the same library).

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

Default store is in-memory.

### PostgreSQL schema

```bash
psql "$DATABASE_URL" -f ../../db/migrations/002_library_schema.sql
```

## Tests

```bash
npm test
```

## Security notes

- Deny-by-default RBAC via `rbacMiddleware`
- Role → permission mapping mirrors the published permission matrix
- Input validation with Zod; UUID path checks
- Helmet, rate limiting, CORS allow-list
- Structured audit-oriented logs on mutations (no secrets)
