-- LCDRMP Library / Folder schema (Aurora PostgreSQL)
-- Story: Develop Library and Folder CRUD APIs with RBAC Enforcement
-- Aligns with architecture svc-library and permission-matrix LIB domain.
--
-- Tables: libraries, folders (hierarchical via parent_folder_id)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SCHEMA IF NOT EXISTS library;

-- ---------------------------------------------------------------------------
-- libraries
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS library.libraries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(128) NOT NULL,
    description     TEXT,
    tenant_id       UUID,
    status          VARCHAR(32)  NOT NULL DEFAULT 'active',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_by      VARCHAR(128),
    updated_by      VARCHAR(128),
    CONSTRAINT libraries_status_chk CHECK (status IN ('active', 'archived')),
    CONSTRAINT libraries_name_nonempty_chk CHECK (char_length(trim(name)) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_libraries_name_global
    ON library.libraries (LOWER(name))
    WHERE tenant_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_libraries_name_tenant
    ON library.libraries (tenant_id, LOWER(name))
    WHERE tenant_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_libraries_tenant_id ON library.libraries (tenant_id);
CREATE INDEX IF NOT EXISTS idx_libraries_status ON library.libraries (status);

-- ---------------------------------------------------------------------------
-- folders (adjacency list + materialized path for hierarchical queries)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS library.folders (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    library_id          UUID NOT NULL REFERENCES library.libraries (id) ON DELETE CASCADE,
    parent_folder_id    UUID REFERENCES library.folders (id) ON DELETE CASCADE,
    name                VARCHAR(128) NOT NULL,
    path                TEXT NOT NULL,
    inherit_acl         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by          VARCHAR(128),
    updated_by          VARCHAR(128),
    CONSTRAINT folders_name_nonempty_chk CHECK (char_length(trim(name)) > 0),
    CONSTRAINT folders_not_self_parent_chk CHECK (
        parent_folder_id IS NULL OR parent_folder_id <> id
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_folders_sibling_name
    ON library.folders (library_id, COALESCE(parent_folder_id, '00000000-0000-0000-0000-000000000000'::uuid), LOWER(name));

CREATE INDEX IF NOT EXISTS idx_folders_library_id ON library.folders (library_id);
CREATE INDEX IF NOT EXISTS idx_folders_parent_folder_id ON library.folders (parent_folder_id);
CREATE INDEX IF NOT EXISTS idx_folders_path ON library.folders (path);

-- Ensure parent belongs to same library (trigger)
CREATE OR REPLACE FUNCTION library.enforce_folder_parent_same_library()
RETURNS TRIGGER AS $$
DECLARE
    parent_library UUID;
BEGIN
    IF NEW.parent_folder_id IS NULL THEN
        RETURN NEW;
    END IF;
    SELECT library_id INTO parent_library
      FROM library.folders
     WHERE id = NEW.parent_folder_id;
    IF parent_library IS NULL THEN
        RAISE EXCEPTION 'invalid_parent_folder: parent_folder_id % does not exist', NEW.parent_folder_id
            USING ERRCODE = 'foreign_key_violation';
    END IF;
    IF parent_library <> NEW.library_id THEN
        RAISE EXCEPTION 'invalid_parent_folder: parent must belong to the same library'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_folders_parent_same_library ON library.folders;
CREATE TRIGGER trg_folders_parent_same_library
    BEFORE INSERT OR UPDATE OF parent_folder_id, library_id
    ON library.folders
    FOR EACH ROW
    EXECUTE PROCEDURE library.enforce_folder_parent_same_library();
