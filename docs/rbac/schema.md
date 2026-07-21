# LCDRMP RBAC Data Schema

| Field | Value |
| --- | --- |
| Document | RBAC PostgreSQL Schema |
| Project | Learning Content Library & Digital Resource Management Portal (LCDRMP) |
| Epic | Authentication & Role-Based Access Control (RBAC) Service |
| Story | Develop Centralized RBAC Engine and Permission APIs |
| Story ID | `9ee180b6-e588-41d3-9045-4a9314186e08` |
| Task | Design RBAC Data Schema (`a7940122-4de2-431f-b69c-f64dc66b75aa`) |
| Engine | Amazon Aurora PostgreSQL (per platform architecture) |
| Schema | `iam` |
| Migration | [`db/migrations/001_rbac_schema.sql`](../../db/migrations/001_rbac_schema.sql) |
| Security model | Security Model & Permission Matrix v1.0.0 |

---

## 1. Purpose

This schema is the system of record for the centralized IAM/RBAC microservice (`svc-iam`). It stores:

- Role definitions
- Fine-grained permission catalog (`domain:resource:action`)
- Role ↔ permission grants
- User ↔ role assignments
- Append-only audit events for RBAC mutations

Design goals: referential integrity, deny-by-default evaluation, and efficient permission-check lookups used by downstream services.

---

## 2. Entity-relationship overview

```text
┌──────────────┐       ┌───────────────────┐       ┌────────────────┐
│    roles     │◄──────│ role_permissions  │──────►│  permissions   │
│              │ 1   * │  (role_id,        │ *   1 │                │
│  id (PK)     │       │   permission_id)  │       │  id (PK)       │
│  name (UQ*)  │       └───────────────────┘       │  key (UQ)      │
└──────▲───────┘                                   │  oauth_scope   │
       │                                           └────────────────┘
       │ 1
       │
┌──────┴───────┐
│  user_roles  │
│  (user_id,   │
│   role_id)   │
└──────────────┘

┌────────────────┐
│  audit_events  │  (append-only; no FKs to mutable entities)
└────────────────┘
```

\* Role name uniqueness is tenant-scoped when `tenant_id` is present; otherwise global.

---

## 3. Tables

### 3.1 `iam.roles`

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | PK, default `gen_random_uuid()` | Stable role identifier |
| `name` | `VARCHAR(64)` | NOT NULL, format check | Machine name (`Viewer`, `Editor`, `Admin`, `Service`, or custom) |
| `display_name` | `VARCHAR(128)` | NOT NULL | UI label |
| `description` | `TEXT` | | |
| `is_system` | `BOOLEAN` | NOT NULL, default `false` | System roles cannot be deleted |
| `interactive` | `BOOLEAN` | NOT NULL, default `true` | `false` for Service principals |
| `tenant_id` | `UUID` | nullable | NULL = global/catalog role |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL | Maintained by trigger |
| `created_by` / `updated_by` | `VARCHAR(128)` | | Actor subject ids |

**Indexes**

| Index | Columns | Purpose |
| --- | --- | --- |
| `uq_roles_name_global` | `LOWER(name)` WHERE `tenant_id IS NULL` | Unique global role names |
| `uq_roles_name_tenant` | `(tenant_id, LOWER(name))` WHERE `tenant_id IS NOT NULL` | Unique per-tenant names |
| `idx_roles_tenant_id` | `tenant_id` | Tenant listing |

### 3.2 `iam.permissions`

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | |
| `key` | `VARCHAR(128)` | UNIQUE, format `domain:resource:action` | Normative permission id |
| `oauth_scope` | `VARCHAR(160)` | UNIQUE | Bound OAuth2 scope (`lcdrmp.…`) |
| `domain` | `VARCHAR(32)` | NOT NULL | e.g. `iam`, `doc`, `lib` |
| `resource` | `VARCHAR(64)` | NOT NULL | e.g. `roles`, `content` |
| `action` | `VARCHAR(64)` | NOT NULL | e.g. `read`, `write`, `check` |
| `description` | `TEXT` | | |
| `is_system` | `BOOLEAN` | NOT NULL | Seeded catalog entries |

**Indexes:** `permissions_key_uq`, `permissions_scope_uq`, `idx_permissions_domain`, `idx_permissions_key`.

### 3.3 `iam.role_permissions`

Junction table granting permissions to roles.

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `UUID` | PK |
| `role_id` | `UUID` | NOT NULL, FK → `roles(id)` ON DELETE CASCADE |
| `permission_id` | `UUID` | NOT NULL, FK → `permissions(id)` ON DELETE CASCADE |
| `granted_at` | `TIMESTAMPTZ` | NOT NULL |
| `granted_by` | `VARCHAR(128)` | Actor |

**Unique:** `(role_id, permission_id)`

**Indexes (required for fast checks)**

| Index | Columns |
| --- | --- |
| `idx_role_permissions_role_id` | `role_id` |
| `idx_role_permissions_permission_id` | `permission_id` |

### 3.4 `iam.user_roles`

Assigns roles to users (subjects from the corporate IdP).

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `UUID` | PK |
| `user_id` | `UUID` | NOT NULL (IdP subject mapped to UUID) |
| `role_id` | `UUID` | NOT NULL, FK → `roles(id)` ON DELETE RESTRICT |
| `tenant_id` | `UUID` | Tenant scope for the assignment |
| `assigned_at` | `TIMESTAMPTZ` | NOT NULL |
| `assigned_by` | `VARCHAR(128)` | |
| `expires_at` | `TIMESTAMPTZ` | Optional time-bound grant |
| `reason_code` | `VARCHAR(64)` | Required for privileged writes in API layer |

**Unique:** `(user_id, role_id, tenant_id)`

**Indexes (required for fast checks)**

| Index | Columns | Purpose |
| --- | --- | --- |
| `idx_user_roles_user_id` | `user_id` | Subject lookup |
| `idx_user_roles_role_id` | `role_id` | Role membership reverse lookup |
| `idx_user_roles_tenant_id` | `tenant_id` | Tenant filtering |
| `idx_user_roles_user_tenant` | `(user_id, tenant_id)` | Tenant-scoped checks |
| `idx_user_roles_lookup` | `(user_id, role_id)` | Join path into `role_permissions` |

### 3.5 `iam.audit_events`

Append-only audit trail for role/permission/assignment mutations (security model §2, §7, §9).

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | PK |
| `occurred_at` | `TIMESTAMPTZ` | Event time |
| `actor_id` | `VARCHAR(128)` | Initiating user / service |
| `ai_identity` | `VARCHAR(128)` | Automation identity when applicable |
| `action` | `VARCHAR(64)` | e.g. `role.create`, `user.role.assign` |
| `resource_type` / `resource_id` | | Target entity |
| `request_id` | `VARCHAR(64)` | Correlation |
| `approval_status` | `VARCHAR(32)` | `not_required` / `approved` / `denied` |
| `result` | `VARCHAR(32)` | `success` / `denied` / `error` |
| `details` | `JSONB` | Structured payload (no secrets) |

---

## 4. Permission-check query path

Deny-by-default evaluation used by `POST /permissions/check`:

```sql
SELECT EXISTS (
  SELECT 1
  FROM iam.user_roles ur
  JOIN iam.role_permissions rp ON rp.role_id = ur.role_id
  JOIN iam.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = $1
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
    AND ($2::uuid IS NULL OR ur.tenant_id = $2 OR ur.tenant_id IS NULL)
    AND p.key = $3
) AS allowed;
```

Indexes on `user_roles.role_id`, `user_roles.user_id`, `role_permissions.role_id`, and `role_permissions.permission_id` keep this path efficient under load. Optional Redis memoization (architecture) may cache results with invalidation on `iam.role.changed` events.

---

## 5. Referential integrity & lifecycle rules

| Rule | Enforcement |
| --- | --- |
| Orphan grants forbidden | FKs on `role_id` / `permission_id` |
| Deleting a role removes its grants | `role_permissions` CASCADE |
| Deleting a role blocked if users assigned | `user_roles` RESTRICT |
| Deleting a permission removes grants | `role_permissions` CASCADE |
| System roles/permissions immutable delete | Application layer rejects DELETE when `is_system = true` |
| Role name uniqueness | Partial unique indexes (global + tenant) |
| Permission key / scope uniqueness | Table UNIQUE constraints |
| Audit immutability | No UPDATE/DELETE API; insert-only |

---

## 6. Seed data (security model v1.0.0)

| Roles | `Viewer`, `Editor`, `Admin`, `Service` |
| Permissions | Full catalog from permission matrix §2 (35 entries) |
| Grants | Matrix §3 role → permission mappings |

Custom roles and permissions may be added via API; system seeds remain the baseline allow-list for LCDRMP v1.

---

## 7. Applying the migration

```bash
psql "$DATABASE_URL" -f db/migrations/001_rbac_schema.sql
```

The IAM service also applies this file automatically when `RBAC_AUTO_MIGRATE=true` (development / CI).

---

## 8. Related artifacts

| Artifact | Path |
| --- | --- |
| SQL migration | `db/migrations/001_rbac_schema.sql` |
| IAM microservice | `services/iam/` |
| Security model | `docs/security/security-model.md` (prior story branch) |
| Permission matrix | `docs/security/matrix/permission-matrix.md` (prior story branch) |
| Architecture (`svc-iam`) | `docs/architecture/architecture.md` (prior story branch) |

---

*Schema documentation for story `9ee180b6-e588-41d3-9045-4a9314186e08`*
