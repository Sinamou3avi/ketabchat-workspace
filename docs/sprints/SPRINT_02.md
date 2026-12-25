# Sprint 02: Persistence and Backend Core

**Status: In progress (schema proposal merged; awaiting business-rule approval).** PR #7 is merged. No database driver, migration framework, database service, or persistence implementation has been added.

## Objective
Select a durable persistence architecture based on observed data and operational constraints, approve a schema, then implement the smallest persistence layer that preserves existing API contracts.

## Discovery milestone
- Read the handoff, roadmap, Sprint 1 record, architecture baseline, and technical decisions.
- Inspected the books, categories, and chat route modules, six-record JSON catalogue, package manifest, Docker/Compose setup, API contract, and frontend chat/book flows.
- Confirmed current entities: books, single author per book, single category per book, tags, chat sessions, and ordered user/assistant messages.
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
- Store integer Toman amounts as canonical values; derive localized display strings.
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
- PR #7 changed documentation/design only. No database driver, migrations, database service, or persistence code was introduced.

## Risks and open questions
- Confirm commercial price unit (Toman vs Rial) and multi-currency needs.
- Confirm single-author/single-category constraints.
- Define chat retention, deletion, guest-session ownership, and authorization.
- Define stock locations/reservations and order/payment state before designing commerce tables.
- Select a production provider only after region, traffic, availability, backup, recovery, and budget requirements are known.

## Sprint exit criteria
- Schema approved before implementation.
- Migrations and repository layer merged with passing CI.
- Existing catalogue API contracts preserved.
- Chat history survives process restart and is isolated by session.
- Migration/seed repeatability and transaction rollback are tested.
- Operational backup and restore plan documented.

## Next task
Obtain explicit owner approval and answers to the six open questions in `docs/engineering/DATABASE_SCHEMA.md`. Do not begin persistence implementation or write migrations until the business rules and schema are approved.

## Hosting and operational cost snapshot (2026-12-25)

Public examples reviewed: Neon Free is $0 with 1 GB storage, 100 CU-hours, 5 GB egress and 6-hour instant-restore history; its Launch plan bills compute/storage by usage. Supabase Free is $0 with 500 MB and no automatic backups; Pro is listed at $25/month with daily backups, while PITR is an additional paid feature. Render lists a $6/month small Postgres tier (256 MB RAM); paid backup recovery windows depend on workspace tier. These are database prices/limits only, not the total application bill, and must be revalidated at provider selection. References: [Neon plans](https://neon.com/docs/introduction/plans), [Supabase pricing](https://supabase.com/pricing), [Supabase free backup policy](https://supabase.com/kb/faqs/platform/free-plan-backups), [Render pricing](https://render.com/pricing), [Render backup policy](https://render.com/docs/postgresql-backups).

A sensible prototype can start on a free tier if cold starts, pauses, quotas, and limited recovery are acceptable. Production should not use a tier without an explicit backup/recovery guarantee. Budget for compute, storage, egress, pooling, backup/PITR, monitoring, support, and application hosting. Use managed backups/PITR plus encrypted off-provider logical exports and periodic restore drills; `pg_dump` is useful for logical exports but PostgreSQL documentation does not recommend it as the sole regular production backup strategy ([pg_dump documentation](https://www.postgresql.org/docs/current/app-pgdump.html)).
