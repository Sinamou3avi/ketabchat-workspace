# Sprint 02: Persistence and Backend Core

**Status: In progress (durable guest chat PR open; initial implementation CI passed, documentation follow-up verification pending).** PRs #9 through #13 are merged with passing PR-head and post-merge CI.

## Objective
Select a durable persistence architecture based on observed data and operational constraints, approve a schema, then implement the smallest persistence layer that preserves existing API contracts.

## Discovery milestone
- Read the handoff, roadmap, Sprint 1 record, architecture baseline, and technical decisions.
- Inspected the books, categories, and chat route modules, six-record JSON catalogue, package manifest, Docker/Compose setup, API contract, and frontend chat/book flows.
- Confirmed current fixture shape: books with one current author/category each, tags, chat sessions, and ordered user/assistant messages. The approved target model supports multiple authors and categories per book.
- Confirmed no actual user authentication, cart, checkout, order, inventory, or stock data exists yet. The login and add-to-cart UI do not constitute implemented domain workflows.
- Confirmed only the chat session UUID is stored in browser localStorage; message content is not persisted in the browser or database.
- Compared PostgreSQL, SQLite, MySQL/MariaDB, document storage, JSON files, and process memory.
- Recommendation: PostgreSQL with node-postgres and node-pg-migrate. Provider and production service tier remain undecided.
- Drafted `docs/engineering/DATABASE_SCHEMA.md` as a reviewable proposal before implementation.

## Proposed scope and order
1. Review and approve the schema and unresolved business rules.
2. Add PostgreSQL configuration and a local development/test database workflow.
3. Add ordered migrations and seed the existing six books without inventing ISBN, SKU, inventory, or media data.
4. Add repository/data-access modules and migrate catalogue/category reads while preserving API response contracts.
5. Persist chat sessions/messages and make each user/assistant exchange atomic.
6. Add integration tests for migration, seed idempotency, catalogue filtering/detail, chat creation/retrieval, transaction rollback, and database failure handling.
7. Update architecture, API contracts, handoff, and this sprint record with exact verification evidence.

## Design constraints
- Preserve current string book IDs and current route behaviour.
- Store integer Toman amounts as canonical values; no multi-currency or implicit Rial conversion. Derive localized display strings.
- Model authors and categories as many-to-many via `book_authors` and `book_categories`; seed the current fixture with its existing single relationships.
- Support guest chat with a cryptographically random 256-bit opaque bearer token; persist only its SHA-256 hash. Never authorize by internal/guessable UUID.
- Retain guest chat until explicit deletion or a future approved retention policy. Support cascading session deletion; defer export until authenticated identity and an export workflow exist.
- Keep PostgreSQL provider-neutral via environment configuration. Production provider/region/budget/RPO/RTO remain undecided.
- Explicitly exclude inventory, carts, checkout, orders, payments, and stock reservation from Sprint 2.
- Use foreign keys, uniqueness/check constraints, parameterized SQL, and deterministic message ordering.
- Do not implement users, inventory, carts, or orders until their business rules are specified by their respective sprints.
- Run migrations as a controlled release step, not concurrently on every application startup.
- Keep production hosting/provider selection separate from database-engine selection.

## Operational evaluation
- PostgreSQL offers the best fit for the relational model, constraints, and future multi-row commerce transactions.
- SQLite remains useful for embedded/local-only use but is not the preferred default for a multi-instance network service with concurrent writes.
- MySQL/MariaDB are viable but offer no current project-specific advantage over PostgreSQL.
- MongoDB/document storage is a weaker fit for the current foreign-key-heavy domain.
- JSON/process memory cannot meet durable multi-instance persistence requirements.
- Managed services reduce patching and database operations but vary materially in free-tier suspension, storage/compute quotas, backup retention, PITR, connection limits, regions, and support. Do not choose based on headline price alone.
- No production hosting vendor, region, monthly budget, SLA, RPO, or RTO has been selected. Require managed backups plus encrypted off-provider exports and tested restoration before production launch.

## Verification
- Discovery was performed against repository source and documentation on 2026-12-25.
- PR #7 merged on 2026-12-25: [PR #7](https://github.com/Sinamou3avi/ketabchat-workspace/pull/7), merge commit `b4dc3606c5709e1bfbc5a2ee51100daeeb47c538`.
- PR-head GitHub Actions [run 51783265476](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783265476) passed on `f4cdbfd0615786a7ce651066b38a575436273517`; dependency installation, backend tests, and Docker image build all succeeded.
- Post-merge `main` GitHub Actions [run 51783844637](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783844637) passed on merge commit `b4dc3606c5709e1bfbc5a2ee51100daeeb47c538`; backend tests and Docker image build succeeded.
- PR #7 changed documentation/design only.
- PR #9 merged on 2026-12-27: [PR #9](https://github.com/Sinamou3avi/ketabchat-workspace/pull/9), squash merge commit `859f8fd1600bbd4434f4fc9ce2af295f9cdccad2`. PR-head Actions [run 52084011508](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52084011508) passed; post-merge `main` Actions [run 52084219147](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52084219147) passed. Both completed dependency installation, backend tests, and Docker image build. PR #9 was documentation/schema approval only; persistence code starts in the following branch.

- PR #10 merged on 2026-12-27: [PR #10](https://github.com/Sinamou3avi/ketabchat-workspace/pull/10), squash merge commit `d3523f256670f1fb3b7c42bba6f34657084e9663`. Latest PR-head Actions [run 52085118858](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085118858) and post-merge Actions [run 52085216214](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085216214) both passed. They verified PostgreSQL startup, clean `npm ci`, migration CLI availability, backend tests with live database connectivity, and Docker image build.
- PR #11 merged on 2026-12-27: [PR #11](https://github.com/Sinamou3avi/ketabchat-workspace/pull/11), squash merge commit `e3c860252520b944796f9b797028736b306e32bc`. PR-head Actions [run 52085711124](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085711124) and post-merge Actions [run 52085825031](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085825031) both passed. The checks verified migration up/down/re-apply, backend tests, and Docker image build.
- PR #12 merged on 2026-12-27: [PR #12](https://github.com/Sinamou3avi/ketabchat-workspace/pull/12), squash merge commit `4be74353e5df18bfd82caa2e330d2b68e27cd14a`. Latest PR-head Actions [run 52086365298](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086365298) and post-merge Actions [run 52086481097](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086481097) both passed. The checks verified migration up/down/re-apply, seed twice, exact row counts, operator-value preservation, backend tests, and Docker build.
- PR #13 merged on 2026-12-27: [PR #13](https://github.com/Sinamou3avi/ketabchat-workspace/pull/13), squash merge commit `076213a5e4d5bc3b1144cb53244f550e62a40432`. PR-head Actions [run 52087046731](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52087046731) and post-merge Actions [run 52087147058](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52087147058) both passed. The checks verified migration/seed setup, PostgreSQL-backed book/category routes, API compatibility, backend tests, and Docker build.
- PR #14 is open: [PR #14](https://github.com/Sinamou3avi/ketabchat-workspace/pull/14), branch `feat/durable-guest-chat`. Initial implementation head `9814a18877b34151dfda4ed4e4e6758c8dfa4333` passed Actions [run 52088055889](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52088055889), including token hashing, session isolation/deletion, atomic rollback, rate-limit tests, backend tests, and Docker build. Documentation follow-ups require a fresh CI pass on the latest head.

## Remaining deferred decisions and risks
- Production provider, region, budget, availability target, data residency, backup policy, RPO, and RTO remain undecided.
- Authentication and user ownership are deferred to the authentication sprint; guest bearer tokens are the interim ownership mechanism.
- Inventory locations, stock reservation, carts, checkout, order/payment lifecycle are future scope and must be designed before implementation in their respective sprints.
- The frontend currently interpolates book values into innerHTML; escaping/sanitization remains necessary before user-managed catalogue data.
- CORS policy remains broad and needs a deployment-aware policy.

## Sprint exit criteria
- Schema approved before implementation.
- Migrations and repository layer merged with passing CI.
- Existing catalogue API contracts preserved.
- Chat history survives process restart and is isolated by session.
- Migration/seed repeatability and transaction rollback are tested.
- Operational backup and restore plan documented.

## Next task
Verify the latest head and Actions for PR #14. Do not merge until 256-bit token generation, SHA-256-only storage, session isolation, atomic turn writes, explicit deletion, rate limiting, browser integration, migration/seed setup, and Docker build all pass on the latest head.

## Hosting and operational cost snapshot (2026-12-25)

Public examples reviewed: Neon Free is $0 with 1 GB storage, 100 CU-hours, 5 GB egress and 6-hour instant-restore history; its Launch plan bills compute/storage by usage. Supabase Free is $0 with 500 MB and no automatic backups; Pro is listed at $25/month with daily backups, while PITR is an additional paid feature. Render lists a $6/month small Postgres tier (256 MB RAM); paid backup recovery windows depend on workspace tier. These are database prices/limits only, not the total application bill, and must be revalidated at provider selection. References: [Neon plans](https://neon.com/docs/introduction/plans), [Supabase pricing](https://supabase.com/pricing), [Supabase free backup policy](https://supabase.com/kb/faqs/platform/free-plan-backups), [Render pricing](https://render.com/pricing), [Render backup policy](https://render.com/docs/postgresql-backups).

A sensible prototype can start on a free tier if cold starts, pauses, quotas, and limited recovery are acceptable. Production should not use a tier without an explicit backup/recovery guarantee. Budget for compute, storage, egress, pooling, backup/PITR, monitoring, support, and application hosting. Use managed backups/PITR plus encrypted off-provider logical exports and periodic restore drills; `pg_dump` is useful for logical exports but PostgreSQL documentation does not recommend it as the sole regular production backup strategy ([pg_dump documentation](https://www.postgresql.org/docs/current/app-pgdump.html)).
