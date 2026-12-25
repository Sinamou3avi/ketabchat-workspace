# AI Handoff: KetabChat

## Current status
- Current sprint: Sprint 0 (repository migration and engineering baseline).
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (do not modify without explicit approval).
- Active branch: `chore/sprint-00-baseline`.
- Migration policy: copy application source and package metadata; exclude committed `node_modules`.

## Verified source baseline
- Express 4 backend with static JSON catalogue.
- Vanilla JS single-page frontend.
- In-memory mock chat.
- No database, production auth, cart/checkout, tests, or CI workflows were present in the source audit.
- Potential XSS exposure exists where book fields are interpolated into `innerHTML` templates.

## Sprint roadmap
0. Repository migration, audit, docs, and working agreements.
1. Repository hygiene, backend structure/configuration, local development setup, and CI quality gates.
2. Persistence and backend core.
3. Authentication and authorization.
4. Catalogue, search, categories, and inventory APIs.
5. Frontend structure, responsive pages, and API integration.
6. Cart, checkout, and orders.
7. Admin workflows and assistant integration (scope to be refined).
8. Security, automated tests, performance, and accessibility hardening.
9. Production deployment, monitoring, and backups.

## Next actions
1. Finish copying the original source files and add repository hygiene/docs.
2. Verify tree, branch, and commits.
3. Open a PR into main; do not merge without review/approval.
4. Start Sprint 1 only after the migration PR is reviewed and merged.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
