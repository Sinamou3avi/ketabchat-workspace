# AI Handoff: KetabChat

## Current status
- Current sprint: Sprint 1 (foundation and CI).
- Sprint 0: completed; PR #1 merged.
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (read-only reference; do not modify).
- Active branch: `feat/sprint-01-foundation`.
- Active pull request: [#2](https://github.com/Sinamou3avi/ketabchat-workspace/pull/2), open.
- CI workflow: `.github/workflows/backend-ci.yml`.
- Latest inspected CI run before the current fix: [Backend CI run #1](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781507590), failed in the book-search test.
- Failure cause: the test queried for `شازده`, which is not present in the six-book fixture. The catalogue contains `ملت عشق`; the test is being corrected to query for `ملت`.
- PR #2 must not be merged until a new Actions run passes and the changed test is reviewed.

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
- Added Node's built-in test runner as `npm test`.
- Added integration coverage for health, catalogue listing, catalogue search, and missing-book 404.
- Added GitHub Actions using Node.js 20, `npm ci`, and `npm test`.
- Initial workflow evidence: dependency installation passed; health, catalogue listing, and missing-book tests passed; search test failed because its query did not match fixture data.
- The search test fixture correction is committed to PR #2; the new workflow result is pending. Do not claim tests pass until GitHub Actions confirms it.
- Initial CI install reported one moderate npm audit vulnerability. Investigate separately; do not apply broad forced dependency upgrades without review.

## Immediate next actions
1. Inspect the new Actions run for PR #2 and read logs if it fails.
2. Merge PR #2 only after all required checks pass.
3. Continue Sprint 1 with environment configuration/startup validation and centralized error handling/request validation.
4. Evaluate Docker/dev setup and backend modularization without introducing a database prematurely.
5. Address frontend escaping/XSS risk before accepting user-managed catalogue content.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
