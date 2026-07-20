# LCDRMP Security Model — Draft

| Field | Value |
| --- | --- |
| Document | Security Model & Permission Matrix (Draft) |
| Project | Learning Content Library & Digital Resource Management Portal (LCDRMP) |
| Epic | Authentication & Role-Based Access Control (RBAC) Service |
| Story ID | `c7f22cad-6c29-4c79-8485-ee06aed4b181` |
| Task ID | `f11e7a3e-3a76-4ad8-aaed-e0314fcd5663` |
| Status | **SUPERSEDED** by `docs/security/security-model.md` (`1.0.0`) |
| Version | `0.1.0-draft` |
| Date | 2026-07-20 |
| Classification | Internal — Security Architecture |

> This draft is retained for auditability. Implementers must use **v1.0.0** artifacts: `security-model.md`, `matrix/permission-matrix.md`, and `oidc-integration-requirements.md`.

---

## 1. Purpose

This document defines the LCDRMP platform security model: functional domains, RBAC roles, fine-grained permissions, OAuth2/OpenID Connect (OIDC) scope mapping, and alignment with OWASP Top 10 and corporate Identity and Access Management (IAM) standards. It is the authoritative draft for downstream RBAC service implementation.

## 2. Design Principles

1. **Least privilege** — Grant only the minimum permissions required for a role’s job function.
2. **Separation of duties** — Publishing/approval actions are distinct from content authoring where feasible.
3. **Defense in depth** — Authorization is enforced at API gateway, service, and data layers.
4. **Explicit deny by default** — Missing permission = deny; no implicit grants via wildcards in production.
5. **Auditable access** — Every privileged action is attributable to a subject (user or service account).
6. **Standards-aligned identity** — Corporate IdP via OAuth2 Authorization Code + PKCE and OIDC; no local password stores for interactive users.
7. **Scope ↔ permission binding** — Each permission maps to exactly one application scope; tokens carry only granted scopes.

## 3. Platform Functional Domains

| Domain ID | Domain | Description |
| --- | --- | --- |
| `IAM` | Identity & Access Management | User/role assignment, permission checks, token introspection, service-account management |
| `LIB` | Library & Hierarchy | Hierarchical libraries, folders, move/copy, ACL inheritance |
| `DOC` | Documents & Versioning | Upload, download, version history, restore, soft-delete |
| `META` | Metadata & Tagging | Taxonomy, tags, custom attributes, bulk tagging |
| `SRCH` | Search & Filtering | Full-text and faceted search across authorized content |
| `WF` | Approval Workflows | Submit, review, approve/reject, publish gates |
| `FAV` | Favorites & Bookmarks | Personal favorites and bookmarks |
| `NTF` | Notifications | In-app and delivery preferences for platform events |
| `AUD` | Audit & Reporting | Audit log query, compliance reports, dashboards |
| `SYS` | System Administration | Tenant/config, feature flags, retention policies, integration settings |

---

## 4. Role Definitions

LCDRMP uses three primary platform roles. Roles are assigned at tenant (organization) scope unless a more specific library ACL overrides viewer/editor access for a subtree.

### 4.1 Admin

| Attribute | Definition |
| --- | --- |
| Intent | Full operational control of the tenant’s LCDRMP instance |
| Typical actors | Platform operators, content governance leads, IT IAM delegates |
| Capabilities | Manage users/roles, configure libraries, override workflows, access audit data, manage system settings |
| Constraints | Still bound by corporate IdP MFA and break-glass procedures; destructive system ops require dual control (future enhancement) |

### 4.2 Editor

| Attribute | Definition |
| --- | --- |
| Intent | Create and maintain learning content within authorized libraries |
| Typical actors | Instructional designers, content authors, librarians |
| Capabilities | Create/update documents and metadata, manage folder structure (non-root), submit for approval, manage own favorites/notifications |
| Constraints | Cannot approve own submissions where SoD policy is enabled; cannot manage users or system config; cannot purge audit logs |

### 4.3 Viewer

| Attribute | Definition |
| --- | --- |
| Intent | Discover and consume published learning resources |
| Typical actors | Learners, managers, auditors with read-only needs |
| Capabilities | Browse authorized libraries, search published content, download permitted assets, manage own favorites/bookmarks and notification preferences |
| Constraints | No create/update/delete on shared content; no workflow decisions; no admin or audit export beyond personal activity (if exposed) |

### 4.4 Role hierarchy (informative)

```
Admin ⊇ Editor ⊇ Viewer   (for content-domain read paths)
```

Admin does **not** automatically imply every Editor mutation in all domains when a permission is marked Admin-only (e.g., `iam:users:write`, `sys:config:write`). The RBAC matrix in §6 is normative.

---

## 5. Permission Catalog

Permissions use the pattern: `{domain}:{resource}:{action}`.

### 5.1 IAM

| Permission | Description |
| --- | --- |
| `iam:users:read` | List/view user profiles within tenant |
| `iam:users:write` | Invite, update, deactivate users |
| `iam:roles:read` | View role assignments |
| `iam:roles:write` | Assign/revoke roles |
| `iam:permissions:check` | Invoke authorization check API (self and delegated service use) |
| `iam:tokens:introspect` | Introspect/validate tokens (service-to-service) |

### 5.2 Library & Hierarchy (`LIB`)

| Permission | Description |
| --- | --- |
| `lib:libraries:read` | View libraries and folder trees |
| `lib:libraries:write` | Create/update libraries and root structure |
| `lib:folders:write` | Create/update/move folders within authorized libraries |
| `lib:acl:write` | Manage library/folder access control lists |

### 5.3 Documents & Versioning (`DOC`)

| Permission | Description |
| --- | --- |
| `doc:content:read` | View metadata and download authorized documents |
| `doc:content:write` | Upload and update document content |
| `doc:versions:read` | View version history |
| `doc:versions:restore` | Restore a prior version |
| `doc:content:delete` | Soft-delete documents |

### 5.4 Metadata & Tagging (`META`)

| Permission | Description |
| --- | --- |
| `meta:tags:read` | Read tags and taxonomies |
| `meta:tags:write` | Create/update tags on content |
| `meta:taxonomy:write` | Manage controlled vocabularies / taxonomies |

### 5.5 Search (`SRCH`)

| Permission | Description |
| --- | --- |
| `srch:query:execute` | Execute search/filter queries (results still filtered by object ACLs) |

### 5.6 Approval Workflows (`WF`)

| Permission | Description |
| --- | --- |
| `wf:submissions:create` | Submit content for approval |
| `wf:submissions:read` | View submission status and history |
| `wf:reviews:decide` | Approve or reject submissions |
| `wf:publish:execute` | Publish approved content to consumers |

### 5.7 Favorites & Bookmarks (`FAV`)

| Permission | Description |
| --- | --- |
| `fav:items:read` | Read own favorites/bookmarks |
| `fav:items:write` | Create/update/delete own favorites/bookmarks |

### 5.8 Notifications (`NTF`)

| Permission | Description |
| --- | --- |
| `ntf:inbox:read` | Read own notifications |
| `ntf:prefs:write` | Update own notification preferences |
| `ntf:admin:write` | Configure tenant notification templates/channels |

### 5.9 Audit & Reporting (`AUD`)

| Permission | Description |
| --- | --- |
| `aud:logs:read` | Query audit logs |
| `aud:reports:read` | View compliance/reporting dashboards |
| `aud:reports:export` | Export audit/report data |

### 5.10 System Administration (`SYS`)

| Permission | Description |
| --- | --- |
| `sys:config:read` | View tenant/system configuration |
| `sys:config:write` | Modify tenant/system configuration |
| `sys:integrations:write` | Manage IdP/storage/search integration settings |

---

## 6. RBAC Permission Matrix (Draft)

Legend: `Y` = granted; `—` = not granted.

| Permission | Viewer | Editor | Admin |
| --- | --- | --- | --- |
| `iam:users:read` | — | — | Y |
| `iam:users:write` | — | — | Y |
| `iam:roles:read` | — | — | Y |
| `iam:roles:write` | — | — | Y |
| `iam:permissions:check` | Y | Y | Y |
| `iam:tokens:introspect` | — | — | Y¹ |
| `lib:libraries:read` | Y | Y | Y |
| `lib:libraries:write` | — | — | Y |
| `lib:folders:write` | — | Y | Y |
| `lib:acl:write` | — | — | Y |
| `doc:content:read` | Y | Y | Y |
| `doc:content:write` | — | Y | Y |
| `doc:versions:read` | Y² | Y | Y |
| `doc:versions:restore` | — | Y | Y |
| `doc:content:delete` | — | Y | Y |
| `meta:tags:read` | Y | Y | Y |
| `meta:tags:write` | — | Y | Y |
| `meta:taxonomy:write` | — | — | Y |
| `srch:query:execute` | Y | Y | Y |
| `wf:submissions:create` | — | Y | Y |
| `wf:submissions:read` | Y³ | Y | Y |
| `wf:reviews:decide` | — | — | Y |
| `wf:publish:execute` | — | — | Y |
| `fav:items:read` | Y | Y | Y |
| `fav:items:write` | Y | Y | Y |
| `ntf:inbox:read` | Y | Y | Y |
| `ntf:prefs:write` | Y | Y | Y |
| `ntf:admin:write` | — | — | Y |
| `aud:logs:read` | — | — | Y |
| `aud:reports:read` | — | — | Y |
| `aud:reports:export` | — | — | Y |
| `sys:config:read` | — | — | Y |
| `sys:config:write` | — | — | Y |
| `sys:integrations:write` | — | — | Y |

**Notes**

1. `iam:tokens:introspect` is primarily for trusted microservices using client-credentials; Admin may be granted for break-glass tooling. Interactive user tokens should not include this scope by default.
2. Viewer version history is limited to published/current-visible versions unless library ACL grants richer history.
3. Viewer may read submission status only for content they can already read (e.g., published lifecycle labels), not confidential reviewer notes.

---

## 7. OAuth2 / OIDC Scope Mapping

### 7.1 Scope naming convention

Application scopes follow: `lcdrmp.{domain}.{resource}.{action}` and map 1:1 to permissions.

OIDC standard scopes remain unchanged: `openid`, `profile`, `email`, `offline_access` (refresh tokens, if policy allows).

### 7.2 Permission → scope map

| Permission | OAuth2 Scope |
| --- | --- |
| `iam:users:read` | `lcdrmp.iam.users.read` |
| `iam:users:write` | `lcdrmp.iam.users.write` |
| `iam:roles:read` | `lcdrmp.iam.roles.read` |
| `iam:roles:write` | `lcdrmp.iam.roles.write` |
| `iam:permissions:check` | `lcdrmp.iam.permissions.check` |
| `iam:tokens:introspect` | `lcdrmp.iam.tokens.introspect` |
| `lib:libraries:read` | `lcdrmp.lib.libraries.read` |
| `lib:libraries:write` | `lcdrmp.lib.libraries.write` |
| `lib:folders:write` | `lcdrmp.lib.folders.write` |
| `lib:acl:write` | `lcdrmp.lib.acl.write` |
| `doc:content:read` | `lcdrmp.doc.content.read` |
| `doc:content:write` | `lcdrmp.doc.content.write` |
| `doc:versions:read` | `lcdrmp.doc.versions.read` |
| `doc:versions:restore` | `lcdrmp.doc.versions.restore` |
| `doc:content:delete` | `lcdrmp.doc.content.delete` |
| `meta:tags:read` | `lcdrmp.meta.tags.read` |
| `meta:tags:write` | `lcdrmp.meta.tags.write` |
| `meta:taxonomy:write` | `lcdrmp.meta.taxonomy.write` |
| `srch:query:execute` | `lcdrmp.srch.query.execute` |
| `wf:submissions:create` | `lcdrmp.wf.submissions.create` |
| `wf:submissions:read` | `lcdrmp.wf.submissions.read` |
| `wf:reviews:decide` | `lcdrmp.wf.reviews.decide` |
| `wf:publish:execute` | `lcdrmp.wf.publish.execute` |
| `fav:items:read` | `lcdrmp.fav.items.read` |
| `fav:items:write` | `lcdrmp.fav.items.write` |
| `ntf:inbox:read` | `lcdrmp.ntf.inbox.read` |
| `ntf:prefs:write` | `lcdrmp.ntf.prefs.write` |
| `ntf:admin:write` | `lcdrmp.ntf.admin.write` |
| `aud:logs:read` | `lcdrmp.aud.logs.read` |
| `aud:reports:read` | `lcdrmp.aud.reports.read` |
| `aud:reports:export` | `lcdrmp.aud.reports.export` |
| `sys:config:read` | `lcdrmp.sys.config.read` |
| `sys:config:write` | `lcdrmp.sys.config.write` |
| `sys:integrations:write` | `lcdrmp.sys.integrations.write` |

### 7.3 Role → default scope bundles

| Role | Default scope bundle (in addition to `openid profile email`) |
| --- | --- |
| Viewer | `lcdrmp.iam.permissions.check`, `lcdrmp.lib.libraries.read`, `lcdrmp.doc.content.read`, `lcdrmp.doc.versions.read`, `lcdrmp.meta.tags.read`, `lcdrmp.srch.query.execute`, `lcdrmp.wf.submissions.read`, `lcdrmp.fav.items.read`, `lcdrmp.fav.items.write`, `lcdrmp.ntf.inbox.read`, `lcdrmp.ntf.prefs.write` |
| Editor | All Viewer scopes + `lcdrmp.lib.folders.write`, `lcdrmp.doc.content.write`, `lcdrmp.doc.versions.restore`, `lcdrmp.doc.content.delete`, `lcdrmp.meta.tags.write`, `lcdrmp.wf.submissions.create` |
| Admin | All Editor scopes + remaining Admin-only scopes listed in §6 |

Clients MUST request only needed scopes; the authorization server MUST filter requested scopes to those allowed by the subject’s roles.

---

## 8. OAuth2 / OpenID Connect Integration Requirements (Draft)

### 8.1 Identity provider

- Corporate IdP must support **OIDC Discovery** (`/.well-known/openid-configuration`).
- Supported grant for interactive users: **Authorization Code + PKCE** (S256).
- Supported grant for services: **Client Credentials** with constrained scopes.
- Implicit and Resource Owner Password Credentials grants are **prohibited**.

### 8.2 Token requirements

| Token | Requirements |
| --- | --- |
| ID Token | JWT; validate `iss`, `aud`, `exp`, `iat`, `nonce` (auth code flow); signature via JWKS |
| Access Token | Opaque or JWT; if JWT, validate signature/`iss`/`aud`/`exp`; carry `scope` and `sub` |
| Refresh Token | Rotating refresh tokens; bind to client; revoke on logout/compromise |

### 8.3 Client types

| Client | Type | Notes |
| --- | --- | --- |
| LCDRMP Web App | Public SPA or confidential BFF | Prefer Backend-for-Frontend; PKCE required; no long-lived secrets in browser |
| LCDRMP API Gateway | Confidential / resource server | Validates access tokens; enforces scope gates |
| Microservices | Confidential | Client credentials; least-privilege scopes only |

### 8.4 Claims & role mapping

| Claim / source | Usage |
| --- | --- |
| `sub` | Stable subject identifier; primary foreign key for local user record |
| `email`, `email_verified` | Profile sync; require verified email for privileged roles |
| `groups` or IdP app roles | Mapped to LCDRMP roles (`Admin`, `Editor`, `Viewer`) via configurable claim map |
| Custom claim `lcdrmp_roles` (optional) | Explicit role array when IdP supports app-specific roles |

Role resolution order: explicit `lcdrmp_roles` → IdP group/role map → deny elevated access (default Viewer only if tenant policy allows auto-provision).

### 8.5 Session & logout

- Front-channel or back-channel logout per IdP capability.
- Local session termination MUST revoke refresh tokens and clear BFF cookies (`Secure`, `HttpOnly`, `SameSite=Lax|Strict`).

### 8.6 Service account policy

- No shared human credentials for automation.
- Client secrets stored in secrets manager; never in source control or plaintext config.
- Token lifetime for client-credentials access tokens: short (≤ 15 minutes recommended).

---

## 9. OWASP Top 10 Alignment (2021)

| OWASP | Control in this model |
| --- | --- |
| A01 Broken Access Control | Central RBAC matrix; deny-by-default; object-level ACL on libraries/docs; scope checks on every API |
| A02 Cryptographic Failures | TLS in transit; encrypted secrets; no password vault in app for interactive users |
| A03 Injection | Parameterized queries; validated inputs at API boundary (implementation requirement) |
| A04 Insecure Design | Threat-modeled roles/SoD; approval gates for publish; least-privilege scopes |
| A05 Security Misconfiguration | Hardened OIDC clients; disabled insecure grants; secure cookie flags |
| A06 Vulnerable Components | Dependency scanning in CI (implementation); pin IdP SDK versions |
| A07 Identification & Auth Failures | Corporate IdP MFA; PKCE; rotating refresh; no ROPC/implicit |
| A08 Software & Data Integrity | Signed tokens via JWKS; audited role changes; protected publish path |
| A09 Security Logging Failures | `AUD` domain permissions; mandatory audit of authz denials and admin actions |
| A10 SSRF | Integration allowlists for IdP/storage endpoints (`sys:integrations:write` gated) |

---

## 10. Corporate IAM Standards Alignment

| Standard / practice | LCDRMP approach |
| --- | --- |
| Centralized identity | Delegate authentication to corporate IdP (OIDC) |
| RBAC | Named roles with explicit permission matrix |
| Least privilege | Fine-grained scopes; role bundles as upper bound |
| Joiner-Mover-Leaver | Role sync from IdP; deprovision removes local grants |
| Privileged access | Admin scopes tightly held; introspect limited to services |
| Auditability | Immutable audit events for authn/authz/admin mutations |
| Data classification | Access filtered by library ACL + document publish state |

---

## 11. Open Questions for Security Lead Review

1. Should Editors be allowed `wf:reviews:decide` for peer review pools, or remain Admin-only?
2. Is Viewer access to `doc:versions:read` limited to published versions only (recommended)?
3. Confirm claim mapping source (`groups` vs custom `lcdrmp_roles`).
4. Confirm whether `offline_access` is permitted for the web client.
5. Dual-control requirement for `sys:integrations:write` and `iam:roles:write`?

---

## 12. Document Control (Draft)

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| `0.1.0-draft` | 2026-07-20 | LCDRMP Security Model Story Execution | Initial draft: domains, roles, matrix, OIDC mapping |

**Next step:** Asynchronous security lead review (`docs/security/reviews/`), then finalize as `v1.0.0`.
