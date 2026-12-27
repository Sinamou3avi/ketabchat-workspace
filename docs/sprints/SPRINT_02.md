# Sprint 02: Persistence and Backend Core

**Status: Completed.** PRs #9–#15 are merged. PR-head and post-merge CI passed for every implementation milestone, including backend process-restart persistence verification.

## Objective
Approve a durable relational data model, implement PostgreSQL configuration/migrations/seed/repositories, preserve the existing catalogue API, and persist guest chat with secure session ownership and atomic turns.

## Completed milestones
1. **PR #9:** six business/design decisions approved: integer Toman, many-to-many authors/categories, guest chat lifecycle, 256-bit guest bearer tokens, commerce exclusion, provider-neutral PostgreSQL.
2. **PR #10:** PostgreSQL environment configuration, bounded pool, local PostgreSQL test workflow, node-pg-migrate setup.
3. **PR #11:** reversible core schema migration for catalogue, join tables, chat sessions, and messages.
4. **PR #12:** explicit transactional, insert-only, idempotent six-book seed with deterministic UUIDv5 related IDs.
5. **PR #13:** PostgreSQL-backed catalogue repositories, filtering/search, string ID preservation, legacy API compatibility, plural authors/categories.
6. **PR #14:** durable guest chat, 256-bit base64url tokens, SHA-256-only database storage, HttpOnly cookie, Authorization header support, atomic turn writes, session locking, history/deletion endpoints, per-IP write rate limiting, browser history restoration/deletion confirmation.
7. **PR #15:** process-restart test proves chat history survives a fresh backend process and the same session can continue; provider-neutral backup/restore runbook added.

## Approved constraints
- Integer Toman is canonical; no multi-currency or implicit Rial conversion.
- Books support multiple authors and categories through many-to-many join tables.
- Guest chat remains until explicit deletion or a future approved retention policy; session deletion cascades to messages; export deferred until authenticated identity/export workflow.
- Guest sessions use cryptographically random 256-bit bearer tokens; only SHA-256 hashes are stored; internal UUIDs are not credentials; raw tokens must never be logged.
- Browser bearer credential uses an HttpOnly, SameSite=Lax cookie with Secure enabled in production. Sliding one-year cookie expiry does not delete database records. API clients may use Authorization: Bearer.
- Each user/assistant turn is persisted atomically; existing sessions are locked while messages are appended.
- Chat writes are limited to 20 requests/minute per IP by an in-process bounded limiter; a shared store is required before horizontal scaling.
- Production PostgreSQL provider, region, budget, backup retention, RPO/RTO, and data residency remain undecided.
- Inventory, carts, checkout, orders, payments, and stock reservation are excluded.

## Verification evidence
- PR #9 merge 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; PR-head CI 52084011508 and post-merge CI 52084219147 passed.
- PR #10 merge d3523f256670f1fb3b7c42bba6f34657084e9663; PR-head CI 52085118858 and post-merge CI 52085216214 passed.
- PR #11 merge e3c860252520b944796f9b797028736b306e32bc; PR-head CI 52085711124 and post-merge CI 52085825031 passed.
- PR #12 merge 4be74353e5df18bfd82caa2e330d2b68e27cd14a; PR-head CI 52086365298 and post-merge CI 52086481097 passed.
- PR #13 merge 076213a5e4d5bc3b1144cb53244f550e62a40432; PR-head CI 52087046731 and post-merge CI 52087147058 passed.
- PR #14 merge 962956bf9fff024599bd4ca296f0ba637ee5bcf0; PR-head CI 52088191081 and post-merge CI 52088282762 passed.
- PR #15 merge 14e6b7461d14e2b91929f32efde8ebfceda8aa1c; latest PR-head CI 52088893686 and post-merge CI 52089003103 passed. Coverage included migrations/seed, catalogue API, token hashing/isolation/deletion/rollback, process restart/continued session, rate limiting, backend tests, and Docker build.

- PR #16 documentation closeout merge 0e3ab061046eec8cf89bb8dfc4c0bfeb1650a36f; PR-head Actions 52089303356 and post-merge Actions 52089421682 passed.

## Exit criteria

| Criterion | Status |
|---|---|
| Schema and six business decisions approved | Complete |
| PostgreSQL config, bounded pool, local test workflow, migration tooling merged | Complete |
| Migrations and repository layer merged with passing CI | Complete |
| Existing catalogue API response contracts preserved | Complete |
| Chat turns persisted atomically and isolated by bearer token | Complete |
| Migration/seed repeatability and transaction rollback tested | Complete |
| Chat history survives backend process restart and the same session can continue | Complete |
| Provider-neutral backup/restore plan documented | Complete; provider-specific automation deferred |

## Deferred risks
- Provider-specific backups/PITR are not configured. Provider, region, backup destination, encryption-key service, backup cadence/retention, RPO, and RTO remain open.
- The rate limiter is process-local; replace with a shared store before horizontal scaling.
- The browser cookie has a sliding one-year expiry. Expiry does not delete database sessions, but a long-inactive guest may lose access to a retained session.
- Some catalogue fields are still interpolated into frontend HTML. Sanitize catalogue values before allowing untrusted/user-managed content.
- CORS remains broad and needs deployment-aware restrictions.
- Authentication and user ownership are deferred to Sprint 3.
- Inventory, carts, checkout, orders, payments, and stock reservation remain out of scope.

## Outcome
Sprint 2 persistence implementation and verification are complete. Sprint 3 is planned for authentication and authorization discovery. Do not begin authentication implementation until identity, verification, roles, guest-session linking, account recovery/deletion, and abuse-control requirements are designed and approved.
