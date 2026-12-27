# Database migrations

This directory contains ordered node-pg-migrate migrations.

- Run pending migrations with `npm run migrate:up` from `backend/`.
- Roll back the latest migration with `npm run migrate:down`.
- Set `DATABASE_URL` in the environment before running either command.
- Migrations are an explicit release/deployment step. The web server must not run migrations at startup.
- Keep migrations reversible where practical and review schema changes against `docs/engineering/DATABASE_SCHEMA.md`.

The first schema migration and idempotent catalogue seed are intentionally separate follow-up work after this connection/migration-tooling foundation.
