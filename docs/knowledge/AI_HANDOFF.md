# AI Handoff: KetabChat

## Current status
- Sprint 1: completed.
- Sprint 2, Persistence and Backend Core: completed. PRs #9–#15 are merged with PR-head and post-merge CI passing.
- Latest implementation merge: 14e6b7461d14e2b91929f32efde8ebfceda8aa1c. Sprint 2 documentation closeout merged in PR #16 as 0e3ab061046eec8cf89bb8dfc4c0bfeb1650a36f; PR-head Actions 52089303356 and post-merge Actions 52089421682 passed.
- Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
- Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).
- Next: Sprint 3, Authentication and Authorization. Discovery and threat modelling first; no implementation until requirements are approved.

## Verified milestones
- PR #9 merge 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; PR-head CI 52084011508 and post-merge CI 52084219147 passed.
- PR #10 merge d3523f256670f1fb3b7c42bba6f34657084e9663; PR-head CI 52085118858 and post-merge CI 52085216214 passed.
- PR #11 merge e3c860252520b944796f9b797028736b306e32bc; PR-head CI 52085711124 and post-merge CI 52085825031 passed.
- PR #12 merge 4be74353e5df18bfd82caa2e330d2b68e27cd14a; PR-head CI 52086365298 and post-merge CI 52086481097 passed.
- PR #13 merge 076213a5e4d5bc3b1144cb53244f550e62a40432; PR-head CI 52087046731 and post-merge CI 52087147058 passed.
- PR #14 merge 962956bf9fff024599bd4ca296f0ba637ee5bcf0; PR-head CI 52088191081 and post-merge CI 52088282762 passed.
- PR #15 merge 14e6b7461d14e2b91929f32efde8ebfceda8aa1c; latest PR-head CI 52088893686 passed on be7d05a3ada3e2129f129df5d265302f3c9032f4; post-merge CI 52089003103 passed. The suite verifies that guest chat history survives backend process restart and the same session can continue.
- PR #16: Sprint 2 documentation closeout and Sprint 3 discovery plan; merge 0e3ab061046eec8cf89bb8dfc4c0bfeb1650a36f; PR-head Actions 52089303356 and post-merge Actions 52089421682 passed.

## Implemented architecture
- Node.js 20, Express 4, PostgreSQL, node-postgres, node-pg-migrate, bounded pool.
- Explicit reversible migrations; no migration-on-startup.
- Explicit transactional, insert-only, idempotent six-book seed with stable UUIDv5 related IDs.
- PostgreSQL catalogue repositories preserve string book IDs, integer Toman, legacy API fields, and expose plural author/category arrays.
- Durable guest chat uses 256-bit base64url bearer tokens; only SHA-256 hashes are stored. Browser uses HttpOnly SameSite=Lax cookie (Secure in production); API clients may use Authorization: Bearer.
- Atomic user/assistant turn writes, session row locking, history endpoint, explicit cascading deletion.
- 20 chat writes/minute/IP using bounded in-process limiter; shared store required before horizontal scaling.
- Provider-neutral backup/restore baseline: docs/engineering/DATABASE_OPERATIONS.md.

## Approved decisions
1. Integer Toman is canonical; no multi-currency or implicit Rial conversion.
2. Books support many-to-many authors and categories.
3. Guest chat persists until explicit deletion or a future approved retention policy; session deletion cascades to messages; export deferred until authenticated identity/export workflow.
4. Guest sessions use cryptographically random 256-bit bearer tokens; only SHA-256 hashes are stored; internal UUIDs are never credentials; raw tokens must never be logged.
5. Inventory, carts, checkout, orders, payments, and stock reservation are excluded from Sprint 2.
6. PostgreSQL remains provider-neutral; production provider, region, budget, RPO/RTO, backup retention, and data residency remain undecided.

## Remaining risks
- Provider-specific backups/PITR are not configured. The operations document is a provider-neutral plan, not an implemented service or SLA.
- The rate limiter is process-local.
- The guest cookie has a sliding one-year expiry; expiry does not delete database chat records, but a long-inactive guest may lose access.
- Some catalogue fields are still interpolated into frontend HTML; sanitize before accepting untrusted catalogue content.
- CORS remains broad and needs deployment-aware restrictions.
- Authentication and user ownership are deferred to Sprint 3.

## Next actions
1. Read docs/knowledge/AI_HANDOFF.md, docs/sprints/SPRINT_02.md, docs/sprints/SPRINT_03.md, docs/sprints/ROADMAP.md, docs/engineering/DATABASE_SCHEMA.md, docs/engineering/DATABASE_OPERATIONS.md, and docs/knowledge/TECHNICAL_DECISIONS.md.
2. Begin Sprint 3 discovery: identity methods, verification, roles/permissions, guest-session linking, account recovery/deletion, abuse controls, and threat model.
3. Do not implement authentication until requirements and decisions are approved. Keep provider, region, budget, RPO/RTO, and backup retention undecided.

## Project rules
- Never modify ketabchat-full.
- Make real GitHub changes through branches, commits, PRs, and CI verification.
- Never claim unverified test, CI, merge, or deployment success.
- Update this handoff and sprint documentation after every milestone.
- Every project progress report must end with a current continuation prompt.

## Current ready-to-copy continuation prompt

~~~text
Continue the KetabChat project.

Working repository: https://github.com/Sinamou3avi/ketabchat-workspace
Original repository: https://github.com/Sinamou3avi/ketabchat-full (strictly read-only; never modify it).

Sprint 2, Persistence and Backend Core, is complete.
Latest implementation merge commit: 14e6b7461d14e2b91929f32efde8ebfceda8aa1c. Sprint 2 documentation closeout merged in PR #16 as 0e3ab061046eec8cf89bb8dfc4c0bfeb1650a36f; PR-head Actions 52089303356 and post-merge Actions 52089421682 passed.

Merged PRs:
- PR #9: 859f8fd1600bbd4434f4fc9ce2af295f9cdccad2; CI 52084011508 and 52084219147 passed.
- PR #10: d3523f256670f1fb3b7c42bba6f34657084e9663; CI 52085118858 and 52085216214 passed.
- PR #11: e3c860252520b944796f9b797028736b306e32bc; CI 52085711124 and 52085825031 passed.
- PR #12: 4be74353e5df18bfd82caa2e330d2b68e27cd14a; CI 52086365298 and 52086481097 passed.
- PR #13: 076213a5e4d5bc3b1144cb53244f550e62a40432; CI 52087046731 and 52087147058 passed.
- PR #14: 962956bf9fff024599bd4ca296f0ba637ee5bcf0; CI 52088191081 and 52088282762 passed.
- PR #15: 14e6b7461d14e2b91929f32efde8ebfceda8aa1c; CI 52088893686 and 52089003103 passed, including backend process restart and continued-session verification.

First read:
- docs/knowledge/AI_HANDOFF.md
- docs/sprints/SPRINT_02.md
- docs/sprints/SPRINT_03.md
- docs/sprints/ROADMAP.md
- docs/engineering/DATABASE_SCHEMA.md
- docs/engineering/DATABASE_OPERATIONS.md
- docs/knowledge/TECHNICAL_DECISIONS.md

Next sequence:
1. Start Sprint 3 discovery only. Define identity options, verification, roles/permissions, guest-session linking, account recovery/deletion, abuse controls, and threat model.
2. Record approved decisions before implementation.
3. Do not start authentication or commerce implementation before requirements are approved.

Project rules:
- Never modify ketabchat-full.
- Make real GitHub changes through branches, commits, PRs, and verified CI.
- Never claim unverified success.
- Update AI_HANDOFF.md and sprint documentation after each milestone.
- End every project progress report with a current continuation prompt.
~~~
