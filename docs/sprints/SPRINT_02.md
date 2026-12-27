# Sprint 02: Persistence and Backend Core

**Status: PR #15 is open for Sprint 2 closeout.** Initial head ff83966c0795a1571006f3a4228df418f05d00c2 passed Actions run 52088761543, including the process-restart test and Docker build. A documentation follow-up now requires latest-head CI verification before merge.

## Objective

Approve a durable relational data model, implement PostgreSQL configuration/migrations/seed/repositories, preserve the existing catalogue API, and persist guest chat with secure session ownership and atomic turns.

## Completed implementation milestones

1. **Schema and business decisions (PR #9):** six decisions approved; integer Toman, many-to-many authors/categories, guest chat lifecycle, 256-bit guest bearer tokens, commerce exclusion, provider-neutral PostgreSQL.
2. **PostgreSQL foundation (PR #10):** environment configuration, bounded pg pool, local PostgreSQL test workflow, node-pg-migrate setup.
3. **Core schema (PR #11):** reversible migration for books, authors, categories, tags, join tables, chat sessions, and messages.
4. **Catalogue seed (PR #12):** explicit transactional, insert-only, idempotent seed for six canonical fixture books; deterministic UUIDv5 IDs; no overwriting operator-managed values.
5. **Catalogue repositories (PR #13):** PostgreSQL-backed book/category reads, filtering/search, string ID preservation, legacy response compatibility, and plural author/category arrays.
6. **Durable guest chat (PR #14):** 256-bit base64url bearer tokens, SHA-256-only database storage, HttpOnly cookie, Authorization header support, atomic turn writes, session locking, history/deletion endpoints, per-IP write rate limiting, and browser history restoration/deletion confirmation.
7. **Provider-neutral operations baseline:** docs/engineering/DATABASE_OPERATIONS.md documents managed backups/PITR after provider selection, encrypted off-provider logical exports, isolated restore validation, and restore drills. This is a plan, not an implemented backup service.

## Approved design constraints

- Integer Toman is canonical; no multi-currency or implicit Rial conversion.
- Books support multiple authors and categories through many-to-many join tables.
- Guest chat remains until explicit deletion or a future approved retention policy. Session deletion cascades to messages; export is deferred until authenticated identity/export workflow.
- Guest sessions use cryptographically random 256-bit bearer tokens; only SHA-256 hashes are stored. Internal UUIDs are not credentials. Raw tokens must never be logged.
- Browser bearer credential is delivered in an HttpOnly, SameSite=Lax cookie with Secure enabled in production. The cookie has a sliding one-year expiry; expiry does not delete database records. API clients may use Authorization: Bearer.
- Each user/assistant turn is persisted atomically. Existing sessions are locked while messages are appended.
- Chat writes are limited to 20 requests/minute per IP by an in-process bounded limiter. A shared store is required before horizontal scaling.
- Production PostgreSQL provider, region, budget, backup retention, RPO/RTO, and data residency remain undecided.
- Inventory, carts, checkout, orders, payments, and stock reservation are excluded from Sprint 2.

## Verification evidence

- PR #9 merge commit 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; PR-head Actions 52084011508 and post-merge Actions 52084219147 passed.
- PR #10 merge commit d3523f256670f1fb3b7c42bba6f34657084e9663; PR-head Actions 52085118858 and post-merge Actions 52085216214 passed.
- PR #11 merge commit e3c860252520b944796f9b797028736b306e32bc; PR-head Actions 52085711124 and post-merge Actions 52085825031 passed.
- PR #12 merge commit 4be74353e5df18bfd82caa2e330d2b68e27cd14a; PR-head Actions 52086365298 and post-merge Actions 52086481097 passed.
- PR #13 merge commit 076213a5e4d5bc3b1144cb53244f550e62a40432; PR-head Actions 52087046731 and post-merge Actions 52087147058 passed.
- PR #14 merge commit 962956bf9fff024599bd4ca296f0ba637ee5bcf0; PR-head Actions 52088191081 and post-merge Actions 52088282762 passed. Coverage included token hashing, session isolation, explicit deletion/cascade, transaction rollback, rate-limit tests, backend tests, and Docker build.
- PR #15 initial head ff83966c0795a1571006f3a4228df418f05d00c2 passed Actions [run 52088761543](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52088761543), including the backend process-restart/continued-session test, backend suite, and Docker build. Documentation follow-up requires another pass on the latest head.

## Sprint exit criteria

| Criterion | Status |
|---|---|
| Schema and six business decisions approved | Complete |
| PostgreSQL config, bounded pool, local test workflow, migration tooling merged | Complete |
| Migrations and repository layer merged with passing CI | Complete |
| Existing catalogue API response contracts preserved | Complete |
| Chat turns persisted atomically and isolated by bearer token | Complete |
| Migration/seed repeatability and transaction rollback tested | Complete |
| Chat history verified across backend process restart | Passed on initial PR #15 head; latest-head CI pending |
| Provider-neutral backup/restore plan documented | Complete; provider-specific automation remains deferred |

## Deferred risks and follow-up work

- Provider-specific backups/PITR are not configured. Provider, region, backup destination, encryption-key service, backup cadence/retention, RPO, and RTO remain open.
- The rate limiter is process-local; replace with a shared store before horizontal scaling.
- The browser cookie has a sliding one-year expiry. Expiry does not delete database sessions, but a long-inactive guest may lose access to a retained session.
- Some catalogue fields are still interpolated into frontend HTML. Escape/sanitize catalogue values before allowing untrusted or user-managed content.
- CORS remains broad and needs deployment-aware restrictions.
- Authentication and user ownership are deferred to Sprint 3.
- Inventory, carts, checkout, orders, payments, and stock reservation remain out of scope.

## Closeout task

Verify the latest PR #15 head and Actions. Do not merge until process restart, continued-session retrieval, migration/seed, catalogue API, chat atomicity/isolation/deletion, rate limiting, backend tests, and Docker build pass. After merge, record the exact commit and post-merge CI in a documentation closeout PR, then mark Sprint 2 complete.
