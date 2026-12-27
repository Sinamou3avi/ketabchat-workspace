# KetabChat Roadmap

| Sprint | Goal | Status |
|---|---|---|
| 0 | Repository migration, audit, documentation baseline | Completed (PR #1 merged) |
| 1 | Repository hygiene, app structure, environment, Docker/dev setup, CI | Completed (PRs #2-#5 merged; CI verified) |
| 2 | Persistence and backend core | **Completed** (PRs #9-#15 merged; PR-head and post-merge CI passed, including process-restart persistence verification) |
| 3 | Authentication and authorization | Planned; discovery and threat modelling first |
| 4 | Catalogue, search, categories, inventory | Planned |
| 5 | Frontend structure and API integration | Planned |
| 6 | Cart, checkout, orders | Planned |
| 7 | Admin workflows and assistant integration | Planned |
| 8 | Testing, security, performance, accessibility | Planned |
| 9 | Production deployment and operations | Planned |

Sprint 2 closeout was recorded in PR #16 (merge 0e3ab061046eec8cf89bb8dfc4c0bfeb1650a36f); PR-head Actions 52089303356 and post-merge Actions 52089421682 passed. Sprint 2 selected PostgreSQL as the database engine but did not select a hosting provider or production service tier. Provider, region, budget, backup retention, RPO/RTO, and data residency remain open. See docs/engineering/DATABASE_OPERATIONS.md for the provider-neutral backup/restore baseline.

Sprint 3 begins with requirements discovery and threat modelling. Do not implement authentication until identity methods, verification, roles/permissions, guest-session linking, account recovery/deletion, and abuse controls are approved. Sprint boundaries may be adjusted after discovery.
