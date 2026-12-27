# KetabChat Roadmap

| Sprint | Goal | Status |
|---|---|---|
| 0 | Repository migration, audit, documentation baseline | Completed (PR #1 merged) |
| 1 | Repository hygiene, app structure, environment, Docker/dev setup, CI | Completed (PRs #2-#5 merged; CI verified) |
| 2 | Persistence and backend core | PR #14 merged with passing PR-head and post-merge CI; PR #15 open for closeout (process-restart test and provider-neutral backup/restore runbook), initial CI passed on code head; latest-head CI pending |
| 3 | Authentication and authorization | Planned |
| 4 | Catalogue, search, categories, inventory | Planned |
| 5 | Frontend structure and API integration | Planned |
| 6 | Cart, checkout, orders | Planned |
| 7 | Admin workflows and assistant integration | Planned |
| 8 | Testing, security, performance, accessibility | Planned |
| 9 | Production deployment and operations | Planned |

Sprint boundaries may be adjusted after implementation discovery. Do not treat proposed technologies as selected until recorded in technical decisions. Sprint 2 selects PostgreSQL as the target engine but does not select a hosting provider or production service tier.
