-- LCDRMP IAM / RBAC schema (Aurora PostgreSQL)
-- Story: Develop Centralized RBAC Engine and Permission APIs
-- Aligns with docs/security/security-model.md and permission-matrix.md v1.0.0
--
-- Tables: roles, permissions, role_permissions, user_roles
-- Indexes on role_id and permission_id for fast permission-check lookups.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SCHEMA IF NOT EXISTS iam;

-- ---------------------------------------------------------------------------
-- roles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS iam.roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(64)  NOT NULL,
    display_name    VARCHAR(128) NOT NULL,
    description     TEXT,
    is_system       BOOLEAN      NOT NULL DEFAULT FALSE,
    interactive     BOOLEAN      NOT NULL DEFAULT TRUE,
    tenant_id       UUID,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(128),
    updated_by      VARCHAR(128),
    CONSTRAINT roles_name_format_chk CHECK (name ~ '^[A-Za-z][A-Za-z0-9_-]{1,63}$')
);

-- Role name uniqueness (tenant-scoped when tenant_id is set; global when NULL)
CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_name_global
    ON iam.roles (LOWER(name))
    WHERE tenant_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_name_tenant
    ON iam.roles (tenant_id, LOWER(name))
    WHERE tenant_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_roles_tenant_id ON iam.roles (tenant_id);

-- ---------------------------------------------------------------------------
-- permissions
-- Permission key format: {domain}:{resource}:{action} (security model §5)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS iam.permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key             VARCHAR(128) NOT NULL,
    oauth_scope     VARCHAR(160) NOT NULL,
    domain          VARCHAR(32)  NOT NULL,
    resource        VARCHAR(64)  NOT NULL,
    action          VARCHAR(64)  NOT NULL,
    description     TEXT,
    is_system       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT permissions_key_uq UNIQUE (key),
    CONSTRAINT permissions_scope_uq UNIQUE (oauth_scope),
    CONSTRAINT permissions_key_format_chk CHECK (
        key ~ '^[a-z]{2,16}:[a-z][a-z0-9_-]{0,62}:[a-z][a-z0-9_-]{0,62}$'
    )
);

CREATE INDEX IF NOT EXISTS idx_permissions_domain ON iam.permissions (domain);
CREATE INDEX IF NOT EXISTS idx_permissions_key ON iam.permissions (key);

-- ---------------------------------------------------------------------------
-- role_permissions (many-to-many)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS iam.role_permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id         UUID NOT NULL REFERENCES iam.roles (id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES iam.permissions (id) ON DELETE CASCADE,
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    granted_by      VARCHAR(128),
    CONSTRAINT role_permissions_uq UNIQUE (role_id, permission_id)
);

CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id
    ON iam.role_permissions (role_id);

CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id
    ON iam.role_permissions (permission_id);

-- ---------------------------------------------------------------------------
-- user_roles (subject ↔ role assignments)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS iam.user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL,
    role_id         UUID NOT NULL REFERENCES iam.roles (id) ON DELETE RESTRICT,
    tenant_id       UUID,
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by     VARCHAR(128),
    expires_at      TIMESTAMPTZ,
    reason_code     VARCHAR(64),
    CONSTRAINT user_roles_uq UNIQUE (user_id, role_id, tenant_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON iam.user_roles (user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON iam.user_roles (role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_tenant_id ON iam.user_roles (tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_tenant ON iam.user_roles (user_id, tenant_id);

-- Composite index supporting permission-check join path:
-- user_roles.user_id → role_permissions.role_id → permissions
CREATE INDEX IF NOT EXISTS idx_user_roles_lookup
    ON iam.user_roles (user_id, role_id);

-- ---------------------------------------------------------------------------
-- audit_events (immutable append-only log for RBAC mutations)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS iam.audit_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    occurred_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_id        VARCHAR(128),
    ai_identity     VARCHAR(128),
    action          VARCHAR(64)  NOT NULL,
    resource_type   VARCHAR(64)  NOT NULL,
    resource_id     VARCHAR(128),
    tenant_id       UUID,
    request_id      VARCHAR(64),
    approval_status VARCHAR(32)  NOT NULL DEFAULT 'not_required',
    result          VARCHAR(32)  NOT NULL,
    details         JSONB        NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_audit_events_occurred_at ON iam.audit_events (occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_events_actor_id ON iam.audit_events (actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_action ON iam.audit_events (action);
CREATE INDEX IF NOT EXISTS idx_audit_events_resource ON iam.audit_events (resource_type, resource_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION iam.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_roles_updated_at ON iam.roles;
CREATE TRIGGER trg_roles_updated_at
    BEFORE UPDATE ON iam.roles
    FOR EACH ROW EXECUTE PROCEDURE iam.set_updated_at();

DROP TRIGGER IF EXISTS trg_permissions_updated_at ON iam.permissions;
CREATE TRIGGER trg_permissions_updated_at
    BEFORE UPDATE ON iam.permissions
    FOR EACH ROW EXECUTE PROCEDURE iam.set_updated_at();

-- ---------------------------------------------------------------------------
-- Seed: system roles (security model §4)
-- ---------------------------------------------------------------------------
INSERT INTO iam.roles (id, name, display_name, description, is_system, interactive)
VALUES
    ('11111111-1111-1111-1111-111111111001', 'Viewer',  'Viewer',  'Discover and consume published resources in authorized libraries', TRUE, TRUE),
    ('11111111-1111-1111-1111-111111111002', 'Editor',  'Editor',  'Create and maintain content in authorized libraries; submit for approval', TRUE, TRUE),
    ('11111111-1111-1111-1111-111111111003', 'Admin',   'Admin',   'Full tenant operational control including IAM, publish, and system config', TRUE, TRUE),
    ('11111111-1111-1111-1111-111111111004', 'Service', 'Service', 'Non-interactive service principal for client-credentials flows', TRUE, FALSE)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Seed: permission catalog (permission-matrix.md §2)
-- ---------------------------------------------------------------------------
INSERT INTO iam.permissions (id, key, oauth_scope, domain, resource, action, description, is_system)
VALUES
    ('22222222-2222-2222-2222-222222220001', 'iam:users:read',           'lcdrmp.iam.users.read',           'iam',  'users',        'read',     'List/view tenant users', TRUE),
    ('22222222-2222-2222-2222-222222220002', 'iam:users:write',          'lcdrmp.iam.users.write',          'iam',  'users',        'write',    'Invite/update/deactivate users', TRUE),
    ('22222222-2222-2222-2222-222222220003', 'iam:roles:read',           'lcdrmp.iam.roles.read',           'iam',  'roles',        'read',     'View role assignments', TRUE),
    ('22222222-2222-2222-2222-222222220004', 'iam:roles:write',          'lcdrmp.iam.roles.write',          'iam',  'roles',        'write',    'Assign/revoke roles (step-up MFA)', TRUE),
    ('22222222-2222-2222-2222-222222220005', 'iam:permissions:check',    'lcdrmp.iam.permissions.check',    'iam',  'permissions',  'check',    'Authorization check API', TRUE),
    ('22222222-2222-2222-2222-222222220006', 'iam:tokens:introspect',    'lcdrmp.iam.tokens.introspect',    'iam',  'tokens',       'introspect','Token introspection (service only)', TRUE),
    ('22222222-2222-2222-2222-222222220007', 'lib:libraries:read',       'lcdrmp.lib.libraries.read',       'lib',  'libraries',    'read',     'View libraries/folder trees', TRUE),
    ('22222222-2222-2222-2222-222222220008', 'lib:libraries:write',      'lcdrmp.lib.libraries.write',      'lib',  'libraries',    'write',    'Create/update libraries/root', TRUE),
    ('22222222-2222-2222-2222-222222220009', 'lib:folders:write',        'lcdrmp.lib.folders.write',        'lib',  'folders',      'write',    'Create/update/move folders', TRUE),
    ('22222222-2222-2222-2222-222222220010', 'lib:acl:write',            'lcdrmp.lib.acl.write',            'lib',  'acl',          'write',    'Manage library/folder ACLs', TRUE),
    ('22222222-2222-2222-2222-222222220011', 'doc:content:read',         'lcdrmp.doc.content.read',         'doc',  'content',      'read',     'View/download authorized docs', TRUE),
    ('22222222-2222-2222-2222-222222220012', 'doc:content:write',        'lcdrmp.doc.content.write',        'doc',  'content',      'write',    'Upload/update content', TRUE),
    ('22222222-2222-2222-2222-222222220013', 'doc:versions:read',        'lcdrmp.doc.versions.read',        'doc',  'versions',     'read',     'View version history', TRUE),
    ('22222222-2222-2222-2222-222222220014', 'doc:versions:restore',     'lcdrmp.doc.versions.restore',     'doc',  'versions',     'restore',  'Restore prior version', TRUE),
    ('22222222-2222-2222-2222-222222220015', 'doc:content:delete',       'lcdrmp.doc.content.delete',       'doc',  'content',      'delete',   'Soft-delete documents', TRUE),
    ('22222222-2222-2222-2222-222222220016', 'doc:content:purge',        'lcdrmp.doc.content.purge',        'doc',  'content',      'purge',    'Hard-delete / erasure', TRUE),
    ('22222222-2222-2222-2222-222222220017', 'meta:tags:read',           'lcdrmp.meta.tags.read',           'meta', 'tags',         'read',     'Read tags/taxonomies', TRUE),
    ('22222222-2222-2222-2222-222222220018', 'meta:tags:write',          'lcdrmp.meta.tags.write',          'meta', 'tags',         'write',    'Tag content', TRUE),
    ('22222222-2222-2222-2222-222222220019', 'meta:taxonomy:write',      'lcdrmp.meta.taxonomy.write',      'meta', 'taxonomy',     'write',    'Manage controlled vocabularies', TRUE),
    ('22222222-2222-2222-2222-222222220020', 'srch:query:execute',       'lcdrmp.srch.query.execute',       'srch', 'query',        'execute',  'Execute search/filter', TRUE),
    ('22222222-2222-2222-2222-222222220021', 'wf:submissions:create',    'lcdrmp.wf.submissions.create',    'wf',   'submissions',  'create',   'Submit for approval', TRUE),
    ('22222222-2222-2222-2222-222222220022', 'wf:submissions:read',      'lcdrmp.wf.submissions.read',      'wf',   'submissions',  'read',     'View submission status', TRUE),
    ('22222222-2222-2222-2222-222222220023', 'wf:reviews:decide',        'lcdrmp.wf.reviews.decide',        'wf',   'reviews',      'decide',   'Approve/reject', TRUE),
    ('22222222-2222-2222-2222-222222220024', 'wf:publish:execute',       'lcdrmp.wf.publish.execute',       'wf',   'publish',      'execute',  'Publish approved content', TRUE),
    ('22222222-2222-2222-2222-222222220025', 'fav:items:read',           'lcdrmp.fav.items.read',           'fav',  'items',        'read',     'Read own favorites', TRUE),
    ('22222222-2222-2222-2222-222222220026', 'fav:items:write',          'lcdrmp.fav.items.write',          'fav',  'items',        'write',    'Manage own favorites', TRUE),
    ('22222222-2222-2222-2222-222222220027', 'ntf:inbox:read',           'lcdrmp.ntf.inbox.read',           'ntf',  'inbox',        'read',     'Read own notifications', TRUE),
    ('22222222-2222-2222-2222-222222220028', 'ntf:prefs:write',          'lcdrmp.ntf.prefs.write',          'ntf',  'prefs',        'write',    'Update own notification prefs', TRUE),
    ('22222222-2222-2222-2222-222222220029', 'ntf:admin:write',          'lcdrmp.ntf.admin.write',          'ntf',  'admin',        'write',    'Tenant notification config', TRUE),
    ('22222222-2222-2222-2222-222222220030', 'aud:logs:read',            'lcdrmp.aud.logs.read',            'aud',  'logs',         'read',     'Query audit logs', TRUE),
    ('22222222-2222-2222-2222-222222220031', 'aud:reports:read',         'lcdrmp.aud.reports.read',         'aud',  'reports',      'read',     'View report dashboards', TRUE),
    ('22222222-2222-2222-2222-222222220032', 'aud:reports:export',       'lcdrmp.aud.reports.export',       'aud',  'reports',      'export',   'Export audit/report data', TRUE),
    ('22222222-2222-2222-2222-222222220033', 'sys:config:read',          'lcdrmp.sys.config.read',          'sys',  'config',       'read',     'View system/tenant config', TRUE),
    ('22222222-2222-2222-2222-222222220034', 'sys:config:write',         'lcdrmp.sys.config.write',         'sys',  'config',       'write',    'Modify system/tenant config', TRUE),
    ('22222222-2222-2222-2222-222222220035', 'sys:integrations:write',   'lcdrmp.sys.integrations.write',   'sys',  'integrations', 'write',    'Manage integrations (step-up MFA)', TRUE)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Seed: role → permission grants (permission-matrix.md §3)
-- Viewer
-- ---------------------------------------------------------------------------
INSERT INTO iam.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM iam.roles r
CROSS JOIN iam.permissions p
WHERE r.name = 'Viewer'
  AND p.key IN (
    'iam:permissions:check',
    'lib:libraries:read',
    'doc:content:read',
    'doc:versions:read',
    'meta:tags:read',
    'srch:query:execute',
    'wf:submissions:read',
    'fav:items:read',
    'fav:items:write',
    'ntf:inbox:read',
    'ntf:prefs:write'
  )
ON CONFLICT DO NOTHING;

-- Editor = Viewer + authoring
INSERT INTO iam.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM iam.roles r
CROSS JOIN iam.permissions p
WHERE r.name = 'Editor'
  AND p.key IN (
    'iam:permissions:check',
    'lib:libraries:read',
    'lib:folders:write',
    'doc:content:read',
    'doc:content:write',
    'doc:versions:read',
    'doc:versions:restore',
    'doc:content:delete',
    'meta:tags:read',
    'meta:tags:write',
    'srch:query:execute',
    'wf:submissions:create',
    'wf:submissions:read',
    'fav:items:read',
    'fav:items:write',
    'ntf:inbox:read',
    'ntf:prefs:write'
  )
ON CONFLICT DO NOTHING;

-- Admin = full interactive grant set (no iam:tokens:introspect)
INSERT INTO iam.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM iam.roles r
CROSS JOIN iam.permissions p
WHERE r.name = 'Admin'
  AND p.key <> 'iam:tokens:introspect'
ON CONFLICT DO NOTHING;

-- Service (default)
INSERT INTO iam.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM iam.roles r
CROSS JOIN iam.permissions p
WHERE r.name = 'Service'
  AND p.key IN (
    'iam:permissions:check',
    'iam:tokens:introspect'
  )
ON CONFLICT DO NOTHING;

COMMENT ON SCHEMA iam IS 'LCDRMP IAM/RBAC bounded context — roles, permissions, assignments, audit';
COMMENT ON TABLE iam.roles IS 'Named RBAC roles (Viewer, Editor, Admin, Service + custom)';
COMMENT ON TABLE iam.permissions IS 'Fine-grained permission catalog keyed as domain:resource:action';
COMMENT ON TABLE iam.role_permissions IS 'Role → permission grants; indexed on role_id and permission_id';
COMMENT ON TABLE iam.user_roles IS 'User → role assignments; indexed on role_id for join-based checks';
COMMENT ON TABLE iam.audit_events IS 'Append-only audit log for RBAC mutations and privileged actions';
