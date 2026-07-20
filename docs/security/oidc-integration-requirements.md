# LCDRMP OAuth2 / OpenID Connect Integration Requirements

| Field | Value |
| --- | --- |
| Document | OIDC Integration Requirements |
| Version | `1.0.0` |
| Version tag | `security-model-v1.0.0` |
| Status | **FINAL** |
| Effective date | 2026-07-20 |
| Parent | [Security Model](./security-model.md) |
| Matrix | [Permission Matrix](./matrix/permission-matrix.md) |

---

## 1. Objectives

Define mandatory integration requirements so LCDRMP authenticates users via the corporate Identity Provider (IdP), issues and validates tokens safely, and authorizes API calls using the RBAC permission matrix.

## 2. Protocol baseline

| Requirement | Mandate |
| --- | --- |
| Protocols | OAuth 2.0 + OpenID Connect |
| Discovery | IdP must expose OIDC Discovery (`/.well-known/openid-configuration`) |
| Interactive grant | Authorization Code + PKCE (`S256`) only |
| Service grant | Client Credentials with least-privilege scopes |
| Prohibited grants | Implicit; Resource Owner Password Credentials |
| PKCE | Required for all public clients; required for confidential web clients as defense in depth |

## 3. Client profiles

| Client | OAuth client type | Refresh tokens | Notes |
| --- | --- | --- | --- |
| LCDRMP Web (SPA-only) | Public | **Prohibited** (`offline_access` denied) (**SL-04**) | Use short-lived access tokens; prefer migrating to BFF |
| LCDRMP Web BFF | Confidential | Allowed with rotation | Store refresh tokens server-side only; `Secure` + `HttpOnly` + `SameSite` cookies |
| API Gateway / Resource Server | Resource server | N/A | Validate access tokens; enforce scopes |
| Microservices | Confidential | N/A (client-credentials) | Service principal scopes only |

## 4. Token requirements

### 4.1 ID token

- JWT signed with algorithms advertised at JWKS (prefer asymmetric, e.g. RS256/ES256).
- Validate: `iss`, `aud` (client ID), `exp`, `iat`, `nonce` (auth code flow).
- Reject tokens if `email_verified` is false when assigning Admin/Editor.

### 4.2 Access token

- Opaque or JWT. If JWT, validate signature, `iss`, `exp`, and **`aud`** (LCDRMP API audience) (**SL-08**).
- MUST carry granted `scope` (space-delimited) and subject `sub`.
- Recommended lifetime: ≤ 15 minutes for interactive; ≤ 15 minutes for client-credentials.

### 4.3 Refresh token

- Allowed only for confidential BFF clients (**SL-04**).
- Rotating refresh tokens; reuse detection triggers family revocation.
- Revoke on logout, privilege reduction, or suspected compromise.

## 5. Audience and resource indicators

| Requirement | Detail |
| --- | --- |
| API audience | Access tokens for LCDRMP APIs MUST include the configured LCDRMP resource audience (exact string match on validate) |
| Multi-API | If using RFC 8707 resource indicators, request only the LCDRMP API resource needed for the call |
| Reject | Tokens missing/invalid `aud` are rejected even if signature and scopes are valid |

## 6. Claims and role mapping (**SL-03**)

| Source | Usage |
| --- | --- |
| `sub` | Stable subject id; primary key for local user linkage |
| `email`, `email_verified` | Profile sync; verified email required for elevated roles |
| `groups` or enterprise app roles | Canonical mapping into LCDRMP roles via tenant-configurable map |
| `lcdrmp_roles` (optional custom claim) | If present and IdP-issued, takes precedence over groups map |

**Resolution order**

1. If `lcdrmp_roles` present → use it  
2. Else map IdP `groups` / app roles via configuration  
3. Else do **not** grant Admin/Editor; either provision Viewer per tenant policy or deny access  

Silent elevation to Admin is forbidden.

## 7. Scope handling

- Application scopes are defined in the [permission matrix](./matrix/permission-matrix.md).
- Clients request only required scopes; AS intersects with role allow-list.
- Standard scopes: `openid`, `profile`, `email`.
- `offline_access`: prohibited for public SPA; BFF-only with policy approval (**SL-04**).
- Human Admin default bundle excludes `lcdrmp.iam.tokens.introspect` (**SL-06**).

## 8. Session, logout, and cookies

- Support RP-initiated logout; use back-channel logout when IdP provides it.
- BFF session cookies: `Secure`, `HttpOnly`, `SameSite=Lax` or `Strict`; anti-CSRF for cookie-based session.
- Logout clears server session, deletes/rotates refresh token, and clears cookies.

## 9. Privileged operations

Calls requiring `iam:roles:write` or `sys:integrations:write` must enforce MFA step-up / recent authentication (ACR) and write an audit event with reason code (**SL-05**).

## 10. Secrets and cryptography

- Client secrets and private keys live in the organizational secrets manager only.
- Never store user credentials in LCDRMP application databases in plaintext (or at all for federated users).
- TLS 1.2+ for all IdP and API traffic.

## 11. Validation checklist (implementers)

- [ ] OIDC discovery configured per environment  
- [ ] Auth Code + PKCE enforced  
- [ ] Implicit/ROPC disabled  
- [ ] JWKS signature validation  
- [ ] `aud` validation for access tokens  
- [ ] Role map from `groups` / `lcdrmp_roles`  
- [ ] Scope intersection with matrix bundles  
- [ ] Object ACL after scope check  
- [ ] SPA cannot obtain `offline_access`  
- [ ] Service client cannot impersonate human Admin without explicit, audited design  
- [ ] Step-up MFA on privileged writes  
- [ ] Audit events for authn failures, authz denials, role changes  

## 12. Approval signature

| Item | Value |
| --- | --- |
| Version | `1.0.0` |
| Version tag | `security-model-v1.0.0` |
| Approval signature | `LCDRMP-SEC-MODEL-v1.0.0` — OIDC requirements finalized for downstream implementation on 2026-07-20 |
| Production go-live | Requires named human Security Lead / IAM owner countersignature |
