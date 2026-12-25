# Proposed Database Schema

**Status: design proposal, not implemented.** This document records the proposed PostgreSQL model for review before persistence code or migrations are added.

## Discovery findings

- `backend/data/books.json` is the canonical six-book catalogue fixture. Each record has a string ID, title, one author, integer `price` in Toman, a preformatted `priceFormatted` string, one category, page count, publisher, language, description, two presentation colours, and a string-array of tags.
- `GET /api/books` filters in memory by exact category and substring match across title, author, and tags. `GET /api/books/:id` looks up the string ID. `GET /api/categories` derives distinct categories from the same JSON file.
- `POST /api/chat` accepts a non-empty message and optional caller-supplied session ID. It creates a UUID when absent, appends a user message and assistant reply with ISO timestamps, and returns the complete history.
- `GET /api/chat/:sessionId` returns the process-local array or an empty array. Data disappears on restart and is not shared across instances. The frontend stores only the session ID in `localStorage`; it does not restore/render history on page load.
- Login is a simulated alert. There is no authenticated user, cart persistence, checkout, order, or stock/inventory API. The “add to cart” button is currently presentation-only.
- The six fixture records contain no ISBN, SKU, stock quantity, image URL, discount, tax, or fulfilment information. Those values must not be fabricated during seeding.

## Proposed entity relationships

- One category has many books; each book has one category for compatibility with the current data.
- One author has many books; each book has one author for compatibility with the current data. Revisit this if co-authored/edited works become a requirement.
- Books and tags are many-to-many through `book_tags`.
- One chat session has many ordered messages.
- A chat session may later belong to a user. Until authentication exists, `user_id` is nullable and no user table is required for the initial persistence milestone.
- Inventory is a separate one-to-one/one-to-many-by-location concern, not inferred from the current catalogue. Orders, order items, carts, and cart items are future entities, not part of the initial migration.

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
- `author_id`: UUID, not null, references `authors(id)`.
- `category_id`: UUID, not null, references `categories(id)`.
- `price_amount`: bigint, not null, check >= 0. Unit is Toman for the migrated fixture data; do not silently interpret these values as Rial.
- `publisher`, `language`, `description`: text, nullable only where source data is absent.
- `page_count`: integer, check > 0 when present.
- `cover_color`, `background_color`: text, nullable legacy presentation attributes retained to avoid breaking the current UI. Replace with managed image metadata only in a separately scoped change.
- `created_at`, `updated_at`: timestamptz, not null.
- Do not persist `priceFormatted`; derive localized formatting from `price_amount` and the explicit Toman unit at the API boundary.

### `tags` and `book_tags`
- `tags`: UUID primary key, `name` text not null unique.
- `book_tags`: `book_id` text references `books(id)` on delete cascade; `tag_id` UUID references `tags(id)` on delete restrict; composite primary key (`book_id`, `tag_id`).
- Index `book_tags(tag_id, book_id)` for reverse tag lookup.

### `chat_sessions`
- `id`: UUID primary key. Preserve UUID session IDs returned by the existing API.
- `user_id`: UUID nullable, reserved for the future authentication milestone. Add its foreign key when the users table and identity lifecycle are defined.
- `created_at`, `updated_at`: timestamptz, not null.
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
- Chat history reads should query `chat_messages` by `session_id` ordered by `id`. Enforce session ownership after authentication is introduced; until then the existing session-ID-only API remains a prototype security limitation.

## Transactions and consistency

- Creating a chat turn: begin transaction; create session if absent; append user message; append assistant reply; update session `updated_at`; commit. Return only after commit. A failed assistant generation/write must not leave a half-turn unless the product explicitly chooses to persist failed/pending turns.
- Catalogue seed: run as a migration or idempotent seed with stable IDs and conflict handling. Do not overwrite operator-managed catalogue values on every application startup.
- Future checkout: one transaction must validate/reserve inventory and create order/order items. Use row locks or atomic conditional updates, unique idempotency keys, and immutable item price snapshots.

## Migration and deployment approach

- Use `node-pg-migrate` with checked-in, ordered SQL migrations and a migration metadata table. Run migrations as a release/deploy step, not independently in every web process at startup.
- Use `pg` (node-postgres), parameterized queries, a bounded pool, explicit connection timeout/SSL configuration, and graceful pool shutdown.
- Keep local PostgreSQL in an optional Compose profile/service for development and tests. Do not add a production database container to the current single-service Compose file as if it were durable hosting.
- Production provider remains undecided. Evaluate region/latency, app-to-database network path, connection limits/pooling, TLS, storage limits, backup retention, point-in-time recovery, restore process, data residency, support/SLA, and total monthly cost before selection.
- Require automated backups appropriate to the eventual recovery point and recovery time objectives, plus periodic encrypted off-provider logical exports and restore drills. A backup that has never been restored is not a verified recovery plan.
- Keep `DATABASE_URL` and TLS credentials in deployment secrets; never commit them. Do not log connection strings or message content unnecessarily.

## Open questions before implementation

1. Confirm that Toman is the canonical commercial price unit and whether a future multi-currency requirement exists.
2. Confirm whether each book has exactly one author and one category for the foreseeable product scope.
3. Define retention/deletion expectations for chat sessions and messages, including user deletion/export requirements.
4. Define whether guest sessions are intentionally supported and how session IDs are protected from enumeration or unauthorized access.
5. Define inventory locations, stock source of truth, and order/payment lifecycle before adding commerce tables.
6. Select a production provider and budget only after deployment region, expected traffic, uptime, backup, and recovery requirements are known.

## Review gate

No persistence implementation or migration should begin until the proposed schema and the open business rules above have been reviewed. This proposal is deliberately narrower than the eventual bookstore domain.
