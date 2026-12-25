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
- Current branch: `feat/sprint-01-dev-environment`; optional Docker local-development setup and CI image-build verification are in progress.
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
- CI dependency installation previously reported one moderate npm audit vulnerability. Investigate separately; do not apply broad forced dependency upgrades without review.
- Current branch adds optional Docker local development, setup documentation, and a Docker image build step in CI. Its PR/CI status is not yet verified.

## Immediate next actions
1. Open a PR from `feat/sprint-01-dev-environment` to `main` and inspect backend tests and Docker image build.
2. Fix any CI failures and merge only after successful checks on the exact PR head.
3. Evaluate backend modularization and review remaining Sprint 1 scope.
4. Address frontend escaping/XSS risk before accepting user-managed catalogue content.
5. At Sprint 1 completion, update all sprint docs with exact commits, PRs, CI results, changed paths, and unresolved risks.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
