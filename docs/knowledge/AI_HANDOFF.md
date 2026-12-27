# AI Handoff: KetabChat

## Current status
- Sprint 1 (foundation and CI): completed.
- Current sprint: Sprint 2 (persistence and backend core), in progress.
- Sprint 2 milestone: PostgreSQL schema and six business/design decisions approved; PR #9 and PR #10 are merged. PR #10 established the PostgreSQL foundation; post-merge CI passed. PR #11 merged with passing PR-head and post-merge CI. The core schema migration is on main. PR #13 is merged with passing PR-head and post-merge CI. Database-backed catalogue reads are now on main. PR #14 is open on `feat/durable-guest-chat`. Initial implementation head `9814a18877b34151dfda4ed4e4e6758c8dfa4333` passed Actions run `52088055889`, including PostgreSQL chat persistence/isolation/deletion/rollback tests, rate-limit tests, existing backend tests, and Docker image build. A documentation follow-up has since updated the branch and requires latest-head CI verification.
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
- PR #9: merged on 2026-12-27. [PR #9](https://github.com/Sinamou3avi/ketabchat-workspace/pull/9), squash merge commit `859f8fd1600bbd4434f4fc9ce2af295f9cdccad2`. PR-head Actions run [52084011508](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52084011508) passed (dependency installation, backend tests, Docker image build). Post-merge `main` Actions run [52084219147](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52084219147) also passed on the merge commit, including backend tests and Docker image build. PR #9 records the six approved decisions and updates schema/design documentation.
- PR #10: merged on 2026-12-27. [PR #10](https://github.com/Sinamou3avi/ketabchat-workspace/pull/10), squash merge commit `d3523f256670f1fb3b7c42bba6f34657084e9663`. Latest PR-head Actions [run 52085118858](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085118858) passed on `246ddf069f162db70151c62062893b48b0760b1b`; post-merge `main` Actions [run 52085216214](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085216214) passed on the merge commit. Both verified PostgreSQL service startup, `npm ci`, migration CLI availability, backend tests including live PostgreSQL connectivity, and Docker image build. PR #10 adds the PostgreSQL driver/configuration, bounded pool, local test service, and migration tooling; it does not add schema or seed data.
- PR #11: merged on 2026-12-27. [PR #11](https://github.com/Sinamou3avi/ketabchat-workspace/pull/11), squash merge commit `e3c860252520b944796f9b797028736b306e32bc`. PR-head Actions [run 52085711124](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085711124) passed on `1c1c9f6ac2d39e19c298703f3b184b5c9ed5e096`; post-merge `main` Actions [run 52085825031](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085825031) passed on the merge commit. Both verified clean installation, migration CLI, PostgreSQL migration up/down/re-apply, backend tests, and Docker image build. PR #11 creates the approved core schema only; it does not seed catalogue data.
- PR #12: merged on 2026-12-27. [PR #12](https://github.com/Sinamou3avi/ketabchat-workspace/pull/12), squash merge commit `4be74353e5df18bfd82caa2e330d2b68e27cd14a`. Latest PR-head Actions [run 52086365298](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086365298) passed on `722a8f2b8d769d186ea2213bd5f9cc4350891eb7`; post-merge `main` Actions [run 52086481097](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086481097) passed on the merge commit. Both verified migration up/down/re-apply, seed twice, exact row counts, operator-value preservation, backend tests, and Docker image build. PR #12 adds the explicit transactional six-book insert-only seed.
- PR #13: merged on 2026-12-27. [PR #13](https://github.com/Sinamou3avi/ketabchat-workspace/pull/13), squash merge commit `076213a5e4d5bc3b1144cb53244f550e62a40432`. Latest PR-head Actions [run 52087046731](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52087046731) passed on `6e4332a81966eb6ede7cabe68f80d0613e21f650`; post-merge `main` Actions [run 52087147058](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52087147058) passed on the merge commit. Both verified migration/seed setup, PostgreSQL-backed book/category routes, legacy API compatibility, backend tests, and Docker image build.
- PR #14: open. [PR #14](https://github.com/Sinamou3avi/ketabchat-workspace/pull/14), branch `feat/durable-guest-chat`. Initial implementation head `9814a18877b34151dfda4ed4e4e6758c8dfa4333` passed Actions [run 52088055889](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52088055889), including PostgreSQL chat persistence, token hashing, session isolation/deletion, transaction rollback, rate-limit tests, backend tests, and Docker build. Documentation follow-ups were added afterward and must pass CI on the latest head before merge.
- PR #13: open. [PR #13](https://github.com/Sinamou3avi/ketabchat-workspace/pull/13), branch `feat/catalogue-repositories`. Initial implementation head `a5f74b731c290b8dfae45bdb8abe308bbb8516f6` passed Actions [run 52086871195](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086871195), including migration/seed setup, database-backed book/category API tests, legacy response compatibility, existing tests, and Docker image build. Follow-up documentation commits were added afterward and must pass CI on the latest head before merge.
- PR #12: open. [PR #12](https://github.com/Sinamou3avi/ketabchat-workspace/pull/12), branch `feat/catalogue-seed`. Initial code head `8ed3958f27c04d1ff722969afefb56779df3f605` passed Actions [run 52086218171](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52086218171), including migration up/down/re-apply, six-book seed twice, exact row counts, operator-value preservation, backend tests, and Docker image build. Follow-up documentation commits were added to this PR and need a fresh CI pass on the latest head before merge.
- PR #11: open. [PR #11](https://github.com/Sinamou3avi/ketabchat-workspace/pull/11), branch `feat/postgres-schema-migrations`. Initial Actions run [52085571658](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52085571658) failed at the migration integration test because node-pg-migrate attempted to load `backend/migrations/README.md` as a migration module. The SQL migration was not reached. The fix moves migration documentation to `docs/engineering/DATABASE_MIGRATIONS.md`; latest-head CI must verify the fix before merge.
- PR #10: open. [PR #10](https://github.com/Sinamou3avi/ketabchat-workspace/pull/10), branch `feat/postgres-foundation`. Initial implementation head `33d63295e5983b37f115c77219a3fd5c3b91f9d8` passed Actions run [52084878441](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/52084878441): PostgreSQL service startup, `npm ci`, migration CLI verification, backend tests including live `SELECT 1`, and Docker image build all succeeded. Follow-up documentation commits were added to this PR and must pass CI on the latest head before merge.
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

1. Verify the latest head and Actions for open PR #12. Confirm clean install, migration up/down/re-apply, seed idempotency, exact row counts, operator-value preservation, existing tests, and Docker build all pass before merging.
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

Merged milestones:
- PR #9 merge commit: 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2. PR-head CI 52084011508 and post-merge CI 52084219147 passed.
- PR #10 merge commit: d3523f256670f1fb3b7c42bba6f34657084e9663. PR-head CI 52085118858 and post-merge CI 52085216214 passed.
- PR #11 merge commit: e3c860252520b944796f9b797028736b306e32bc. PR-head CI 52085711124 and post-merge CI 52085825031 passed.
- PR #12 merge commit: 4be74353e5df18bfd82caa2e330d2b68e27cd14a. PR-head CI 52086365298 and post-merge CI 52086481097 passed.
- PR #13 merge commit: 076213a5e4d5bc3b1144cb53244f550e62a40432. PR-head CI 52087046731 and post-merge CI 52087147058 passed.

Current implementation PR: https://github.com/Sinamou3avi/ketabchat-workspace/pull/14
Branch: feat/durable-guest-chat
Base: 076213a5e4d5bc3b1144cb53244f550e62a40432
Initial implementation head 9814a18877b34151dfda4ed4e4e6758c8dfa4333 passed Actions run 52088055889. It verified PostgreSQL chat persistence, token hashing, session isolation/deletion, transaction rollback, rate-limit tests, backend tests, and Docker image build.
Documentation follow-ups were added after that passing code head. Verify the live PR head and latest CI run before merge.

First read:
- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/engineering/DATABASE_MIGRATIONS.md
- docs/knowledge/TECHNICAL_DECISIONS.md

Approved decisions:
1. Integer Toman is canonical; no multi-currency or implicit Rial conversion.
2. Books support many-to-many authors and categories.
3. Guest chat persists until explicit deletion or a future approved retention policy; session deletion cascades to messages; export is deferred until authenticated identity/export workflow.
4. Guest sessions use cryptographically random 256-bit bearer tokens; only SHA-256 hashes are stored; internal UUIDs are never credentials; do not log raw tokens.
5. Inventory, carts, checkout, orders, payments, and stock reservation are excluded from Sprint 2.
6. PostgreSQL remains provider-neutral; production provider, region, budget, RPO/RTO remain undecided.

Next sequence:
1. Inspect the complete PR #14 diff, especially cookie attributes, token validation, raw-token handling, transaction boundaries, session locking, deletion, and rate limiting.
2. Verify GitHub Actions on the latest PR #14 head. Require migration/seed setup, chat persistence/isolation/deletion/rollback tests, rate-limit tests, backend tests, and Docker image build to pass.
3. Do not merge PR #14 until all required checks pass on the latest head.
4. Update AI_HANDOFF.md, SPRINT_02.md, ROADMAP.md, DATABASE_SCHEMA.md, and technical decisions with exact merge and CI evidence.
5. Review Sprint 2 completion and define the next sprint only after the persistence milestones are verified.

Project rules:
- Never modify ketabchat-full.
- Make real GitHub changes through dedicated branches, commits, PRs, and CI verification.
- Never claim unverified test, CI, merge, or deployment success.
- Do not select a production provider or add commerce features without approved requirements.
- Every project progress report must end with a current ready-to-copy continuation prompt.
~~~

## Handoff rules
At every milestone and sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing. Always include the ready-to-copy next-session prompt at the end of every user-facing project progress response.

## Hosting and cost research snapshot
- Compared public entry-level PostgreSQL offerings on 2026-12-25: Neon Free $0 with 1 GB/project and 6-hour instant-restore history; Supabase Free $0 with 500 MB and no automatic backups (Pro listed at $25/month with daily backups); Render small paid Postgres listed at $6/month, with PITR recovery retention varying by workspace plan.
- These are indicative database-only prices, not an approved provider or complete application budget. Free-tier suspension, quotas, backups, and recovery limits must be considered. Revalidate terms and region before provisioning.
- Production recovery should combine provider-managed backups/PITR with encrypted off-provider exports and restore drills. PostgreSQL `pg_dump` provides consistent logical exports but is not sufficient as the only production backup strategy.
