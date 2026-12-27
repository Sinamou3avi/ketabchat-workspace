# AI Handoff: KetabChat

## Current status
- Sprint 1 (foundation and CI): completed.
- Current sprint: Sprint 2 (persistence and backend core), in progress.
- Sprint 2 milestone: PostgreSQL schema proposal merged in PR #7; six business/design decisions approved by the project owner on 2026-12-27. Persistence implementation has NOT started.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (strictly read-only; never modify).
- Sprint 0 PR #1: merged.
- PR #2: merged; merge commit `357779e9f03aac6f86e6669356a33f6e2bcedccd`. CI run [51781836292](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292) passed with 4 tests.
- PR #3: merged; merge commit `a5e081744a2d125a0747b72b58d427652e556d9b`. CI run [51782059419](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782059419) passed with 13 tests.
- PR #4: merged; merge commit `0fe6c03e84021c10a410b555f0d557c63bfb4294`. CI run [51782317584](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782317584) passed with 13 tests and a successful Docker image build.
- PR #5: merged; merge commit `cb6dd8af6b5fb41e040fe7b62c69530b13f380bb`. CI run [51782557669](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782557669) passed with 14 tests and a successful Docker image build.
- PR #6: merged; merge commit `651c4a84c203c6a059da60e7c1c56d6be9b6db2c`. Sprint 1 closeout documentation.
- PR #7: merged on 2026-12-25. [PR #7](https://github.com/Sinamou3avi/ketabchat-workspace/pull/7), merge commit `b4dc3606c5709e1bfbc5a2ee51100daeeb47c538`. PR-head CI [run 51783265476](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783265476) passed on head `f4cdbfd0615786a7ce651066b38a575436273517`; Backend tests, dependency installation, test suite, and Docker image build all succeeded. Post-merge `main` CI [run 51783844637](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783844637) also passed on merge commit `b4dc3606c5709e1bfbc5a2ee51100daeeb47c538`, including the test and Docker build steps. PR #7 was documentation/design only; no persistence implementation was introduced.
- PR #8: merged on 2026-12-27. [PR #8](https://github.com/Sinamou3avi/ketabchat-workspace/pull/8), squash merge commit `29720a308a34eb3177d16cf638122b8e4ffc3be7`. Actions run [51784041432](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51784041432) passed; Backend tests job completed successfully, including dependency installation, test execution, and Docker image build. PR #8 was documentation-only.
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
- Approved schema is in `docs/engineering/DATABASE_SCHEMA.md`. It includes categories, authors, books, `book_authors`, `book_categories`, tags/`book_tags`, `chat_sessions`, and `chat_messages`. User identity is deferred; inventory, carts, checkout, orders, and payments are explicitly out of Sprint 2.
- Preserve book IDs as strings and existing API behaviour. Store integer Toman amounts; no multi-currency or implicit Rial conversion. Derive display formatting.
- Books have many-to-many authors and categories; seed existing records with their current single author/category associations.
- Guest chat uses a cryptographically random 256-bit opaque bearer token. Store only SHA-256 token hashes; never expose internal UUIDs as credentials or log raw tokens.
- Retain guest sessions until explicit deletion or a future approved policy; session deletion cascades to messages. Export is deferred until authenticated identity and export workflows exist.
- Each chat user/assistant exchange should be written atomically; messages ordered by generated ID.
- Keep PostgreSQL provider-neutral through environment configuration. Production provider/region/budget/RPO/RTO remain undecided.
- Inventory, carts, checkout, orders, payments, and stock reservation are out of Sprint 2.

## Current sprint documents
- `docs/sprints/SPRINT_02.md`
- `docs/sprints/ROADMAP.md`
- `docs/engineering/DATABASE_SCHEMA.md`
- `docs/knowledge/TECHNICAL_DECISIONS.md`

## Risks and unresolved design questions

- Production provider, region, budget, data residency, availability target, backup strategy, RPO/RTO remain undecided.
- Authentication and authenticated session ownership are deferred; guest token possession is the interim access mechanism.
- Inventory, stock reservation, carts, checkout, orders, and payments are future scope and require separate business rules.
- Frontend book values are interpolated into innerHTML; escaping/sanitization remains necessary before user-managed catalogue data.
- CORS policy remains broad and needs a deployment-aware policy.
- An initial npm audit reported one moderate vulnerability; run a fresh audit before targeted remediation.

## Next actions

1. Start PostgreSQL persistence foundation on a dedicated branch: add `pg` configuration and bounded pool, local PostgreSQL test workflow, and `node-pg-migrate` setup using the approved schema.
2. Implement migrations for authors/categories/books and join tables, tags, chat sessions/messages; preserve current string book IDs and API compatibility.
3. Add idempotent seed for the six existing catalogue records; no fabricated ISBN/SKU/media/inventory fields.
4. Implement catalogue repository reads and durable chat with secure guest tokens, session-scoped retrieval/deletion, and atomic user/assistant turn writes.
5. Add integration tests for migrations, seed idempotency, catalogue filtering/detail, chat isolation, deletion cascade, transaction rollback, and DB failure handling.
6. Keep production provider choice and commerce features deferred. Use dedicated branches, meaningful commits, PRs, and verified CI. Update handoff/sprint docs after each milestone.

## Mandatory continuation-prompt rule
- Every user-facing project progress report, milestone update, sprint closeout, and handoff MUST end with a ready-to-copy continuation prompt for the next ChatGPT session. This is mandatory even if the next step is waiting for user decisions or CI.
- Never assume the user will ask for the prompt. Include it proactively every time.
- The prompt must be specific to the actual repository, current sprint, current PR/branch/commit, verified status, outstanding decisions, and the single next execution sequence. It must tell the next session to read this file and the relevant sprint/design documents first.
- Keep the prompt in a clearly labelled, copyable fenced text block at the very end of the response. Do not put anything after it.
- Do not provide a generic prompt that loses project state. Update the prompt whenever the sprint, PR, branch, CI result, merge state, or next milestone changes.
- If the user asks for a continuation prompt directly, provide it in that same response and still follow this rule for future project progress responses.

## Current ready-to-copy continuation prompt

~~~text
Continue the KetabChat project.

Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).

Current sprint: Sprint 2, Persistence and Backend Core.
Current state: PostgreSQL schema and six business/design decisions approved on 2026-12-27. Persistence implementation has NOT started.
PR #7 merged: b4dc3606c5709e1bfbc5a2ee51100daeeb47c538. PR-head CI run 51783265476 and post-merge main CI run 51783844637 passed, including backend tests and Docker image build.
PR #8 merged: 29720a308a34eb3177d16cf638122b8e4ffc3be7. Actions run 51784041432 passed; Backend tests job, tests, and Docker image build succeeded.
Current documentation branch: docs/sprint-02-approved-decisions (verify latest PR/branch state before work).

First read:
- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/knowledge/TECHNICAL_DECISIONS.md

Approved decisions:
1. Canonical catalogue price is integer Toman. No multi-currency or implicit Rial conversion.
2. Books support many-to-many authors and categories via book_authors and book_categories. Seed current fixture with its existing single author/category associations.
3. Retain guest chat until explicit deletion or a future approved retention policy. Session deletion cascades to messages. Defer export until authenticated identity and export workflow exist.
4. Guest chat is supported. Generate a cryptographically random 256-bit opaque bearer token; store only SHA-256 hash; never use internal/guessable UUID as authorization. Do not log raw tokens. Add rate limiting and session-scoped deletion.
5. Inventory, stock reservation, carts, checkout, orders, and payments are OUT of Sprint 2.
6. Keep PostgreSQL provider-neutral through environment configuration. Production provider, region, budget, data residency, backup, RPO/RTO remain undecided.

Next execution sequence:
1. Create a dedicated implementation branch from current main.
2. Add pg configuration and bounded pool, local PostgreSQL test workflow, and node-pg-migrate setup for the approved schema.
3. Add ordered migrations and an idempotent seed for the six existing books.
4. Implement catalogue repositories preserving API contracts.
5. Implement durable guest chat with token hashing, session isolation/deletion, and atomic turn writes.
6. Add integration tests and verify GitHub Actions before each merge.
7. Update AI_HANDOFF.md, SPRINT_02.md, ROADMAP.md, and technical decisions with exact commit/CI evidence.

Rules:
- Never modify ketabchat-full.
- Make actual GitHub changes through dedicated branches, commits, PRs, and CI verification.
- Never claim tests, CI, merge, or deployment success without evidence.
- Do not add commerce features or choose a production provider without explicit future requirements.
- Every project progress report and handoff must end with a current ready-to-copy continuation prompt.
~~~

## Handoff rules
At every milestone and sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing. Always include the ready-to-copy next-session prompt at the end of every user-facing project progress response.

## Hosting and cost research snapshot
- Compared public entry-level PostgreSQL offerings on 2026-12-25: Neon Free $0 with 1 GB/project and 6-hour instant-restore history; Supabase Free $0 with 500 MB and no automatic backups (Pro listed at $25/month with daily backups); Render small paid Postgres listed at $6/month, with PITR recovery retention varying by workspace plan.
- These are indicative database-only prices, not an approved provider or complete application budget. Free-tier suspension, quotas, backups, and recovery limits must be considered. Revalidate terms and region before provisioning.
- Production recovery should combine provider-managed backups/PITR with encrypted off-provider exports and restore drills. PostgreSQL `pg_dump` provides consistent logical exports but is not sufficient as the only production backup strategy.
