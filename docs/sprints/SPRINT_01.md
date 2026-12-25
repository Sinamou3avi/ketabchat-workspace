# Sprint 01: Foundation and CI

## Objective
Establish the first automated quality gate and a repeatable backend test baseline without changing product behavior.

## Implemented and merged
- Added `npm test` using Node's built-in test runner.
- Added integration tests for health, catalogue listing, catalogue search, and missing-book 404 behavior.
- Added GitHub Actions backend CI for pushes and pull requests targeting main.
- CI uses Node.js 20, `npm ci`, and `npm test`.
- PR #2 merged: `357779e9f03aac6f86e6669356a33f6e2bcedccd`.

## Verification
- CI run #1 failed because the search test queried for `شازده`, which is absent from the catalogue fixture.
- Corrected the test to query for `ملت`.
- CI run #2 ([51781836292](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292)) completed with conclusion `success` on PR head `d1a7ff9b065d596fe38fa977fea5753c5e37a06f`.
- All four backend integration tests passed; dependency installation and Node setup passed.
- Initial `npm ci` reported one moderate npm audit vulnerability. This remains an investigation item; no forced upgrade was applied.

## In progress on follow-up branch
- Add strict `PORT` validation with a default of 3001 and reject values outside 1-65535.
- Validate catalogue search parameter types and chat message/session input.
- Return a consistent JSON 404 for unknown API routes.
- Centralize JSON error handling, including malformed JSON parser errors.
- Add unit and integration coverage for configuration and request/error behavior.
- This follow-up has not yet been verified by GitHub Actions. Do not claim it passes or merge before checks succeed.

## Remaining scope
- Verify and merge the configuration/error-handling follow-up.
- Evaluate Docker-based local development after confirming deployment constraints.
- Begin backend modularization without introducing a database prematurely.
