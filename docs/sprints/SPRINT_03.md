# Sprint 03: Authentication and Authorization

**Status: Planned. Discovery only; no implementation decisions are approved yet.**

## Objective
Define a secure identity and authorization model that can coexist with current guest-chat bearer sessions, then approve an implementation plan before changing schema or API behaviour.

## Discovery questions
1. **Identity methods:** email, phone number, username, social sign-in, or a staged combination? What is the primary unique identifier?
2. **Verification:** allowed channels, expiry/retry limits, and treatment of unverified accounts?
3. **Credentials:** password-based, passwordless, passkeys, or external identity provider? Define hashing, recovery, rotation, and compromise response.
4. **Roles and permissions:** which roles exist, what can each do, and which actions require elevated verification?
5. **Guest-session linking:** can a guest attach existing chat history to an authenticated account? Define consent, conflict, ownership, and token invalidation.
6. **Session lifecycle:** login/logout, refresh, concurrent devices, revocation, expiry, CSRF protections, and account deletion.
7. **Abuse controls:** login/verification rate limits, lockout or throttling, enumeration resistance, audit events, and security monitoring.
8. **Privacy and retention:** account data retention, export/deletion requirements, and interaction with chat retention.

## Required discovery deliverables
- Approved identity and verification requirements.
- Role/permission matrix and authorization boundaries.
- Threat model covering credential theft, session fixation, token replay, account enumeration, CSRF, XSS, and privilege escalation.
- Guest-session linking and migration decision.
- Proposed users/credentials/sessions schema and reversible migration plan.
- API contract for registration, verification, login, refresh, logout, recovery, and account deletion.
- Integration/security test plan and decision record with options, trade-offs, and explicit approvals.

## Constraints
- Do not expose internal database UUIDs as credentials.
- Preserve guest-chat token security until an approved migration path exists.
- Do not silently link guest sessions to accounts.
- Do not introduce inventory, carts, checkout, orders, payments, or stock reservation in this sprint.
- Keep production PostgreSQL provider and region undecided unless operational requirements force a separate decision.
- Do not implement authentication before discovery deliverables and business rules are approved.

## Exit criteria
Identity, verification, roles/permissions, guest-session linking, recovery/deletion, and abuse-control requirements are approved; threat model and API contract are reviewed; schema/migration plan is approved; implementation can be split into small, independently testable PRs.
