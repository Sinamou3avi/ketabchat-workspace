# Technical Decisions

## Accepted

### Retain Express for the near-term backend
- Context: the existing backend is already Express-based.
- Decision: retain Express while improving testability and configuration.
- Consequence: avoid a rewrite without evidence that the current framework blocks product requirements.

### Keep the frontend framework-free for now
- Context: the current frontend is a small HTML/CSS/Vanilla JS application.
- Decision: do not introduce a frontend framework until a concrete maintainability or product requirement justifies it.
- Consequence: keep the current frontend architecture and improve its boundaries incrementally.

### Use npm lockfiles and exclude installed dependencies
- Context: repeatable installs are required across developer machines and CI.
- Decision: commit npm lockfiles and exclude `node_modules`.
- Consequence: use `npm ci` in CI and clean environments.

### Provide Docker Compose as an optional local development path (2026-12-25)
- Context: developers may prefer a reproducible container without requiring a local Node installation. Hosting and production deployment constraints have not yet been established.
- Options: native Node/npm only; Docker as the only supported workflow; Docker as an optional local workflow alongside native Node/npm.
- Decision: provide an optional Dockerfile and Compose service while retaining native Node/npm as the baseline.
- Consequence: container build is checked in CI. This does not select a production hosting platform, orchestration system, database, or release strategy.

### Prefer PostgreSQL for application persistence (2026-12-25)
- Context: the application already has relational catalogue concepts (books, authors, categories, tags), will need durable chat sessions/messages, and is expected to grow into inventory, carts, and orders. Those future workflows require foreign keys, uniqueness/check constraints, and multi-row transactions. The current deployment platform is deliberately undecided.
- Options considered:
  - PostgreSQL: relational integrity, mature transactions, indexes, JSON support where useful, broad managed-hosting availability, and portable self-hosting.
  - SQLite: lowest operational overhead and excellent embedded/local persistence, but its single-writer model and file-volume durability/backup concerns make it a weaker default for a networked app that may run multiple instances.
  - MySQL/MariaDB: capable relational alternatives, but no current project or hosting constraint requires choosing them over PostgreSQL.
  - MongoDB/document storage: flexible documents, but the current domain is relational and benefits more from constraints and joins than document flexibility.
  - JSON files or process memory: acceptable prototype fixtures only; neither supports concurrent durable writes, relational integrity, or multi-instance operation.
- Decision: adopt PostgreSQL as the target relational database for the persistence layer. This selects the database engine, not a hosting vendor or production service tier. Revisit only if a concrete hosting constraint makes PostgreSQL unavailable or uneconomic.
- Implementation direction: use `pg` (node-postgres) with a bounded connection pool and parameterized SQL; use `node-pg-migrate` for ordered, version-controlled migrations. Keep SQL visible and avoid introducing an ORM until query complexity justifies it.
- Consequences: schema constraints and transactions are enforced by the database; local development can use a PostgreSQL container; production uses a managed PostgreSQL service or a separately operated instance. Configure connection details through environment secrets, support provider-required TLS, and use the provider's pooler when its connection model requires it. Never commit credentials.
- Hosting/cost caveat: no production provider, region, plan, SLA, or monthly budget has been approved. A low-cost/free tier may be suitable for development, but its sleep, quota, backup, recovery, and availability limits must not be mistaken for production guarantees.

### Proposed persistence boundary and schema (2026-12-25)
- Context: the current JSON catalogue is read-only fixture data and chat history is process-local. There is no implemented user identity, inventory, cart, or order workflow.
- Decision: approve the proposed relational model in `docs/engineering/DATABASE_SCHEMA.md` as the design baseline only. Sprint 2 implementation must preserve current API behaviour and seed existing catalogue records. User, inventory, cart, and order tables remain future scope until their business rules are defined.
- Consequences: derive formatted prices and category lists from canonical data rather than persisting presentation strings or duplicate category arrays. Persist chat messages in insertion order and write each user/assistant exchange atomically.

## Accepted PostgreSQL foundation implementation (2026-12-27)
- Runtime remains Node.js 20. Pin `node-pg-migrate` to the compatible 7.x line (7.9.1) rather than the newer 9.x line, whose Node.js engine requirement exceeds the current runtime.
- Use `pg` 8.23.1 and a lazy, bounded pool with a default maximum of 10 and hard maximum of 20 connections. Configure idle/connection timeouts and optional TLS through environment variables.
- Keep migrations as explicit release commands; never run them automatically during application startup.

## Catalogue seed strategy (2026-12-27)
- Seed the six canonical fixture books through an explicit CLI command, never automatically during server startup.
- Use UUIDv5 identifiers for seeded authors, categories, and tags with fixed namespace `c2f0f3a6-6b3b-4c92-8f1e-1e1f4d0b9a21` and name format `ketabchat:{kind}:{value}`. Do not change the namespace after these IDs are persisted.
- Seed in one transaction using insert-only `ON CONFLICT DO NOTHING` operations. Do not update or delete existing catalogue values; add only missing records and relationships.
- Preserve fixture book IDs as strings, map integer `price` to `price_amount` in Toman, and do not persist the display-only `priceFormatted` field.


## Catalogue API compatibility (2026-12-27)
- Move book and category reads behind PostgreSQL repository functions; keep existing response envelopes and legacy fields (`id`, `author`, `price`, `priceFormatted`, `category`, `pages`, `tags`).
- Derive `priceFormatted` from integer Toman at the API boundary; never persist the formatted string. Keep `price` as a JSON number during this compatibility phase.
- Expose plural `authors` and `categories` arrays in addition to the legacy first-item `author` and `category` fields. Filter by any linked category and search title, author names, and tags.

## Durable guest chat strategy (2026-12-27)
- Generate a 256-bit opaque base64url bearer token for each guest session. Store only SHA-256(token) as a 32-byte bytea value; never log or persist the raw token. The internal session UUID is not a credential and is not returned.
- Browser clients receive the bearer token in an HttpOnly, SameSite=Lax cookie with Secure enabled in production. Refresh its one-year expiry on active history/message requests. Non-browser clients may use the Authorization: Bearer header. Cookie expiry does not delete the database session. PR #15 verifies persistence and continued use across a backend process restart.
- Persist each user/assistant turn in one PostgreSQL transaction, locking an existing session while appending messages. Order history by the message identity column.
- Expose history and explicit session deletion endpoints. Session deletion cascades to messages; new-chat UI confirms deletion before invoking it. No automatic data-retention cleanup is introduced.
- Apply a 20-request-per-minute per-IP in-process limiter to chat message writes. This is a basic single-instance guard; a shared store is required before horizontally scaling.

## Provider-neutral backup/restore baseline (2026-12-27)
- Documented an operational baseline in docs/engineering/DATABASE_OPERATIONS.md: managed backups/PITR when a provider is selected, encrypted off-provider logical exports, isolated restore validation, and quarterly restore drills.
- Provider, region, backup retention, encryption-key service, budget, RPO, and RTO remain undecided. No backup automation or production SLA is claimed.

## Accepted Sprint 2 business rules (2026-12-27)

### Canonical currency
- Decision: current catalogue prices are integer Toman amounts. No multi-currency or implicit Rial conversion.
- Consequence: persist integer Toman, document the unit at API boundaries, and derive display strings.

### Many-to-many authorship and categories
- Decision: a book may have multiple authors and multiple categories. Model both with join tables.
- Consequence: the current six fixture records seed one author/category relationship each, while the schema supports co-authorship and broader classification.

### Guest chat security and lifecycle
- Decision: guest chat is supported through a cryptographically random 256-bit opaque bearer token. Persist only its SHA-256 hash; never expose internal database UUIDs as authorization credentials.
- Retention: keep sessions until explicit guest deletion or a future approved retention policy. No automatic expiry in this milestone. Session deletion cascades to messages. Export is deferred until authenticated identity and a reliable export workflow exist.
- Consequence: implement token generation/hash lookup, avoid token logging, and scope chat read/delete operations to the token. Add rate limiting; revisit ownership when authentication is introduced.

### Sprint 2 commerce boundary
- Decision: inventory, stock reservation, carts, checkout, orders, and payments are out of scope.
- Consequence: no speculative commerce tables or endpoints in the persistence milestone.

### Provider-neutral PostgreSQL
- Decision: use PostgreSQL with environment-based configuration in local development and CI; do not choose a production provider yet.
- Consequence: production provider, region, budget, backup service, data residency, and RPO/RTO remain pending until deployment requirements are defined.

## Pending
- Production database provider, region, service tier, recovery objectives, and budget.
- Authentication: choose only after defining user roles, identity verification, and session requirements.
- Inventory reservation and order lifecycle rules (future scope).
- Production deployment platform and CI/CD release strategy.
- Secrets management and persistent storage strategy.

Record each decision with context, options considered, consequences, and date.
