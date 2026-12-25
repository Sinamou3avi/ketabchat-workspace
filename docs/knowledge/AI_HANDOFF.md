# AI Handoff: KetabChat

## Current status
- Sprint 1 (foundation and CI): completed.
- Current sprint: Sprint 2 (persistence and backend core), in progress.
- Sprint 2 milestone: source/data discovery complete; PostgreSQL recommendation and schema proposal documented; awaiting design review. No persistence implementation exists yet.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (strictly read-only; never modify).
- Sprint 0 PR #1: merged.
- PR #2: merged; merge commit `357779e9f03aac6f86e6669356a33f6e2bcedccd`. CI run [51781836292](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292) passed with 4 tests.
- PR #3: merged; merge commit `a5e081744a2d125a0747b72b58d427652e556d9b`. CI run [51782059419](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782059419) passed with 13 tests.
- PR #4: merged; merge commit `0fe6c03e84021c10a410b555f0d557c63bfb4294`. CI run [51782317584](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782317584) passed with 13 tests and a successful Docker image build.
- PR #5: merged; merge commit `cb6dd8af6b5fb41e040fe7b62c69530b13f380bb`. CI run [51782557669](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782557669) passed with 14 tests and a successful Docker image build.
- PR #6: merged; merge commit `651c4a84c203c6a059da60e7c1c56d6be9b6db2c`. Sprint 1 closeout documentation.
- The original `ketabchat-full` repository has not been modified.

## Verified architecture and data model
- Express 4 backend with static JSON catalogue and vanilla JS single-page frontend.
- `GET /api/books`: in-memory category and substring filtering over title, author, and tags; `GET /api/books/:id`: string ID lookup; `GET /api/categories`: distinct category names derived from JSON.
- `POST /api/chat`: accepts message and optional caller-provided session ID; creates UUID when absent; appends user and assistant messages to a module-level object; returns complete history.
- `GET /api/chat/:sessionId`: returns process-local history or empty array. Chat data is lost on restart and not shared across processes.
- Browser stores only `ketabchat_session` in localStorage. It does not reload message history on page initialization.
- Catalogue fixture currently has six records with string IDs, title, one author, integer Toman price, preformatted price string, one category, pages, publisher, language, description, UI cover/background colours, and tags.
- Login is a mock alert; there is no real users/authentication. Add-to-cart UI is inert; no cart, checkout, order, inventory, or stock data/API exists.
- Existing Dockerfile and Compose service are a local development path only. Production hosting is undecided.

## Sprint 2 design decisions
- Target database engine: PostgreSQL.
- Node access: `pg` (node-postgres), parameterized SQL, bounded connection pool.
- Migration approach: `node-pg-migrate`, versioned migrations run as a release/deploy step.
- No ORM selected.
- Production provider, region, plan, SLA, budget, RPO/RTO remain undecided.
- Proposed schema is in `docs/engineering/DATABASE_SCHEMA.md`. It includes categories, authors, books, tags/book_tags, chat_sessions, and chat_messages. Users, inventory, carts, and orders are explicitly deferred.
- Preserve book IDs as strings and existing API behaviour. Store price as integer Toman amount; derive display formatting.
- Each chat user/assistant exchange should be written atomically; messages ordered by generated ID.

## Current sprint documents
- `docs/sprints/SPRINT_02.md`
- `docs/sprints/ROADMAP.md`
- `docs/engineering/DATABASE_SCHEMA.md`
- `docs/knowledge/TECHNICAL_DECISIONS.md`

## Risks and unresolved design questions
- Confirm Toman as canonical price unit vs Rial and whether multi-currency is needed.
- Confirm one author and one category per book.
- Define chat retention/deletion/export and guest-session authorization.
- Define inventory locations, stock reservation, and order/payment lifecycle before future commerce schema.
- Choose provider only after region, traffic, availability, backup/recovery, and cost requirements are known.
- Frontend book values are interpolated into innerHTML; escaping/sanitization remains necessary before user-managed catalogue data.
- CORS policy remains broad and needs a deployment-aware policy.
- An initial npm audit reported one moderate vulnerability; run a fresh audit before targeted remediation.

## Next actions
1. Review the schema proposal and answer the six open questions in `docs/engineering/DATABASE_SCHEMA.md`.
2. Do not add database code or migrations before schema/business-rule approval.
3. After approval, implement PostgreSQL configuration, local test database, migrations, idempotent seed, catalogue repositories, and chat persistence in separate reviewable steps.
4. Keep original repository read-only and use dedicated branches, meaningful commits, PRs, and verified GitHub Actions.

## Handoff rules
At every milestone and sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing.

## Hosting and cost research snapshot
- Compared public entry-level PostgreSQL offerings on 2026-12-25: Neon Free $0 with 1 GB/project and 6-hour instant-restore history; Supabase Free $0 with 500 MB and no automatic backups (Pro listed at $25/month with daily backups); Render small paid Postgres listed at $6/month, with PITR recovery retention varying by workspace plan.
- These are indicative database-only prices, not an approved provider or complete application budget. Free-tier suspension, quotas, backups, and recovery limits must be considered. Revalidate terms and region before provisioning.
- Production recovery should combine provider-managed backups/PITR with encrypted off-provider exports and restore drills. PostgreSQL `pg_dump` provides consistent logical exports but is not sufficient as the only production backup strategy.
