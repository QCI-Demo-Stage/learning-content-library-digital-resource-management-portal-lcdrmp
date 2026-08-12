# Library & Folder API Reference

| Field | Value |
| --- | --- |
| Service | `svc-library` |
| Story ID | `76085336-913f-43e2-9863-cccf1c994c1c` |
| Version | `1.0.0` |

## Authentication / authorization

The API gateway (or IAM) must forward:

- `X-Actor-Id` — subject identifier
- `X-Actor-Roles` — LCDRMP roles used by `rbacMiddleware`

Permission keys (security matrix):

| Permission | Used by |
| --- | --- |
| `lib:libraries:read` | List/get libraries, folder trees |
| `lib:libraries:write` | Create/update/delete libraries |
| `lib:folders:write` | Create/update/delete/move folders |

## Library resources

### Create library

`POST /api/v1/libraries`

```json
{ "name": "Corporate Learning", "description": "Enterprise root", "tenantId": null }
```

**201**

```json
{
  "library": {
    "id": "uuid",
    "name": "Corporate Learning",
    "description": "Enterprise root",
    "tenantId": null,
    "status": "active",
    "createdAt": "2026-08-12T18:00:00.000Z",
    "updatedAt": "2026-08-12T18:00:00.000Z",
    "createdBy": "uuid",
    "updatedBy": "uuid"
  }
}
```

### List libraries (paginated)

`GET /api/v1/libraries?page=1&pageSize=20&tenantId=&status=active`

### Get / update / delete

- `GET /api/v1/libraries/{id}` → **200** / **404**
- `PUT /api/v1/libraries/{id}` → **200** / **404** / **409**
- `DELETE /api/v1/libraries/{id}` → **204** / **404**

## Folder resources

### Create folder

`POST /api/v1/libraries/{libraryId}/folders` or `POST /api/v1/folders`

```json
{
  "name": "Onboarding",
  "parent_folder_id": null,
  "inheritAcl": true
}
```

Invalid `parent_folder_id` → **400** `invalid_parent_folder`.

### Hierarchical get

`GET /api/v1/folders/{id}?depth=2`

`GET /api/v1/libraries/{id}/tree?depth=50`

### Update / delete

- `PUT /api/v1/folders/{id}` — rename / move (`parent_folder_id`) / ACL inheritance
- `DELETE /api/v1/folders/{id}` — removes folder and descendants (**204**)
