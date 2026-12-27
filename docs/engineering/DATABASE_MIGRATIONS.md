# Database migration operations

The executable migration directory is `backend/migrations/`. Keep that directory limited to migration modules. The node-pg-migrate runner loads files from the configured directory as migrations, so documentation files must live outside it.

## Commands

From `backend/`:

- `npm run migrate:up` applies pending migrations.
- `npm run migrate:down` rolls back the latest migration.

Set `DATABASE_URL` before running either command. Use a provider-issued PostgreSQL URL with the required TLS parameters when the database provider requires TLS.

Migrations are an explicit release/deployment step. The web server must not run migrations at startup. Keep migrations reversible where practical and review schema changes against `DATABASE_SCHEMA.md`.

The core relational schema migration creates authors, categories, books, their join tables, tags, chat sessions, and chat messages. The six-book catalogue seed remains a separate follow-up milestone. CI exercises migration up, down, and re-apply against PostgreSQL.
