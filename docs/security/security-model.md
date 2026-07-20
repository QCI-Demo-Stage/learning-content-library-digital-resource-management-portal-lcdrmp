# LCDRMP Security Model

| Field | Value |
| --- | --- |
| Document | Security Model & RBAC Overview |
| Project | Learning Content Library & Digital Resource Management Portal (LCDRMP) |
| Epic | Authentication & Role-Based Access Control (RBAC) Service |
| Story ID | `c7f22cad-6c29-4c79-8485-ee06aed4b181` |
| Status | **FINAL** — ready for downstream implementation |
| Version | `1.0.0` |
| Effective date | 2026-07-20 |
| Supersedes | `docs/security/security-model-draft.md` (`0.1.0-draft`) |
| Review thread | `docs/security/reviews/permission-matrix-review-thread.md` |
| Classification | Internal — Security Architecture |

---

## 1. Purpose

This document is the finalized LCDRMP security model. It defines functional domains, roles, fine-grained permissions, OAuth2/OIDC integration expectations, and OWASP Top 10 / corporate IAM alignment. The normative RBAC matrix and detailed OIDC requirements live in companion documents:

- [Permission Matrix](./matrix/permission-matrix.md) (normative)
- [OIDC Integration Requirements](./oidc-integration-requirements.md) (normative)

## 2. Design Principles

1. **Least privilege** — Minimum permissions for each role’s job function.
2. **Separation of duties** — Authoring is separated from approval/publish in v1.0.0.
3. **Defense in depth** — Enforce authorization at gateway, service, and data layers.
4. **Deny by default** — Missing permission = deny.
5. **Auditable access** — Privileged actions are attributable to a subject.
6. **Federated identity** — Corporate IdP via OAuth2 Authorization Code + PKCE and OIDC; no interactive user password stores in LCDRMP.
7. **Scope ↔ permission binding** — One application scope per permission; tokens carry only granted scopes.
8. **Scope is necessary, not sufficient** — Object-level ACLs and publish state still apply (BOLA prevention).

## 3. Platform Functional Domains

| Domain ID | Domain | Description |
| --- | --- | --- |
| `IAM` | Identity & Access Management | Users, roles, permission checks, token introspection (service) |
| `LIB` | Library & Hierarchy | Libraries, folders, ACL inheritance |
| `DOC` | Documents & Versioning | Upload, download, versions, soft-delete, purge |
| `META` | Metadata & Tagging | Tags, taxonomies, attributes |
| `SRCH` | Search & Filtering | Authorized full-text and faceted search |
| `WF` | Approval Workflows | Submit, review, approve/reject, publish |
| `FAV` | Favorites & Bookmarks | Personal favorites/bookmarks |
| `NTF` | Notifications | Inbox and preference management |
| `AUD` | Audit & Reporting | Audit query, dashboards, export |
| `SYS` | System Administration | Tenant config, integrations, retention |

## 4. Roles

### 4.1 Admin

Full operational control of a tenant: user/role management, library roots and ACLs, workflow decisions, publish, audit access, and system configuration. Bound by IdP MFA and privileged-operation step-up (§8).

### 4.2 Editor

Create and maintain content in authorized libraries: folders (non-root), documents, metadata tags, submit for approval, personal favorites/notifications. Cannot approve/publish, manage users, or change system config.

### 4.3 Viewer

Discover and consume **published** resources in authorized libraries: browse, search, download permitted assets, manage own favorites and notification preferences. No shared-content mutations; no workflow decisions; no admin/audit export.

### 4.4 Service principal (non-interactive)

Logical principal for microservices using the **client-credentials** grant. Not a human role. Receives only explicitly assigned service scopes (for example `lcdrmp.iam.tokens.introspect`, `lcdrmp.iam.permissions.check`). Human Admin tokens must **not** include introspection by default (**SL-06**).

### 4.5 Deferred roles (out of scope for v1.0.0)

| Role | Intent | Tracking |
| --- | --- | --- |
| Approver | Peer review / decide without full Admin | Deferred per **SL-01** |

## 5. Permission catalog (summary)

Permissions use `{domain}:{resource}:{action}`. Full catalog, role grants, and scope names are normative in [permission-matrix.md](./matrix/permission-matrix.md).

Key clarifications from review:

- `doc:content:delete` = soft-delete (Editor + Admin).
- `doc:content:purge` = hard delete / erasure (Admin only) (**SL-07**).
- Viewer `doc:versions:read` = published-visible versions only (**SL-02**).
- `wf:reviews:decide` and `wf:publish:execute` = Admin only (**SL-01**).

## 6. Object-level authorization (BOLA)

Granting a scope/permission allows API invocation but does **not** bypass:

1. Library/folder ACL membership  
2. Document publish/lifecycle visibility rules  
3. Tenant isolation  

Every read/write path must enforce object ACL checks after scope validation (**SL-08**).

## 7. Privileged-operation controls

For `iam:roles:write` and `sys:integrations:write` (**SL-05**):

| Control | Requirement |
| --- | --- |
| Role | Admin |
| Scope | Matching write scope present |
| Step-up | MFA / re-authentication within configured ACR window |
| Audit | Mandatory event with actor, target, reason code, outcome |
| Dual-control | Future enhancement (not required in v1.0.0) |

## 8. OWASP Top 10 (2021) alignment

| OWASP | Control |
| --- | --- |
| A01 Broken Access Control | RBAC matrix + deny-by-default + object ACL + publish gates |
| A02 Cryptographic Failures | TLS in transit; secrets in secrets manager; no app password DB for humans |
| A03 Injection | Validated inputs; parameterized data access (implementation mandate) |
| A04 Insecure Design | SoD on approve/publish; least-privilege scopes; threat-modeled domains |
| A05 Security Misconfiguration | OIDC hardened clients; insecure grants disabled; secure cookies |
| A06 Vulnerable Components | CI dependency scanning; pinned IdP/crypto libraries |
| A07 Identification & Auth Failures | Corporate MFA; PKCE; rotating refresh (BFF only); no ROPC/implicit |
| A08 Software & Data Integrity | JWKS signature validation; audited role/config changes |
| A09 Security Logging Failures | `AUD` permissions; log authz denials and admin mutations |
| A10 SSRF | Allowlisted integration endpoints; gated by `sys:integrations:write` |

## 9. Corporate IAM alignment

| Practice | Approach |
| --- | --- |
| Centralized identity | Corporate IdP (OIDC) |
| RBAC | Named roles + explicit matrix |
| Least privilege | Fine-grained scopes; bundles as upper bound |
| Joiner-Mover-Leaver | IdP group sync; deprovision removes grants |
| Privileged access | Step-up MFA; service principals for introspection |
| Auditability | Immutable audit for authn/authz/admin events |

## 10. Related artifacts

| Artifact | Path |
| --- | --- |
| Draft (historical) | `docs/security/security-model-draft.md` |
| Review thread | `docs/security/reviews/permission-matrix-review-thread.md` |
| Normative matrix | `docs/security/matrix/permission-matrix.md` |
| OIDC requirements | `docs/security/oidc-integration-requirements.md` |

## 11. Document control

| Version | Date | Change |
| --- | --- | --- |
| `0.1.0-draft` | 2026-07-20 | Initial draft |
| `1.0.0` | 2026-07-20 | Incorporated SL-01–SL-09; finalized for implementation |

## 12. Approval signature

| Item | Value |
| --- | --- |
| Document version | `1.0.0` |
| Version tag | `security-model-v1.0.0` |
| Documentation review | Complete — all review comments SL-01–SL-09 incorporated |
| Approval for downstream implementation design | **Approved** (story documentation finalization) |
| Approval signature | `LCDRMP-SEC-MODEL-v1.0.0` — signed off for implementation handoff on 2026-07-20 by Security Model Story Execution after asynchronous Security Lead checklist review (`permission-matrix-review-thread.md`) |
| Production IAM go-live | Requires named human Security Lead / IAM owner countersignature under corporate change management — **not** asserted by this document |

---

*End of security model v1.0.0*
