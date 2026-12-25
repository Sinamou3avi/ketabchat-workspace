# AI Handoff: KetabChat

## Current status
- Current sprint: Sprint 1 (foundation and CI).
- Sprint 0: completed; PR #1 merged.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (read-only reference; do not modify).
- PR #2: merged by squash; merge commit `357779e9f03aac6f86e6669356a33f6e2bcedccd`.
- PR #2 CI: [run #2](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292) passed on its exact PR head.
- PR #3: merged by squash; merge commit `a5e081744a2d125a0747b72b58d427652e556d9b`.
- PR #3 CI: [run #3](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782059419) passed; 13 tests passed and 0 failed.
- PR #4: merged by squash; merge commit `0fe6c03e84021c10a410b555f0d557c63bfb4294`.
- PR #4 CI: [run #4](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782317584) passed; 13 tests passed and the Docker image build succeeded.
- Current branch: `refactor/sprint-01-backend-modules`; extracting Express routes and middleware into focused modules.
- Do not modify the original repository.

## Verified source baseline
- Express 4 backend with static JSON catalogue.
- Vanilla JS single-page frontend.
- In-memory mock chat.
- No database, production authentication, or cart/checkout implementation.
- Potential XSS exposure exists where book fields are interpolated into `innerHTML` templates.

## Sprint roadmap
0. Repository migration, audit, docs, and working agreements (completed; PR #1 merged).
1. Repository hygiene, backend structure/configuration, local development setup, tests, and CI quality gates (in progress).
2. Persistence and backend core.
3. Authentication and authorization.
4. Catalogue, search, categories, and inventory APIs.
5. Frontend structure, responsive pages, and API integration.
6. Cart, checkout, and orders.
7. Admin workflows and assistant integration (scope to be refined).
8. Security, automated tests, performance, and accessibility hardening.
9. Production deployment, monitoring, and backups.

## Sprint 1 work and verification
- PR #2 established the Node test runner, baseline integration tests, and GitHub Actions. Its corrected workflow passed; PR #2 was merged.
- PR #3 added strict `PORT` validation, request validation, JSON API 404 handling, centralized error handling, and configuration/API tests. CI run #3 passed all 13 tests; PR #3 was merged.
- PR #4 added an optional Node 20 Alpine container, Compose local workflow, README instructions, and a Docker image build in CI. CI run #4 passed all 13 tests and the image build; PR #4 was merged.
- Docker is optional for local development only. Production hosting/orchestration remains undecided.
- CI dependency installation previously reported one moderate npm audit vulnerability. Investigate separately; do not apply broad forced dependency upgrades without review.
- Current branch separates Express app construction, book/category/chat routes, API 404 middleware, and centralized error middleware. A category endpoint regression test was added. This refactor has not yet been verified by GitHub Actions.

## Immediate next actions
1. Open a PR from `refactor/sprint-01-backend-modules` to `main` and inspect the backend tests and Docker image build.
2. Fix any CI failures and merge only after successful checks on the exact PR head.
3. Review remaining Sprint 1 hygiene, including the npm audit finding and frontend escaping/XSS risk.
4. Close Sprint 1 only when scope, docs, tests, and CI are complete; then prepare the Sprint 2 persistence design without prematurely choosing a database.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
