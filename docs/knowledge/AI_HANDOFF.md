# AI Handoff: KetabChat

## Current status
- Sprint 1 (foundation and CI): completed.
- Next sprint: Sprint 2 (persistence and backend core), not yet started.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (read-only reference; do not modify).
- Sprint 0 PR #1: merged.
- PR #2: merged; merge commit `357779e9f03aac6f86e6669356a33f6e2bcedccd`. CI run [51781836292](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292) passed with 4 tests.
- PR #3: merged; merge commit `a5e081744a2d125a0747b72b58d427652e556d9b`. CI run [51782059419](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782059419) passed with 13 tests.
- PR #4: merged; merge commit `0fe6c03e84021c10a410b555f0d557c63bfb4294`. CI run [51782317584](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782317584) passed with 13 tests and a successful Docker image build.
- PR #5: merged; merge commit `cb6dd8af6b5fb41e040fe7b62c69530b13f380bb`. CI run [51782557669](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782557669) passed with 14 tests and a successful Docker image build.
- The original `ketabchat-full` repository has not been modified.

## Verified architecture
- Express 4 backend with static JSON catalogue.
- Vanilla JS single-page frontend.
- Backend is separated into server bootstrap, Express app composition, route modules, and middleware.
- Runtime PORT validation, request validation, JSON API 404 responses, and centralized JSON error handling are in place.
- Optional Docker Compose workflow exists for local development only. Production hosting/orchestration is not selected.
- Chat history remains in memory; no database or durable persistence exists.

## Sprint roadmap
0. Repository migration, audit, docs, and working agreements (completed; PR #1 merged).
1. Repository hygiene, backend structure/configuration, local development setup, tests, and CI quality gates (completed; PRs #2-#5 merged).
2. Persistence and backend core (next; planned, not started).
3. Authentication and authorization.
4. Catalogue, search, categories, and inventory APIs.
5. Frontend structure, responsive pages, and API integration.
6. Cart, checkout, and orders.
7. Admin workflows and assistant integration (scope to be refined).
8. Security, automated tests, performance, and accessibility hardening.
9. Production deployment, monitoring, and backups.

## Sprint 1 completion
- Established Node's built-in test runner and integration tests.
- Added GitHub Actions for backend tests and Docker image build.
- Corrected the initial search test fixture mismatch.
- Added strict PORT configuration validation.
- Added validation for catalogue search parameters and chat message/session input.
- Added JSON API 404 handling and centralized error middleware.
- Added optional Node 20 Alpine Docker image, Compose workflow, and native/Docker setup instructions.
- Split Express app composition, book/category/chat routes, API 404 middleware, and error middleware into focused modules.
- All PRs #2-#5 were merged only after successful CI for the exact PR head.

## Open risks and deferred work
- An initial `npm ci` log reported one moderate npm audit vulnerability. Identify the affected package with a fresh `npm audit` before applying a targeted upgrade; no forced upgrade has been applied.
- Frontend templates interpolate book fields into `innerHTML`; fix escaping before accepting user-managed catalogue content.
- CORS remains broadly configured and needs a deployment-aware policy.
- Chat history is process-local and is lost on restart. Sprint 2 should design durable persistence, but do not select a database before reviewing data and deployment requirements.

## Next actions for Sprint 2
1. Inspect current data shapes and all persistence needs: books, users, chat sessions/messages, orders, and inventory.
2. Record requirements and compare PostgreSQL with simpler alternatives against relationships, querying, transactions, hosting, backups, and operational cost.
3. Propose schema and migration strategy in a separate design PR before wiring persistence into routes.
4. Keep the original repository read-only and preserve the branch/PR/CI workflow.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
