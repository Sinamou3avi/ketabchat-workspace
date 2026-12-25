# AI Handoff: KetabChat

## Current status
- Current sprint: Sprint 0 (repository migration and engineering baseline).
- Working repository: `Sinamou3avi/ketabchat-workspace`.
- Original source: `Sinamou3avi/ketabchat-full` (do not modify without explicit approval).
- Active branch: `chore/sprint-00-baseline`.
- Pull request: [#1](https://github.com/Sinamou3avi/ketabchat-workspace/pull/1), open and mergeable.
- Migration policy: copied application source and package metadata; excluded committed `node_modules`.

## Verified source baseline
- Express 4 backend with static JSON catalogue.
- Vanilla JS single-page frontend.
- In-memory mock chat.
- No database, production auth, cart/checkout implementation, tests, or GitHub Actions workflows were present in the source audit.
- Potential XSS exposure exists where book fields are interpolated into `innerHTML` templates.

## Workspace contents
- Migrated: root README, backend package manifest/lockfile/server/sample data, frontend index.
- Added: .gitignore and engineering docs, knowledge docs, sprint roadmap and Sprint 0 record.
- Excluded: `backend/node_modules`.
- No Actions workflow runs exist for the PR because no workflow has been added yet. Do not claim CI passed.

## Sprint roadmap
0. Repository migration, audit, docs, and working agreements.
1. Repository hygiene, backend structure/configuration, local development setup, tests, and CI quality gates.
2. Persistence and backend core.
3. Authentication and authorization.
4. Catalogue, search, categories, and inventory APIs.
5. Frontend structure, responsive pages, and API integration.
6. Cart, checkout, and orders.
7. Admin workflows and assistant integration (scope to be refined).
8. Security, automated tests, performance, and accessibility hardening.
9. Production deployment, monitoring, and backups.

## Immediate next actions
1. Review and merge PR #1 after verifying the migration.
2. Start Sprint 1 from updated main in a new branch.
3. Add a minimal test suite and GitHub Actions CI before substantial feature changes.
4. Refactor backend configuration and error handling, then assess Docker/dev setup.
5. Address frontend escaping/XSS risk before adding user-managed catalogue content.

## Handoff rules
At every sprint end, update this file with completed tasks, exact commits/PRs, test and Actions results, changed paths, unresolved risks, and the next concrete task. Read this file and the current sprint document before continuing in a new conversation.
