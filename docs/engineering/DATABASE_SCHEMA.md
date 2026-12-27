# Database Schema

**Status: Sprint 2 persistence implementation completed through PR #15.** The core schema, insert-only six-book seed, PostgreSQL-backed catalogue reads, durable guest chat, and backend-process-restart verification are merged. Provider-specific backup automation and RPO/RTO remain undecided; see [DATABASE_OPERATIONS.md](DATABASE_OPERATIONS.md).

## Discovery findings

- `backend/data/books.json` is the canonical six-book catalogue fixture. Each record has a string ID, title, one author, integer `price` in Toman, a preformatted `priceFormatted` string, one category, page count, publisher, language, description, two presentation colours, and a string-array of tags.
- `GET /api/books` now reads PostgreSQL through a repository, filters by linked category and substring match across title, author, and tags. `GET /api/books/:id` looks up the preserved string ID. `GET /api/categories` derives distinct linked categories from PostgreSQL.
- `POST /api/chat` accepts a non-empty message and resolves the guest session from the HttpOnly cookie or an Authorization bearer token. A new session receives a cryptographically random 256-bit token; the response sets the browser cookie after the transaction commits.
- `GET /api/chat/history` returns database-backed messages scoped to the bearer token. `DELETE /api/chat/session` explicitly deletes the session and cascades to its messages. The frontend restores history on page load and confirms before deletion.
- Login is a simulated alert. There is no authenticated user, cart persistence, checkout, order, or stock/inventory API. The “add to cart” button is currently presentation-only.
- The six fixture records contain no ISBN, SKU, stock quantity, image URL, discount, tax, or fulfilment information. Those values must not be fabricated during seeding.

## Proposed entity relationships

- Categories and books are many-to-many through `book_categories`. The current fixture has one category per book; the join model permits future classification without schema redesign.
- Authors and books are many-to-many through `book_authors`. The current fixture has one author per book; co-authors and editors can be represented without changing the core book row.
- Books and tags are many-to-many through `book_tags`.
- One chat session has many ordered messages.
- Guest chat is supported before account authentication. The browser receives a high-entropy opaque bearer token; only its SHA-256 hash is stored in the database. The internal session UUID is never used as the authorization secret.
- A chat session may later belong to a user. Until authentication exists, `user_id` remains nullable and no users table is introduced in this milestone.
- Inventory, carts, checkout, orders, and payments are out of Sprint 2. They require separate business rules and future design approval.

## Proposed PostgreSQL tables

### `categories`
- `id`: UUID primary key.
- `name`: text, not null, unique.
- `slug`: text, not null, unique.
- `created_at`, `updated_at`: timestamptz, not null.

### `authors`
- `id`: UUID primary key.
- `name`: text, not null, unique for the initial dataset.
- `created_at`, `updated_at`: timestamptz, not null.

### `books`
- `id`: text primary key. Preserve existing string IDs (`1` through `6`) so existing API URLs remain valid; generate UUID strings for newly created records unless a business-facing identifier is later defined.
- `title`: text, not null.
- Authors and categories are linked through the join tables below; do not store a single `author_id` or `category_id` on `books`.
- `price_amount`: bigint, not null, check >= 0. Unit is Toman for the migrated fixture data; do not silently interpret these values as Rial.
- `publisher`, `language`, `description`: text, nullable only where source data is absent.
- `page_count`: integer, check > 0 when present.
- `cover_color`, `background_color`: text, nullable legacy presentation attributes retained to avoid breaking the current UI. Replace with managed image metadata only in a separately scoped change.
- `created_at`, `updated_at`: timestamptz, not null.
- Do not persist `priceFormatted`; derive localized formatting from `price_amount` and the explicit Toman unit at the API boundary.

### `book_authors`, `book_categories`, `tags`, and `book_tags`
- `book_authors`: `book_id` text references `books(id)` on delete cascade; `author_id` UUID references `authors(id)` on delete restrict; composite primary key (`book_id`, `author_id`). Add an index on (`author_id`, `book_id`).
- `book_categories`: `book_id` text references `books(id)` on delete cascade; `category_id` UUID references `categories(id)` on delete restrict; composite primary key (`book_id`, `category_id`). Add an index on (`category_id`, `book_id`).
- `tags`: UUID primary key, `name` text not null unique.
- `book_tags`: `book_id` text references `books(id)` on delete cascade; `tag_id` UUID references `tags(id)` on delete restrict; composite primary key (`book_id`, `tag_id`).
- Index `book_tags(tag_id, book_id)` for reverse tag lookup.

### `chat_sessions`
- `id`: UUID primary key, internal only.
- `session_token_hash`: bytea not null unique. Hash a cryptographically random 256-bit opaque guest token with SHA-256 in the application; store only the hash and never log or persist the raw token. Browser clients receive it through an HttpOnly, SameSite=Lax cookie (Secure in production); non-browser clients may use an Authorization bearer header. Do not expose the internal UUID as a bearer credential.
- `user_id`: UUID nullable, reserved for the future authentication milestone. Add its foreign key when the users table and identity lifecycle are defined.
- `created_at`, `updated_at`: timestamptz, not null.
- Index the unique token hash for constant-time session lookup. Compare hashes using a constant-time comparison where comparison occurs in application code.
- Optional `title` is deferred until the product defines session naming.

### `chat_messages`
- `id`: bigint generated identity primary key.
- `session_id`: UUID not null references `chat_sessions(id)` on delete cascade.
- `role`: text not null, check in ('user', 'assistant') for the current API.
- `content`: text not null, check length(trim(content)) > 0.
- `created_at`: timestamptz not null.
- Index `chat_messages(session_id, id)` to load a session in deterministic insertion order. Do not rely on timestamp ordering alone.

## Deferred entities (not in the initial migration)

- `users`: define only with the authentication design, including normalized phone/email identity, verification lifecycle, status, and credential handling.
- `inventory`: define stock units, location/warehouse model, available vs reserved quantities, and concurrency rules before implementation.
- `carts` / `cart_items`: define guest vs user ownership, expiry, quantity constraints, and price snapshot behaviour.
- `orders` / `order_items`: define payment state, fulfilment state, address snapshots, currency/price snapshots, cancellation/refund, and idempotency before implementation.
- Inventory reservation and order placement must use transactions and appropriate row locking or conditional updates; never rely on a read-then-write quantity check in application code.

## API compatibility and query notes

- Keep current routes and response envelopes stable while replacing the JSON source with repository functions.
- Preserve book IDs as strings. Preserve existing `price` semantics during a compatibility transition; introduce an explicit `priceAmount`/unit contract deliberately rather than silently changing the API.
- Category filtering should join/filter on category identity or slug. Search should cover title, author name, and tag name. Add indexes based on measured query plans; for larger Persian text search, evaluate PostgreSQL trigram/full-text capabilities with language-aware normalization before choosing a search strategy.
- The current endpoint returns all matching books. Pagination is a separate API contract change and should be introduced with explicit defaults/limits.
- Chat history reads query `chat_messages` by the session resolved from the bearer-token hash and order by `id`. The token hash is the guest ownership mechanism until authenticated identity is introduced. Session deletion is scoped by token hash.

## Transactions and consistency

- Creating a chat turn: begin transaction; create session if absent; append user message; append assistant reply; update session `updated_at`; commit. Return only after commit. A failed assistant generation/write must not leave a half-turn unless the product explicitly chooses to persist failed/pending turns.
- Catalogue seed: run only through the explicit `npm run seed:catalogue` command. It uses deterministic UUIDv5 IDs, one transaction, and insert-only conflict handling; it never runs automatically at server startup or overwrites operator-managed values.
- Future checkout: one transaction must validate/reserve inventory and create order/order items. Use row locks or atomic conditional updates, unique idempotency keys, and immutable item price snapshots.

## Migration and deployment approach

- Use `node-pg-migrate` with checked-in, ordered SQL migrations and a migration metadata table. Run migrations as a release/deploy step, not independently in every web process at startup.
- Use `pg` (node-postgres), parameterized queries, a bounded pool, explicit connection timeout/SSL configuration, and graceful pool shutdown.
- Keep local PostgreSQL in an optional Compose profile/service for development and tests. Do not add a production database container to the current single-service Compose file as if it were durable hosting.
- Production provider remains undecided. Evaluate region/latency, app-to-database network path, connection limits/pooling, TLS, storage limits, backup retention, point-in-time recovery, restore process, data residency, support/SLA, and total monthly cost before selection.
- Require automated backups appropriate to the eventual recovery point and recovery time objectives, plus periodic encrypted off-provider logical exports and restore drills. A backup that has never been restored is not a verified recovery plan.
- Keep `DATABASE_URL` and TLS credentials in deployment secrets; never commit them. Do not log connection strings or message content unnecessarily.

## Open questions before implementation

## Approved design decisions (2026-12-27)

These decisions are approved by the project owner and supersede the earlier open questions:

1. **Currency:** integer Toman is the canonical price unit for the current product. Rial conversion and multi-currency are out of scope until a concrete requirement exists. Keep the unit explicit in API documentation and derive display formatting.
2. **Authorship and classification:** books may have multiple authors and multiple categories. Use `book_authors` and `book_categories` many-to-many join tables. Existing fixture records remain one author/category each during seed.
3. **Chat retention and deletion:** retain guest chat until the guest explicitly deletes the session or a future documented retention policy is adopted. The schema must support session deletion with cascading message deletion. Defer export until authenticated identity and a reliable data-export workflow exist. No arbitrary automatic expiry is introduced in this milestone.
4. **Guest sessions and security:** guest chat is supported. Generate a cryptographically secure 256-bit opaque bearer token, store only its SHA-256 hash, and never use a guessable/internal UUID as authorization. Browser clients receive the credential through an HttpOnly cookie; API clients may use the Bearer header. Treat possession of the token as access to that guest session; do not log it. Add rate limiting and deletion scoped by token hash. Session ownership must be reworked when authentication is introduced.
5. **Commerce scope:** inventory, carts, checkout, orders, payments, and stock reservation are explicitly excluded from Sprint 2. Do not create speculative commerce tables.
6. **Hosting:** keep PostgreSQL provider-neutral. Use environment-based connection configuration for local development and CI. Do not provision or select a production provider until region, traffic, budget, backup, data-residency, and RPO/RTO requirements are known.

## Implementation status

The six business/design decisions above are approved. The core PostgreSQL schema is implemented in PR #11 with reversible migration and CI coverage for up/down/re-apply. The six-book seed is implemented in PR #12 as a transactional, insert-only, idempotent command with deterministic UUIDv5 identifiers. Database-backed catalogue repositories and API compatibility are implemented in PR #13. Durable guest chat is implemented in PR #14, including hashed bearer tokens, atomic turn writes, session history/deletion, browser cookie integration, and rate limiting. PR #15 verifies history survives a backend process restart and that the same session can continue. Provider-neutral backup/restore requirements are documented in DATABASE_OPERATIONS.md; provider-specific automation and RPO/RTO remain open. Production provider selection and all commerce schemas remain deferred. Preserve existing API compatibility unless an intentional contract change is documented.

## Managed PostgreSQL hosting and cost snapshot (researched 2026-12-25)

These are public list-price examples, not provider selections or total application hosting estimates. Prices, quotas, regions, and features can change; re-check the provider's current terms before provisioning.

| Service | Public entry-level example | Operational implications |
|---|---|---|
| Neon | Free: $0/month, 100 compute-unit hours/project, 1 GB storage/project, 5 GB public transfer, scale-to-zero after 5 minutes, and 6-hour instant-restore history. Launch is usage-based: $0.106/CU-hour and $0.35/GB-month storage in the published plan table. | Attractive low-cost development option; scale-to-zero introduces cold-start latency, free limits and short recovery history are not a production SLA. Paid Launch adds a 7-day history window. See [Neon plans](https://neon.com/docs/introduction/plans). |
| Supabase | Free: $0/month with 500 MB database per project, no automatic backups, and projects pause after one week of inactivity. Pro is listed at $25/month and includes daily backups; PITR is an additional paid option. | Convenient integrated platform, but free-tier backup/pause limits are unsuitable for production data. See [Supabase pricing](https://supabase.com/pricing) and [free-plan backup policy](https://supabase.com/kb/faqs/platform/free-plan-backups). |
| Render Postgres | Public pricing lists a $6/month small paid instance (256 MB RAM) and larger tiers; paid databases support PITR, with a 3-day recovery window on Hobby workspaces and 7 days on Pro or higher. | Simple app/database co-location option, but the cheapest tier is constrained and workspace plan affects recovery retention. See [Render pricing](https://render.com/pricing) and [backup/recovery docs](https://render.com/docs/postgresql-backups). |

Operational cost must include database compute/storage/egress, application hosting, connection pooling, backups/PITR, monitoring/log retention, support/SLA, and operator time. Free tiers are appropriate for prototypes only where data loss, pause/cold-start, and quota limits are acceptable. For production, compare providers in the intended region and choose explicit RPO/RTO targets before selecting a tier.

PostgreSQL logical exports can be made with `pg_dump`; its consistent export does not block concurrent readers/writers, but PostgreSQL documentation cautions that `pg_dump` alone is generally not the right regular-backup strategy for production. Use managed PITR/automated backups where appropriate, plus encrypted off-provider exports and tested restore drills. See [PostgreSQL pg_dump documentation](https://www.postgresql.org/docs/current/app-pgdump.html).
