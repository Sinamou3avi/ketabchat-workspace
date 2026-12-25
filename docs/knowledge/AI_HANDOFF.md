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
- PR #7: open, proposing the Sprint 2 PostgreSQL data model and design documentation. Branch: `docs/sprint-02-data-model`. Latest known head: `f4cdbfd0615786a7ce651066b38a575436273517`. Latest known CI run [51783265476](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783265476) was in progress at the last check; re-check before making any claim or merging.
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
1. Re-check PR #7 and Actions run #51783265476. Inspect failed jobs/logs if it failed; if still running, wait and re-check. Do not merge until required checks pass.
2. If checks pass, review and merge PR #7, then record the exact merge commit and verified CI evidence in the sprint docs and this handoff.
3. Obtain explicit answers/approval for the six schema/business questions in `docs/engineering/DATABASE_SCHEMA.md`.
4. Do not add database code or migrations before schema/business-rule approval.
5. After approval, implement PostgreSQL configuration, local test database, migrations, idempotent seed, catalogue repositories, and chat persistence in separate reviewable steps.
6. Keep original repository read-only and use dedicated branches, meaningful commits, PRs, and verified GitHub Actions.

## Mandatory continuation-prompt rule
- Every user-facing project progress report, milestone update, sprint closeout, and handoff MUST end with a ready-to-copy continuation prompt for the next ChatGPT session. This is mandatory even if the next step is waiting for user decisions or CI.
- Never assume the user will ask for the prompt. Include it proactively every time.
- The prompt must be specific to the actual repository, current sprint, current PR/branch/commit, verified status, outstanding decisions, and the single next execution sequence. It must tell the next session to read this file and the relevant sprint/design documents first.
- Keep the prompt in a clearly labelled, copyable fenced text block at the very end of the response. Do not put anything after it.
- Do not provide a generic prompt that loses project state. Update the prompt whenever the sprint, PR, branch, CI result, merge state, or next milestone changes.
- If the user asks for a continuation prompt directly, provide it in that same response and still follow this rule for future project progress responses.

## Current ready-to-copy continuation prompt
```text
Continue the KetabChat project.

Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).

Current sprint: Sprint 2, Persistence and Backend Core.
Current milestone: PostgreSQL schema proposal and data discovery are documented; persistence implementation has NOT started.
Current PR: #7, https://github.com/Sinamou3avi/ketabchat-workspace/pull/7
Branch: docs/sprint-02-data-model
Latest known branch head: f4cdbfd0615786a7ce651066b38a575436273517
Latest known Actions run: https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51783265476
Important: that Actions run was still in progress at the last recorded check. Verify its live status and job results before claiming success or merging.

First read:
- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/knowledge/TECHNICAL_DECISIONS.md

Next sequence:
1. Inspect PR #7, its latest head SHA, checks, and Actions run #51783265476. If pending, wait/re-check. If failed, inspect logs, fix on the same branch, commit, and verify the rerun. Do not merge with failing or pending required checks.
2. If all required checks pass, merge PR #7 and capture the exact merge commit and CI evidence.
3. Update sprint/roadmap/handoff documentation with verified merge and test evidence in a dedicated documentation change and PR.
4. Ask for explicit approval/answers to the schema questions in DATABASE_SCHEMA.md. Do not implement migrations or persistence until the schema/business rules are approved.
5. Continue Sprint 2 implementation only after approval, in small reviewable branches/commits/PRs with CI verification.

Project rules:
- Make real GitHub changes, not just suggested patches.
- Use dedicated branches, meaningful commits, PRs, and verify GitHub Actions before merging.
- Never claim a test, CI run, merge, or deployment succeeded without checking evidence.
- Update AI_HANDOFF.md and relevant sprint docs after every milestone.
- Every progress report and handoff must end with the next ready-to-copy continuation prompt.
- Keep ketabchat-full read-only.
```

## Handoff rules
At every milestone and sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing. Always include the ready-to-copy next-session prompt at the end of every user-facing project progress response.

## Hosting and cost research snapshot
- Compared public entry-level PostgreSQL offerings on 2026-12-25: Neon Free $0 with 1 GB/project and 6-hour instant-restore history; Supabase Free $0 with 500 MB and no automatic backups (Pro listed at $25/month with daily backups); Render small paid Postgres listed at $6/month, with PITR recovery retention varying by workspace plan.
- These are indicative database-only prices, not an approved provider or complete application budget. Free-tier suspension, quotas, backups, and recovery limits must be considered. Revalidate terms and region before provisioning.
- Production recovery should combine provider-managed backups/PITR with encrypted off-provider exports and restore drills. PostgreSQL `pg_dump` provides consistent logical exports but is not sufficient as the only production backup strategy.
