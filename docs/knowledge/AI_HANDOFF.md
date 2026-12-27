# AI Handoff: KetabChat

## Current status

- Sprint 1 (repository foundation, Docker/dev setup, and CI): completed.
- Sprint 2 (Persistence and Backend Core): implementation PRs #9–#14 are merged. PR #15 is open on test/sprint-02-closeout. Initial head ff83966c0795a1571006f3a4228df418f05d00c2 passed Actions run 52088761543, including the process-restart test, all backend tests, and Docker image build. A documentation follow-up has since updated the branch and needs its own latest-head CI pass.
- Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
- Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).
- Current main commit: 962956bf9fff024599bd4ca296f0ba637ee5bcf0.
- Current closeout branch base: 962956bf9fff024599bd4ca296f0ba637ee5bcf0. Inspect the live branch head before creating PR #15.

## Verified merged milestones

- PR #9: schema/design decisions; merge 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; PR-head Actions 52084011508 and post-merge Actions 52084219147 passed.
- PR #10: PostgreSQL configuration, bounded pool, local PostgreSQL test workflow, and node-pg-migrate setup; merge d3523f256670f1fb3b7c42bba6f34657084e9663; PR-head Actions 52085118858 and post-merge Actions 52085216214 passed.
- PR #11: reversible core schema migration; merge e3c860252520b944796f9b797028736b306e32bc; PR-head Actions 52085711124 and post-merge Actions 52085825031 passed.
- PR #12: explicit transactional, insert-only, idempotent six-book seed; merge 4be74353e5df18bfd82caa2e330d2b68e27cd14a; PR-head Actions 52086365298 and post-merge Actions 52086481097 passed.
- PR #13: PostgreSQL-backed catalogue repositories and API compatibility; merge 076213a5e4d5bc3b1144cb53244f550e62a40432; PR-head Actions 52087046731 and post-merge Actions 52087147058 passed.
- PR #14: durable guest chat; merge 962956bf9fff024599bd4ca296f0ba637ee5bcf0; PR-head Actions 52088191081 and post-merge Actions 52088282762 passed. These checks covered token hashing, session isolation/deletion, transaction rollback, rate-limit tests, backend tests, and Docker image build.

## Implemented architecture

- Node.js 20, Express 4, PostgreSQL, node-postgres (pg), node-pg-migrate, and a bounded connection pool.
- Ordered schema migrations are explicit release operations; migrations do not run automatically during server startup.
- Catalogue seed is an explicit CLI command. It uses stable UUIDv5 identifiers for authors/categories/tags, preserves string book IDs and integer Toman values, and performs insert-only conflict handling in one transaction.
- Book/category API reads use PostgreSQL repositories. Existing response envelopes and legacy fields remain available; plural authors and categories arrays support many-to-many relationships.
- Guest chat sessions/messages are persisted in PostgreSQL. Each turn writes user and assistant messages atomically while locking the session row.
- Guest bearer credentials are 256-bit base64url tokens. Only SHA-256 hashes are stored in PostgreSQL. Browser clients receive an HttpOnly, SameSite=Lax cookie (Secure in production); API clients may use Authorization: Bearer. Internal UUIDs are not credentials and are not exposed.
- Chat history is available through GET /api/chat/history; explicit deletion uses DELETE /api/chat/session and cascades to messages. The browser asks for confirmation before deleting the active session.
- Chat message writes are limited to 20 requests/minute per IP using an in-process bounded store. A shared store is required before horizontal scaling.
- Provider-neutral PostgreSQL backup/restore requirements are documented in docs/engineering/DATABASE_OPERATIONS.md.

## Approved business and technical decisions

1. Integer Toman is canonical. No multi-currency or implicit Rial conversion.
2. Books support many-to-many authors and categories.
3. Guest chat persists until explicit deletion or a future approved retention policy. Session deletion cascades to messages. Export is deferred until authenticated identity/export workflow.
4. Guest sessions use cryptographically random 256-bit bearer tokens; only SHA-256 hashes are stored. Internal UUIDs are never credentials. Do not log raw tokens.
5. Inventory, carts, checkout, orders, payments, and stock reservation are excluded from Sprint 2.
6. PostgreSQL remains provider-neutral. Production provider, region, budget, RPO/RTO, backup retention, and data residency remain undecided.

## Current closeout branch

Branch: test/sprint-02-closeout

Base: 962956bf9fff024599bd4ca296f0ba637ee5bcf0

Changes:
- Add a test that stops and restarts the backend process between chat turns, then retrieves the same session history using the bearer cookie.
- Add docs/engineering/DATABASE_OPERATIONS.md, a provider-neutral backup/restore baseline with encrypted off-provider logical exports, isolated restore validation, and quarterly restore drills.
- Align schema, README, technical decisions, sprint, and handoff documentation with the merged implementation.

PR #15 is open: https://github.com/Sinamou3avi/ketabchat-workspace/pull/15. Initial head ff83966c0795a1571006f3a4228df418f05d00c2 passed Actions run 52088761543. Documentation follow-ups were added afterward; verify the live head and latest CI before merge.

## Remaining risks and deferred work

- The PR #15 process-restart test must pass before Sprint 2 is closed.
- The backup/restore runbook is a provider-neutral plan, not an implemented backup service. Provider, region, backup destination, encryption-key service, backup cadence/retention, RPO, and RTO remain open.
- The rate limiter is process-local; use a shared store if the service becomes multi-instance.
- The guest cookie has a sliding one-year expiry. Cookie expiry does not delete database chat records; a session may become inaccessible after long inactivity unless the user has retained a valid credential.
- The frontend still interpolates some catalogue values into HTML. Escape/sanitize book data before allowing untrusted/user-managed catalogue content.
- CORS remains broad and needs a deployment-aware policy.
- Authentication and user ownership are deferred to the next sprint.
- Inventory, carts, checkout, orders, payments, and stock reservation remain excluded.

## Next actions

1. Verify the latest head and Actions for open PR #15. Require migrations, seed idempotency, catalogue API tests, chat isolation/deletion/rollback, process restart, rate limiting, backend tests, and Docker build to pass.
2. Merge only after all required checks pass.
4. Record PR #15 merge commit and post-merge CI; then mark Sprint 2 complete.
5. Plan Sprint 3 around authentication and authorization, without implementing it until its identity/verification requirements are designed.

## First-read files

- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/engineering/DATABASE_MIGRATIONS.md
- docs/engineering/DATABASE_OPERATIONS.md
- docs/knowledge/TECHNICAL_DECISIONS.md

## Handoff rules

- Never modify ketabchat-full.
- Make real GitHub changes through dedicated branches, commits, PRs, and CI verification.
- Never claim unverified test, CI, merge, or deployment success.
- Update this handoff and sprint documentation after every milestone.
- Every project progress report must end with a current ready-to-copy continuation prompt.

## Current ready-to-copy continuation prompt

~~~text
Continue the KetabChat project.

Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).

Current sprint: Sprint 2, Persistence and Backend Core, in closeout validation.

Merged milestones:
- PR #9: 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; PR-head CI 52084011508 and post-merge CI 52084219147 passed.
- PR #10: d3523f256670f1fb3b7c42bba6f34657084e9663; PR-head CI 52085118858 and post-merge CI 52085216214 passed.
- PR #11: e3c860252520b944796f9b797028736b306e32bc; PR-head CI 52085711124 and post-merge CI 52085825031 passed.
- PR #12: 4be74353e5df18bfd82caa2e330d2b68e27cd14a; PR-head CI 52086365298 and post-merge CI 52086481097 passed.
- PR #13: 076213a5e4d5bc3b1144cb53244f550e62a40432; PR-head CI 52087046731 and post-merge CI 52087147058 passed.
- PR #14: 962956bf9fff024599bd4ca296f0ba637ee5bcf0; PR-head CI 52088191081 and post-merge CI 52088282762 passed.

Current branch: test/sprint-02-closeout
Base commit: 962956bf9fff024599bd4ca296f0ba637ee5bcf0
PR #15 has not yet been opened. The branch adds an explicit backend process restart integration test and a provider-neutral PostgreSQL backup/restore runbook. Inspect the live branch head and full diff.

First read:
- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/engineering/DATABASE_MIGRATIONS.md
- docs/engineering/DATABASE_OPERATIONS.md
- docs/knowledge/TECHNICAL_DECISIONS.md

Next sequence:
1. Review the process restart test and ensure the same guest session history is retrievable after a fresh backend process starts.
2. Review the backup/restore runbook; keep provider, region, budget, backup retention, RPO, and RTO explicitly undecided.
3. Open PR #15 and verify all latest-head checks, including migration/seed, catalogue API, chat persistence/isolation/deletion/rollback, process restart, rate limiting, backend tests, and Docker build.
4. Merge only after all required checks pass, record the exact merge commit and post-merge CI, and close Sprint 2.
5. Plan Sprint 3 authentication/authorization requirements; do not start implementation without the identity design.

Project rules:
- Never modify ketabchat-full.
- Make real GitHub changes through branches, commits, PRs, and verified CI.
- Never claim unverified success.
- Update AI_HANDOFF.md and sprint documentation after each milestone.
- End every project progress report with a current continuation prompt.
~~~
