# LCDRMP RBAC Permission Matrix

| Field | Value |
| --- | --- |
| Document | Normative Permission Matrix |
| Version | `1.0.0` |
| Version tag | `security-model-v1.0.0` |
| Status | **FINAL** |
| Effective date | 2026-07-20 |
| Parent | [Security Model](../security-model.md) |
| Review | [Review thread](../reviews/permission-matrix-review-thread.md) |

Legend: `Y` = granted; `—` = not granted.

---

## 1. Roles in this matrix

| Role | Interactive | Notes |
| --- | --- | --- |
| Viewer | Yes | Published content consumption |
| Editor | Yes | Content authoring + submit |
| Admin | Yes | Tenant administration + approve/publish |
| Service | No | Client-credentials microservices only |

---

## 2. Permission → OAuth2 scope map

| Permission | OAuth2 scope | Description |
| --- | --- | --- |
| `iam:users:read` | `lcdrmp.iam.users.read` | List/view tenant users |
| `iam:users:write` | `lcdrmp.iam.users.write` | Invite/update/deactivate users |
| `iam:roles:read` | `lcdrmp.iam.roles.read` | View role assignments |
| `iam:roles:write` | `lcdrmp.iam.roles.write` | Assign/revoke roles (step-up MFA) |
| `iam:permissions:check` | `lcdrmp.iam.permissions.check` | Authorization check API |
| `iam:tokens:introspect` | `lcdrmp.iam.tokens.introspect` | Token introspection (service only) |
| `lib:libraries:read` | `lcdrmp.lib.libraries.read` | View libraries/folder trees |
| `lib:libraries:write` | `lcdrmp.lib.libraries.write` | Create/update libraries/root |
| `lib:folders:write` | `lcdrmp.lib.folders.write` | Create/update/move folders |
| `lib:acl:write` | `lcdrmp.lib.acl.write` | Manage library/folder ACLs |
| `doc:content:read` | `lcdrmp.doc.content.read` | View/download authorized docs |
| `doc:content:write` | `lcdrmp.doc.content.write` | Upload/update content |
| `doc:versions:read` | `lcdrmp.doc.versions.read` | View version history |
| `doc:versions:restore` | `lcdrmp.doc.versions.restore` | Restore prior version |
| `doc:content:delete` | `lcdrmp.doc.content.delete` | Soft-delete documents |
| `doc:content:purge` | `lcdrmp.doc.content.purge` | Hard-delete / erasure |
| `meta:tags:read` | `lcdrmp.meta.tags.read` | Read tags/taxonomies |
| `meta:tags:write` | `lcdrmp.meta.tags.write` | Tag content |
| `meta:taxonomy:write` | `lcdrmp.meta.taxonomy.write` | Manage controlled vocabularies |
| `srch:query:execute` | `lcdrmp.srch.query.execute` | Execute search/filter |
| `wf:submissions:create` | `lcdrmp.wf.submissions.create` | Submit for approval |
| `wf:submissions:read` | `lcdrmp.wf.submissions.read` | View submission status |
| `wf:reviews:decide` | `lcdrmp.wf.reviews.decide` | Approve/reject |
| `wf:publish:execute` | `lcdrmp.wf.publish.execute` | Publish approved content |
| `fav:items:read` | `lcdrmp.fav.items.read` | Read own favorites |
| `fav:items:write` | `lcdrmp.fav.items.write` | Manage own favorites |
| `ntf:inbox:read` | `lcdrmp.ntf.inbox.read` | Read own notifications |
| `ntf:prefs:write` | `lcdrmp.ntf.prefs.write` | Update own notification prefs |
| `ntf:admin:write` | `lcdrmp.ntf.admin.write` | Tenant notification config |
| `aud:logs:read` | `lcdrmp.aud.logs.read` | Query audit logs |
| `aud:reports:read` | `lcdrmp.aud.reports.read` | View report dashboards |
| `aud:reports:export` | `lcdrmp.aud.reports.export` | Export audit/report data |
| `sys:config:read` | `lcdrmp.sys.config.read` | View system/tenant config |
| `sys:config:write` | `lcdrmp.sys.config.write` | Modify system/tenant config |
| `sys:integrations:write` | `lcdrmp.sys.integrations.write` | Manage integrations (step-up MFA) |

---

## 3. RBAC matrix (normative)

| Permission | Viewer | Editor | Admin | Service |
| --- | --- | --- | --- | --- |
| `iam:users:read` | — | — | Y | —¹ |
| `iam:users:write` | — | — | Y | — |
| `iam:roles:read` | — | — | Y | —¹ |
| `iam:roles:write` | — | — | Y² | — |
| `iam:permissions:check` | Y | Y | Y | Y |
| `iam:tokens:introspect` | — | — | — | Y |
| `lib:libraries:read` | Y | Y | Y | —¹ |
| `lib:libraries:write` | — | — | Y | — |
| `lib:folders:write` | — | Y | Y | — |
| `lib:acl:write` | — | — | Y | — |
| `doc:content:read` | Y³ | Y | Y | —¹ |
| `doc:content:write` | — | Y | Y | — |
| `doc:versions:read` | Y⁴ | Y | Y | — |
| `doc:versions:restore` | — | Y | Y | — |
| `doc:content:delete` | — | Y | Y | — |
| `doc:content:purge` | — | — | Y | — |
| `meta:tags:read` | Y | Y | Y | — |
| `meta:tags:write` | — | Y | Y | — |
| `meta:taxonomy:write` | — | — | Y | — |
| `srch:query:execute` | Y | Y | Y | —¹ |
| `wf:submissions:create` | — | Y | Y | — |
| `wf:submissions:read` | Y⁵ | Y | Y | — |
| `wf:reviews:decide` | — | — | Y | — |
| `wf:publish:execute` | — | — | Y | — |
| `fav:items:read` | Y | Y | Y | — |
| `fav:items:write` | Y | Y | Y | — |
| `ntf:inbox:read` | Y | Y | Y | — |
| `ntf:prefs:write` | Y | Y | Y | — |
| `ntf:admin:write` | — | — | Y | — |
| `aud:logs:read` | — | — | Y | —¹ |
| `aud:reports:read` | — | — | Y | —¹ |
| `aud:reports:export` | — | — | Y | — |
| `sys:config:read` | — | — | Y | —¹ |
| `sys:config:write` | — | — | Y | — |
| `sys:integrations:write` | — | — | Y² | — |

### Notes

1. Individual service clients may be granted read scopes only when a specific integration requires them; default Service bundle is `iam:permissions:check` + `iam:tokens:introspect` only.
2. Requires MFA step-up / re-auth and audited reason code (see Security Model §7).
3. Viewer reads are limited to content permitted by library ACL **and** published (or otherwise consumer-visible) lifecycle state.
4. Viewer version history is **published-visible versions only**; draft/unpublished versions must not be returned (**SL-02**).
5. Viewer submission visibility is limited to non-confidential status on readable content; reviewer notes remain Admin/Editor (submitter) scoped as implemented by workflow service.

---

## 4. Default scope bundles

Standard OIDC scopes for interactive users: `openid profile email`.

| Principal | Default application scopes |
| --- | --- |
| Viewer | `lcdrmp.iam.permissions.check`, `lcdrmp.lib.libraries.read`, `lcdrmp.doc.content.read`, `lcdrmp.doc.versions.read`, `lcdrmp.meta.tags.read`, `lcdrmp.srch.query.execute`, `lcdrmp.wf.submissions.read`, `lcdrmp.fav.items.read`, `lcdrmp.fav.items.write`, `lcdrmp.ntf.inbox.read`, `lcdrmp.ntf.prefs.write` |
| Editor | Viewer bundle + `lcdrmp.lib.folders.write`, `lcdrmp.doc.content.write`, `lcdrmp.doc.versions.restore`, `lcdrmp.doc.content.delete`, `lcdrmp.meta.tags.write`, `lcdrmp.wf.submissions.create` |
| Admin | Editor bundle + `lcdrmp.iam.users.read`, `lcdrmp.iam.users.write`, `lcdrmp.iam.roles.read`, `lcdrmp.iam.roles.write`, `lcdrmp.lib.libraries.write`, `lcdrmp.lib.acl.write`, `lcdrmp.doc.content.purge`, `lcdrmp.meta.taxonomy.write`, `lcdrmp.wf.reviews.decide`, `lcdrmp.wf.publish.execute`, `lcdrmp.ntf.admin.write`, `lcdrmp.aud.logs.read`, `lcdrmp.aud.reports.read`, `lcdrmp.aud.reports.export`, `lcdrmp.sys.config.read`, `lcdrmp.sys.config.write`, `lcdrmp.sys.integrations.write` |
| Service (default) | `lcdrmp.iam.permissions.check`, `lcdrmp.iam.tokens.introspect` |

Authorization server MUST intersect requested scopes with the subject’s role/principal allow-list.

---

## 5. Implementation rules

1. Evaluate **scopes first**, then **object ACL**, then **lifecycle/publish** rules.
2. Never encode Admin as `*` wildcard in production policy stores.
3. Role changes and privileged writes emit audit events before acknowledging success to the client when feasible; otherwise emit synchronously in the same transaction boundary.
4. Permission strings and scope strings in this file are the source of truth for code generation and policy fixtures.

---

## 6. Approval signature

| Item | Value |
| --- | --- |
| Version | `1.0.0` |
| Version tag | `security-model-v1.0.0` |
| Review comments incorporated | SL-01 through SL-09 |
| Approval signature | `LCDRMP-SEC-MODEL-v1.0.0` — matrix finalized for downstream RBAC implementation on 2026-07-20 |
| Production go-live | Requires named human Security Lead countersignature |
