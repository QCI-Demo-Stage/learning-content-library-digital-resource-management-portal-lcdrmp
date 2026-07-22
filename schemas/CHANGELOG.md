# Schema Changelog

## schema-v1.0.0 — 2026-07-22

Initial Draft-07 metadata schema for LCDRMP learning assets.

- Mandatory fields: `title`, `description`, `author`, `version`
- Optional fields: `schemaVersion`, `assetId`, `tags`, `language`, `contentType`, `skillLevel`, `audience`, `keywords`, `status`, `license`, `durationMinutes`, `libraryId`, `folderId`, `createdAt`, `updatedAt`, `customAttributes`
- Embedded controlled tag taxonomy (`definitions.tagTaxonomy`)
- Versioned path: `schemas/v1.0/metadata.schema.json`
- CI validates `schemas/examples/valid/*.json` with `ajv-cli`
