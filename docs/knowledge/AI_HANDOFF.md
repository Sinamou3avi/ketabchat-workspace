# AI Handoff: KetabChat

## Current status
- Current sprint: Sprint 1 (foundation and CI).
- Sprint 0: completed; PR #1 merged.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (read-only reference; do not modify).
- PR #2: merged successfully by squash; merge commit `357779e9f03aac6f86e6669356a33f6e2bcedccd`.
- PR #2 CI: [run #2](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292) completed successfully for head `d1a7ff9b065d596fe38fa977fea5753c5e37a06f`.
- Current working branch: `feat/sprint-01-config-validation`; configuration/error-handling milestone is being prepared for review.
- Do not modify the original repository.

## Verified source baseline
- Express 4 backend with static JSON catalogue.
- Vanilla JS single-page frontend.
- In-memory mock chat.
- No database, production auth, cart/checkout implementation.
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
- PR #2 added Node's built-in test runner, four integration tests, and GitHub Actions backend CI.
- Initial CI run #1 failed because the search test queried a title absent from the sample catalogue.
- Corrected the test to search for `ملت`.
- CI run #2 passed: Node setup, dependency installation, and all four tests succeeded. PR #2 was merged only after this exact-head success was verified.
- Initial CI dependency installation reported one moderate npm audit vulnerability. Review separately; do not apply broad forced dependency upgrades without review.
- Current branch adds validated PORT configuration, chat/search request validation, JSON API 404 handling, centralized JSON error responses, and expanded tests. Its PR/CI status is not yet verified.

## Immediate next actions
1. Open a PR from `feat/sprint-01-config-validation` to `main` and inspect its GitHub Actions run.
2. Fix any CI failures and merge only after successful checks on the exact PR head.
3. Continue Sprint 1 by evaluating Docker/local development and backend modularization against deployment constraints.
4. Address frontend escaping/XSS risk before accepting user-managed catalogue content.
5. At Sprint 1 completion, update all sprint docs with exact commits, PRs, CI results, changed paths, and unresolved risks.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
