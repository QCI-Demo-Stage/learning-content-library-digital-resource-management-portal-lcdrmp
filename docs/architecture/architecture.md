# LCDRMP Microservices Architecture & Technology Stack

| Field | Value |
| --- | --- |
| Document | Platform Architecture Specification |
| Project | Learning Content Library & Digital Resource Management Portal (LCDRMP) |
| Epic | Platform Architecture & Infrastructure Blueprint |
| Story ID | `f8ba94df-d474-43ba-b45a-9c8b6851c30b` |
| Status | **DRAFT** — pending architecture review |
| Version | `0.1.0-draft` |
| Effective date | 2026-07-21 |
| Classification | Internal — Platform Architecture |
| Related | [Security Model](../security/security-model.md) (when merged) |

---

## Overview

LCDRMP is a centralized platform for enterprises to **create, organize, version, categorize, and publish** learning assets. This specification defines the high-level microservices architecture, service boundaries, communication patterns, and core cloud services that underpin all downstream workstreams (auth, library, upload, search, workflows, and reporting).

### Goals

- Decompose the platform into independently deployable services aligned to functional domains.
- Provide clear API contracts and interaction patterns (REST, gRPC, event bus).
- Select a production-ready cloud stack with documented rationale, cost estimates, and fault-tolerance posture.
- Align architecture controls with corporate security standards (least privilege, defense in depth, auditability, encryption in transit/at rest).

### High-level topology

```text
                    ┌─────────────────────────────────────┐
                    │     Corporate IdP (OIDC / Keycloak) │
                    └──────────────────┬──────────────────┘
                                       │ OIDC / JWKS
┌──────────────┐   TLS    ┌────────────▼────────────┐
│  Web SPA /   │─────────▶│  API Gateway (ALB +     │
│  BFF         │          │  Ingress / Kong or AWS  │
└──────────────┘          │  API Gateway HTTP API)  │
                          └────────────┬────────────┘
                                       │ REST /jwt
          ┌────────────────────────────┼────────────────────────────┐
          ▼              ▼             ▼             ▼              ▼
   ┌────────────┐ ┌────────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐
   │ IAM / RBAC │ │  Library   │ │ Document │ │ Metadata │ │   Search   │
   └─────┬──────┘ └─────┬──────┘ └────┬─────┘ └────┬─────┘ └─────┬──────┘
         │              │             │            │             │
   ┌─────▼──────┐ ┌─────▼──────┐ ┌────▼─────┐ ┌────▼─────┐ ┌─────▼──────┐
   │ Workflow   │ │ Favorites  │ │ Notify   │ │  Audit   │ │ OpenSearch │
   └────────────┘ └────────────┘ └──────────┘ └──────────┘ └────────────┘
         │              │             │            │
         └──────────────┴──────┬──────┴────────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Event Bus           │
                    │ (EventBridge + SQS) │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
        Aurora PG          S3 Objects      CloudWatch /
        (per-service       (documents &    X-Ray / logs
         schemas)           versions)
```

### Design principles

1. **Domain-aligned boundaries** — One bounded context per service, mapped to security domains (`IAM`, `LIB`, `DOC`, `META`, `SRCH`, `WF`, `FAV`, `NTF`, `AUD`).
2. **API-first** — Public contracts are versioned REST; internal sync paths may use gRPC where latency or typing matters.
3. **Async by default for side effects** — Notifications, search indexing, and audit fan-out use the event bus.
4. **Database per service** — Logical isolation (schemas or clusters) on Aurora PostgreSQL; no cross-service joins.
5. **Security by construction** — Gateway authn, service authz, object ACLs, and immutable audit trails (see Security Overview).

---

## Service Catalog

### Catalog summary

| Service ID | Service | Domain | Primary protocol | Owns data | Portability |
| --- | --- | --- | --- | --- | --- |
| `svc-iam` | IAM / RBAC Service | `IAM` | REST + gRPC (introspect/check) | Roles, grants, service principals | Stateless + Aurora |
| `svc-library` | Library Service | `LIB` | REST | Libraries, folders, ACL trees | Aurora |
| `svc-document` | Document Service | `DOC` | REST | Document metadata, versions | Aurora + S3 |
| `svc-metadata` | Metadata Service | `META` | REST | Tags, taxonomies, attributes | Aurora |
| `svc-search` | Search Service | `SRCH` | REST | Search index projections | OpenSearch |
| `svc-workflow` | Workflow Service | `WF` | REST + events | Review states, decisions | Aurora |
| `svc-favorites` | Favorites Service | `FAV` | REST | Favorites / bookmarks | Aurora |
| `svc-notify` | Notification Service | `NTF` | REST + events | Inbox, preferences | Aurora |
| `svc-audit` | Audit & Reporting | `AUD` | REST + events | Immutable audit events | Aurora (+ optional S3 export) |
| `gw-api` | API Gateway | — | REST edge | Routing, TLS, rate limits | EKS Ingress / ALB |

### Communication patterns

| Pattern | When used | Technology |
| --- | --- | --- |
| **REST over HTTPS** | External and north–south APIs; most CRUD | OpenAPI 3.1, JSON |
| **gRPC** | Hot-path internal authz checks (`CheckPermission`, `Introspect`) | Protobuf, mTLS in-cluster |
| **Event bus** | Domain events (document uploaded, published, ACL changed, review decided) | Amazon EventBridge + SQS |
| **Presigned URL** | Large binary upload/download | S3 presigned PUT/GET via Document Service |

### API versioning strategy

| Rule | Detail |
| --- | --- |
| URI versioning | Public REST APIs use `/api/v{major}/...` (e.g. `/api/v1/libraries`). |
| SemVer for contracts | OpenAPI / Protobuf packages follow `MAJOR.MINOR.PATCH`. |
| Breaking changes | Require `MAJOR` bump; dual-run previous major for ≥ 90 days. |
| Additive changes | New optional fields / endpoints = `MINOR`; docs + changelog required. |
| Deprecation | `Deprecation` + `Sunset` response headers; gateway metrics on deprecated routes. |
| Event schemas | CloudEvents 1.0 envelope; payload schema id `lcdrmp.{domain}.{event}.v{n}`. |
| Compatibility | Consumer-driven contract tests in CI for REST and events. |

---

### Service: IAM / RBAC (`svc-iam`)

**Responsibilities:** Role and permission catalog, authorization decisions, token introspection helpers for service principals, mapping IdP groups → LCDRMP roles (per security model).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/roles` | List roles |
| `PUT` | `/api/v1/users/{userId}/roles` | Assign roles (Admin + step-up) |
| `POST` | `/api/v1/permissions/check` | Batch permission check |
| `POST` | `/api/v1/tokens/introspect` | Service-principal introspection |
| gRPC | `PermissionService.Check` | Low-latency in-cluster check |
| gRPC | `TokenService.Introspect` | In-cluster introspection |

**Input / output schemas (illustrative)**

```json
// POST /api/v1/permissions/check — request
{
  "subject": { "sub": "user-uuid", "tenantId": "tenant-uuid" },
  "checks": [
    { "permission": "doc:content:write", "resourceId": "doc-uuid" }
  ]
}

// response
{
  "results": [
    { "permission": "doc:content:write", "resourceId": "doc-uuid", "allowed": true }
  ]
}
```

**Dependencies:** Corporate IdP (JWKS); publishes `iam.role.changed.v1` events. Consumed by all services for authz (sync) and Audit (events).

---

### Service: Library (`svc-library`)

**Responsibilities:** Hierarchical libraries and folders; ACL inheritance; library root administration.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/libraries` | Create library root (Admin) |
| `GET` | `/api/v1/libraries/{id}` | Get library |
| `POST` | `/api/v1/libraries/{id}/folders` | Create folder |
| `GET` | `/api/v1/libraries/{id}/tree` | Folder tree |
| `PUT` | `/api/v1/folders/{id}/acl` | Update folder ACL |
| `GET` | `/api/v1/folders/{id}/acl` | Resolve effective ACL |

**Input / output schemas (illustrative)**

```json
// POST /api/v1/libraries/{id}/folders — request
{
  "name": "Onboarding",
  "parentFolderId": "folder-uuid-or-null",
  "inheritAcl": true
}

// response
{
  "id": "folder-uuid",
  "libraryId": "lib-uuid",
  "path": "/Onboarding",
  "inheritAcl": true,
  "createdAt": "2026-07-21T12:00:00Z"
}
```

**Dependencies:** `svc-iam` (authz); emits `lib.acl.changed.v1`, `lib.folder.created.v1`. Document and Search depend on ACL resolution.

---

### Service: Document (`svc-document`)

**Responsibilities:** Document records, version lineage, soft-delete / purge, S3 object orchestration via presigned URLs.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/documents` | Create document shell + upload intent |
| `POST` | `/api/v1/documents/{id}/versions` | New version (presign upload) |
| `GET` | `/api/v1/documents/{id}` | Metadata + current version |
| `GET` | `/api/v1/documents/{id}/versions` | Version history (visibility filtered) |
| `GET` | `/api/v1/documents/{id}/download` | Presigned download URL |
| `DELETE` | `/api/v1/documents/{id}` | Soft-delete |
| `POST` | `/api/v1/documents/{id}/purge` | Hard delete (Admin) |

**Input / output schemas (illustrative)**

```json
// POST /api/v1/documents/{id}/versions — request
{
  "fileName": "safety-module-v3.pdf",
  "contentType": "application/pdf",
  "byteSize": 2048000,
  "checksumSha256": "…"
}

// response
{
  "versionId": "ver-uuid",
  "versionNumber": 3,
  "upload": {
    "method": "PUT",
    "url": "https://s3.amazonaws.com/…",
    "headers": { "Content-Type": "application/pdf" },
    "expiresAt": "2026-07-21T12:15:00Z"
  }
}
```

**Dependencies:** `svc-library` (folder + ACL), `svc-iam`, S3; emits `doc.version.uploaded.v1`, `doc.deleted.v1`, `doc.purged.v1`.

---

### Service: Metadata (`svc-metadata`)

**Responsibilities:** Controlled vocabularies, tags, custom attributes, binding tags to documents.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/taxonomies` | Create taxonomy |
| `POST` | `/api/v1/tags` | Create tag |
| `PUT` | `/api/v1/documents/{id}/tags` | Replace document tags |
| `GET` | `/api/v1/documents/{id}/tags` | List tags |
| `GET` | `/api/v1/tags/search` | Tag autocomplete |

**Input / output schemas (illustrative)**

```json
// PUT /api/v1/documents/{id}/tags — request
{ "tagIds": ["tag-uuid-1", "tag-uuid-2"] }

// response
{ "documentId": "doc-uuid", "tagIds": ["tag-uuid-1", "tag-uuid-2"] }
```

**Dependencies:** `svc-document` (existence), `svc-iam`; emits `meta.tags.updated.v1` for Search reindex.

---

### Service: Search (`svc-search`)

**Responsibilities:** Authorized full-text and faceted search over published (and ACL-visible) content projections.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/search` | Full-text + filters |
| `GET` | `/api/v1/search/suggest` | Typeahead |
| `POST` | `/api/v1/search/reindex` | Admin reindex trigger |

**Input / output schemas (illustrative)**

```json
// POST /api/v1/search — request
{
  "q": "harassment policy",
  "filters": {
    "libraryIds": ["lib-uuid"],
    "tagIds": ["tag-uuid"],
    "publishedOnly": true
  },
  "page": { "from": 0, "size": 20 }
}

// response
{
  "total": 42,
  "hits": [
    {
      "documentId": "doc-uuid",
      "title": "Workplace Policy",
      "snippet": "…harassment…",
      "score": 12.4
    }
  ]
}
```

**Dependencies:** OpenSearch; consumes `doc.*`, `meta.*`, `lib.acl.*`, `wf.published.*` events; calls `svc-iam` / ACL projection for query-time filtering.

---

### Service: Workflow (`svc-workflow`)

**Responsibilities:** Submit → review → approve/reject → publish lifecycle. Admin-only decide/publish in v1 (per security model SL-01).

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/workflows/submissions` | Editor submits for review |
| `GET` | `/api/v1/workflows/queue` | Review queue (Admin) |
| `POST` | `/api/v1/workflows/{id}/decide` | Approve / reject |
| `POST` | `/api/v1/workflows/{id}/publish` | Publish approved content |

**Input / output schemas (illustrative)**

```json
// POST /api/v1/workflows/{id}/decide — request
{
  "decision": "approve",
  "comment": "Meets compliance checklist"
}

// response
{
  "workflowId": "wf-uuid",
  "status": "approved",
  "decidedBy": "user-uuid",
  "decidedAt": "2026-07-21T13:00:00Z"
}
```

**Dependencies:** `svc-document`, `svc-iam`; emits `wf.submitted.v1`, `wf.decided.v1`, `wf.published.v1` (Notify + Search + Audit).

---

### Service: Favorites (`svc-favorites`)

**Responsibilities:** Per-user favorites and bookmarks.

| Method | Endpoint | Description |
| --- | --- | --- |
| `PUT` | `/api/v1/favorites/{documentId}` | Add favorite |
| `DELETE` | `/api/v1/favorites/{documentId}` | Remove favorite |
| `GET` | `/api/v1/favorites` | List favorites |

**Schemas:** Path param `documentId`; list response `{ "items": [{ "documentId", "createdAt" }] }`.

**Dependencies:** `svc-document` (existence + visibility), `svc-iam`.

---

### Service: Notification (`svc-notify`)

**Responsibilities:** In-app inbox and preference management; fan-in from domain events.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/notifications` | Inbox list |
| `POST` | `/api/v1/notifications/{id}/read` | Mark read |
| `GET` | `/api/v1/notification-preferences` | Get prefs |
| `PUT` | `/api/v1/notification-preferences` | Update prefs |

**Dependencies:** Event bus consumers for `wf.*`, `doc.*`; `svc-iam` for subject identity.

---

### Service: Audit & Reporting (`svc-audit`)

**Responsibilities:** Immutable audit ingestion, query APIs, export for compliance dashboards.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/audit/events` | Query with filters |
| `POST` | `/api/v1/audit/exports` | Start export job |
| `GET` | `/api/v1/audit/exports/{id}` | Export status / download |

**Dependencies:** Consumes all security-relevant domain events; optional S3 for export artifacts; Admin-scoped access only.

---

### Dependency matrix

| Consumer → Provider | IAM | Library | Document | Metadata | Search | Workflow | Favorites | Notify | Audit | S3 | OpenSearch | Event Bus | IdP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **API Gateway** | authn | route | route | route | route | route | route | route | route | — | — | — | JWKS |
| **IAM** | — | — | — | — | — | — | — | — | E | — | — | P | R |
| **Library** | S | — | — | — | — | — | — | — | E | — | — | P | — |
| **Document** | S | S | — | — | — | — | — | — | E | R/W | — | P | — |
| **Metadata** | S | — | S | — | — | — | — | — | E | — | — | P | — |
| **Search** | S | S* | — | — | — | — | — | — | E | — | R/W | C | — |
| **Workflow** | S | — | S | — | — | — | — | — | E | — | — | P | — |
| **Favorites** | S | — | S | — | — | — | — | — | E | — | — | — | — |
| **Notify** | S | — | — | — | — | — | — | — | E | — | — | C | — |
| **Audit** | S | — | — | — | — | — | — | — | — | W | — | C | — |

Legend: **S** = sync API call · **S\*** = ACL projection / cached · **R/W** = data store · **P** = publish · **C** = consume · **E** = audit events · **—** = none

---

## Cloud Provider

### Decision

**Selected provider: Amazon Web Services (AWS).**

| Capability | AWS service (selected) | Azure analogue (evaluated) |
| --- | --- | --- |
| Managed Kubernetes | **Amazon EKS** | Azure Kubernetes Service (AKS) |
| Relational database | **Amazon Aurora PostgreSQL** | Azure Database for PostgreSQL Flexible Server |
| Object storage | **Amazon S3** | Azure Blob Storage |
| Search / analytics | **Amazon OpenSearch Service** | Azure AI Search (or Elastic Cloud on Azure) |
| Events / queues | **EventBridge + SQS** | Event Grid + Service Bus |
| Secrets | **AWS Secrets Manager** | Azure Key Vault |
| Observability | **CloudWatch + X-Ray** | Azure Monitor + App Insights |

### AWS vs Azure comparison

| Criterion | AWS | Azure | Weight | Winner |
| --- | --- | --- | --- | --- |
| Managed K8s maturity (EKS vs AKS) | Broad CNCF ecosystem, IRSA, mature add-ons | Strong AKS + Azure AD integration | High | AWS (slight) |
| Managed Postgres HA | Aurora PostgreSQL: storage auto-scale, fast failover replicas | Flexible Server HA zones solid; less Aurora-like storage layer | High | **AWS Aurora** |
| Object storage | S3 de-facto standard; presigned URLs ubiquitous | Blob + SAS comparable | High | Tie → AWS familiarity |
| Search | OpenSearch Service first-party, Lucene-compatible | AI Search strong for vector/semantic; less drop-in ES ops parity | High | **AWS OpenSearch** (ES familiarity) |
| Event-driven glue | EventBridge schema registry + SQS | Event Grid + Service Bus | Medium | AWS |
| Corporate IdP / IAM | IAM + OIDC federation well documented | Native Entra ID advantage if org is Microsoft-centric | Medium | Context-dependent → AWS chosen for stack coherence |
| Cost transparency | Mature Pricing Calculator; Reserved/Savings Plans | Similar calculators | Medium | Tie |
| Team skills / existing patterns | Story mandate + prior LCDRMP AWS-oriented infra stories | Would require dual-cloud operational playbooks | High | **AWS** |

**Rationale summary:** AWS wins on Aurora HA characteristics, first-party OpenSearch alignment with Elasticsearch operational knowledge, cohesive eventing (EventBridge/SQS), and consistency with the epic’s stated target stack (EKS, RDS/Aurora, S3, Elasticsearch/OpenSearch). Azure remains a viable alternate if corporate standards mandate Entra-centric hosting; migration would map services 1:1 as shown above.

### Selected core services (normative)

| Layer | Service name | Role in LCDRMP |
| --- | --- | --- |
| Compute | **Amazon EKS** | Run all microservices, gateway ingress, workers |
| Database | **Amazon Aurora PostgreSQL** | System of record per service schema |
| Object store | **Amazon S3** | Document binaries and version objects |
| Search | **Amazon OpenSearch Service** | Full-text / facet index for `svc-search` |
| Messaging | **Amazon EventBridge** + **Amazon SQS** | Domain events and durable consumers |
| Edge TLS | **Application Load Balancer** + ACM | HTTPS termination |
| Secrets | **AWS Secrets Manager** | DB creds, client secrets (no plaintext) |
| Identity edge | Corporate IdP / Keycloak | OIDC issuer; not replaced by Cognito in v1 |

### Cost estimate section (AWS Pricing Calculator)

Estimates below model a **non-production + initial production** footprint for architecture planning. Figures are **indicative USD/month** derived from public AWS Pricing Calculator patterns (us-east-1, on-demand, July 2026 planning assumptions). Finance must re-run the official [AWS Pricing Calculator](https://calculator.aws/) before budget lock; do not treat these as quotes.

#### Assumed sizing (v1)

| Resource | Assumption |
| --- | --- |
| EKS control plane | 1 cluster |
| Worker nodes | 3 × `m6i.large` (on-demand) ≈ 6 vCPU / 24 GiB total |
| Aurora PostgreSQL | `db.r6g.large` Aurora, Multi-AZ, 100 GB storage |
| S3 | 500 GB Standard + 2 M PUT / 10 M GET |
| OpenSearch | 3 × `m6g.large.search` (Multi-AZ), 100 GB gp3 |
| ALB | 1 ALB, ~25 LCU average |
| EventBridge / SQS | 20 M events/month, 3 queues |
| Secrets Manager | 20 secrets |
| Data transfer | 500 GB out / month (conservative) |
| CloudWatch | 50 GB logs ingested |

#### Indicative monthly cost

| Service | Est. USD / month | Notes |
| --- | --- | --- |
| EKS control plane | ~$73 | Flat per cluster |
| EC2 worker nodes (3× m6i.large) | ~$225 | Before Savings Plans (~30–40% reduction possible) |
| Aurora PostgreSQL Multi-AZ | ~$290 | Instance + storage + I/O ballpark |
| S3 Standard + requests | ~$15 | Grows with content library |
| OpenSearch (3× m6g.large) | ~$380 | Dominant search cost; right-size after load tests |
| ALB + ACM | ~$25 | Plus LCU variability |
| EventBridge + SQS | ~$10 | Low at v1 volume |
| Secrets Manager | ~$8 | |
| CloudWatch Logs / X-Ray | ~$40 | Tune retention |
| Data transfer | ~$45 | CDN (CloudFront) may reduce later |
| **Total (on-demand ballpark)** | **~$1,100 – $1,300** | ±25% uncertainty |

#### Cost controls

1. Use **Savings Plans / Reserved Instances** after steady-state (~30%+ compute savings).
2. Separate **dev/stage** cluster with smaller node groups and single-AZ Aurora where policy allows.
3. OpenSearch: start smaller in non-prod; enable index lifecycle management.
4. S3 Intelligent-Tiering for cold versions after retention policy is defined.
5. Re-validate quarterly via AWS Pricing Calculator export attached to FinOps reviews.

---

## Scalability

| Concern | Approach |
| --- | --- |
| Stateless services | Horizontal Pod Autoscaler (HPA) on CPU/RPS; Pod Disruption Budgets for safe rollouts |
| Document uploads | Client → S3 presigned PUT; Document Service never proxies bulk bytes |
| Search scale | OpenSearch data nodes scale independently; async index updates absorb write spikes |
| Database | Aurora reader endpoints for read-heavy paths (library tree, favorites); connection pooling (PgBouncer or RDS Proxy) |
| Events | SQS buffers consumers; per-service concurrency limits prevent thundering herds |
| Multi-tenant growth | `tenantId` on all rows and index documents; partition hot tenants by schema or index prefix if needed |
| Gateway | ALB + ingress autoscaling; rate limits per client and tenant |
| Caching | Redis (ElastiCache) optional for ACL resolution and permission check memoization (TTL-bound, invalidate on `iam`/`lib` events) |

**Capacity targets (initial):** design for 10k concurrent authenticated users, 5M documents, p95 search under 300 ms for typical queries — validated under load testing before GA.

---

## Fault Tolerance

| Layer | Controls |
| --- | --- |
| Compute | Multi-AZ EKS node groups; readiness/liveness probes; maxUnavailable rolling updates |
| Data plane | Aurora Multi-AZ with automated failover; continuous backup + PITR |
| Objects | S3 11 9s durability; versioning enabled on content buckets; MFA-delete optional for prod |
| Search | Multi-AZ OpenSearch; replica shards; rebuild-from-events runbook if index corruption |
| Messaging | SQS at-least-once delivery; idempotent consumers; DLQs with alarm → on-call |
| Dependency isolation | Circuit breakers / timeouts on sync calls (IAM, Library ACL); degrade search filters rather than fail open on authz |
| Disaster recovery | RPO ≤ 5 min (Aurora + S3); RTO ≤ 1 h for regional recovery playbook (pilot light secondary region deferred to later epic phase) |
| Chaos / verification | Periodic failover drills for Aurora and pod eviction tests in stage |

---

## Security Overview

Architecture controls align with the LCDRMP Security Model and corporate security standards:

| Control | Implementation |
| --- | --- |
| Authentication | Corporate IdP via OAuth2 Authorization Code + PKCE; BFF holds refresh tokens; no human password DB in LCDRMP |
| Authorization | Gateway JWT validation + per-service RBAC + object ACL + publish-state gates (deny by default) |
| Service identity | IRSA (IAM Roles for Service Accounts); gRPC mTLS in-cluster for IAM hot path |
| Least privilege | Fine-grained scopes (`{domain}:{resource}:{action}`); service principals only for introspection |
| Encryption in transit | TLS 1.2+ at edge; in-cluster mTLS for sensitive sync paths |
| Encryption at rest | Aurora, S3, OpenSearch encryption enabled (KMS CMKs preferred for prod) |
| Secrets | AWS Secrets Manager / sealed for K8s; never store credentials in plaintext or images |
| Separation of duties | Editor cannot approve/publish in v1; Admin + step-up MFA for privileged IAM/system writes |
| Auditability | All authz denials and privileged mutations → `svc-audit`; immutable retention per policy |
| Network | Private subnets for data stores; security groups least privilege; no public RDS/OpenSearch |
| Supply chain | Image signing / scanning in CI; dependency scanning; no unverified base images |
| OWASP | Mitigations mapped in Security Model (A01–A10); BOLA prevented via object ACL after scope check |
| Data handling | Tenant isolation on every query; PII minimized in logs; retention and purge APIs for erasure |

### Non-negotiable security constraints for implementers

1. Do not bypass gateway or service authz checks for “internal” convenience APIs without mTLS + service scope.
2. Do not embed long-lived credentials in code or ConfigMaps.
3. Do not allow search or version APIs to leak unpublished content to Viewer roles.
4. Encrypt all S3 buckets and block public ACLs (`BlockPublicAccess`).

---

## Document control

| Version | Date | Change |
| --- | --- | --- |
| `0.1.0-draft` | 2026-07-21 | Initial architecture specification for story `f8ba94df-d474-43ba-b45a-9c8b6851c30b` |

## Review requests

| Reviewer | Focus | Channel |
| --- | --- | --- |
| Elena | Service boundaries, API contracts, dependency matrix, versioning | PR comments |
| Ines | Cloud selection, cost model, scalability & fault tolerance | PR comments |

See also: [architecture review thread](./reviews/architecture-review-thread.md)

---

*End of architecture specification `0.1.0-draft`*
