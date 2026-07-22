# LCDRMP Learning Asset Metadata Schema

JSON Schema (Draft-07) for learning asset metadata and the controlled tag taxonomy used by the Metadata & Tagging Engine (`svc-metadata`).

## Layout

| Path | Purpose |
| --- | --- |
| `metadata.schema.json` | Canonical / latest schema (currently v1.0) |
| `v1.0/metadata.schema.json` | Immutable versioned schema revision |
| `examples/valid/` | Sample payloads validated in CI |

## Schema versioning

- Directory versioning: `schemas/v{MAJOR}.{MINOR}/metadata.schema.json`
- Payload field `schemaVersion` must match the directory major.minor (e.g. `"1.0"`)
- Git tags: `schema-v{MAJOR}.{MINOR}.{PATCH}` (e.g. `schema-v1.0.0`)
- Breaking changes bump `MAJOR` and add a new version directory; previous majors remain for dual-run compatibility

## Mandatory fields

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | 1–256 chars |
| `description` | string | 1–4000 chars |
| `author` | string \| object | Display name, or `{ name, email?, userId? }` |
| `version` | string | SemVer content version |

## Tag taxonomy

Tags are namespaced `category:value` enums embedded in the schema (`definitions.tagTaxonomy`):

- **domain** — compliance, leadership, technical, soft-skills, onboarding, safety, product, sales, hr, finance, security
- **format** — pdf, video, audio, html, pptx, docx, scorm-package, interactive
- **topic** — harassment-prevention, data-privacy, information-security, code-of-conduct, performance-management, customer-success, product-training, tools-and-systems
- **delivery** — self-paced, instructor-led, blended, microlearning
- **compliance** — required, optional, regulated
- **region** — global, na, emea, apac, latam

Free-text search terms belong in `keywords`, not `tags`.

## Extensibility

Use `customAttributes` for tenant-specific scalar/array values without changing the core schema. Unknown top-level properties are rejected (`additionalProperties: false`).

## Local validation

```bash
cd schemas
npm ci
npm run validate
```

CI runs the same `ajv validate` command on every pull request and fails the job on any validation error.
