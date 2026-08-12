# Learning Content Library & Digital Resource Management Portal (LCDRMP)

Enterprise platform for creating, organizing, versioning, categorizing, and publishing learning resources.

## Services in this repository

| Service | Path | Description |
| --- | --- | --- |
| Library (`svc-library`) | [`services/library`](services/library) | Library & folder CRUD APIs with RBAC enforcement |

## Database migrations

| Migration | Description |
| --- | --- |
| [`db/migrations/002_library_schema.sql`](db/migrations/002_library_schema.sql) | `library.libraries` and hierarchical `library.folders` |

## Documentation

- [Library & Folder API](docs/library/api.md)

## Quick start (Library service)

```bash
cd services/library
cp .env.example .env
npm install
npm test
npm run dev
```
