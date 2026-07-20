# Asynchronous Security Review Thread

| Field | Value |
| --- | --- |
| Document under review | `docs/security/security-model-draft.md` (`0.1.0-draft`) |
| Story ID | `c7f22cad-6c29-4c79-8485-ee06aed4b181` |
| Task ID | `9c404252-6b90-4555-9a31-885e672aac04` |
| Review mode | Asynchronous comment thread (documentation review) |
| Scheduled | 2026-07-20 |
| Reviewer role | Security Lead (review checklist executed against draft) |
| Facilitator | LCDRMP Security Model Story Execution |

## Review objective

Validate that the draft security model is suitable for downstream RBAC/OIDC implementation: least privilege, OWASP Top 10 coverage, corporate IAM alignment, and a complete permission ↔ scope matrix.

---

## Comment thread

### SL-01 — Workflow approval should remain Admin-only in v1

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** §6 matrix / open question 1  

Editors must not receive `wf:reviews:decide` or `wf:publish:execute` in v1. Peer-review pools and a dedicated Approver role are deferred to a later story to avoid weakening separation of duties.

**Resolution (required):** Keep both permissions Admin-only. Add an explicit “Deferred roles” note stating Approver is out of scope for v1.0.0.

**Status:** Accepted — will incorporate in final.

---

### SL-02 — Viewer version history must be published-only

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** §6 note 2 / open question 2  

`doc:versions:read` for Viewer must be limited to versions visible in the published lifecycle. Draft/unpublished version payloads must not leak via search or version APIs.

**Resolution (required):** Make published-only Viewer history normative in the permission descriptions and implementation notes.

**Status:** Accepted — will incorporate in final.

---

### SL-03 — Prefer IdP `groups` with configurable map

**Reviewer:** Security Lead checklist  
**Severity:** Minor  
**On:** §8.4 / open question 3  

Canonical mapping source is IdP `groups` (or enterprise app roles) via a tenant-configurable map. Optional `lcdrmp_roles` claim may override when present and signed by the IdP.

**Resolution (required):** Document mapping precedence: `lcdrmp_roles` (if present) → `groups` map → default deny elevated (no silent Admin).

**Status:** Accepted — will incorporate in final.

---

### SL-04 — Disallow `offline_access` for browser SPA

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** §7.1 / open question 4  

`offline_access` is prohibited for public SPA clients. Refresh tokens are allowed only for confidential BFF clients with rotation and server-side storage.

**Resolution (required):** State this explicitly in OIDC requirements and client table.

**Status:** Accepted — will incorporate in final.

---

### SL-05 — Step-up MFA for privileged IAM/system writes

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** open question 5  

Full dual-control (two-person rule) is deferred. For v1.0.0, `iam:roles:write` and `sys:integrations:write` require:

1. Admin role + corresponding scope  
2. MFA step-up (or re-auth) within a short ACR window  
3. Mandatory audit event with reason code  

**Resolution (required):** Add privileged-operation controls section; mark dual-control as future enhancement.

**Status:** Accepted — will incorporate in final.

---

### SL-06 — Split token introspection from human Admin

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** §5.1 / §6 note 1  

Interactive Admin users must not receive `lcdrmp.iam.tokens.introspect` by default. Introduce a logical **Service** principal bundle for microservices (client-credentials only).

**Resolution (required):** Remove introspect from Admin human bundle; document Service principal scopes separately.

**Status:** Accepted — will incorporate in final.

---

### SL-07 — Hard-delete / purge is Admin-only

**Reviewer:** Security Lead checklist  
**Severity:** Minor  
**On:** §5.3  

Clarify that `doc:content:delete` is soft-delete. Add `doc:content:purge` (hard delete / GDPR erasure) as Admin-only with audit.

**Resolution (required):** Add permission + scope + matrix column updates.

**Status:** Accepted — will incorporate in final.

---

### SL-08 — Enforce resource audience (`aud`) and BOLA notes

**Reviewer:** Security Lead checklist  
**Severity:** Major  
**On:** §8 / §9 A01  

Access tokens must include an LCDRMP API audience. Document object-level authorization: scope grant is necessary but not sufficient; library/document ACL and publish state still apply.

**Resolution (required):** Add audience requirement and BOLA/object-ACL enforcement note to finalized model.

**Status:** Accepted — will incorporate in final.

---

### SL-09 — Editorial: publish standalone normative matrix

**Reviewer:** Security Lead checklist  
**Severity:** Minor  

Split the normative RBAC matrix and OIDC requirements into dedicated docs for implementers, and keep a single finalized security model as the umbrella.

**Resolution (required):** Produce `security-model.md`, `matrix/permission-matrix.md`, and `oidc-integration-requirements.md`.

**Status:** Accepted — will incorporate in final.

---

## Review outcome

| Metric | Value |
| --- | --- |
| Comments raised | 9 |
| Accepted | 9 |
| Deferred (with tracking) | Dual-control two-person rule; Approver role |
| Blocking issues remaining | None for documentation finalization |

**Documentation review conclusion:** Draft is approved to proceed to **v1.0.0** after incorporating SL-01 through SL-09.

> Transparency note: This thread records an asynchronous documentation security review executed as part of story task `9c404252-6b90-4555-9a31-885e672aac04`. It does **not** replace organizational production change-approval or a named human Security Lead countersignature for production IAM go-live. See approval block in the finalized documents.
