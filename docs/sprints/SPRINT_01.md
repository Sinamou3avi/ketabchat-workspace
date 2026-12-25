# Sprint 01: Foundation and CI

## Objective
Establish the first automated quality gate and a repeatable backend test baseline without changing product behavior.

## Implemented in this sprint branch
- Added `npm test` using Node's built-in test runner.
- Added integration tests for health, catalogue listing, catalogue search, and missing-book 404 behavior.
- Added GitHub Actions backend CI for pushes and pull requests targeting main.
- CI uses Node.js 20, `npm ci`, and `npm test`.

## Verification
- Initial GitHub Actions run #1 completed with failure.
- Dependency installation succeeded.
- Health, catalogue listing, and missing-book 404 tests passed.
- Search test failed because it queried for `شازده`, absent from the catalogue fixture; the fixture contains `ملت عشق`.
- Corrected the test to search for `ملت` and assert matching titles.
- The workflow triggered by this correction has not yet been verified. Sprint completion and PR merge are blocked until the new run passes.
- CI dependency installation reported one moderate npm audit vulnerability; review it separately before deciding on an upgrade.
- No local test run is claimed.

## Remaining scope
- Verify the corrected PR workflow and merge only after success.
- Add environment configuration and startup validation.
- Add centralized error handling and request validation.
- Evaluate Docker-based local development after confirming deployment constraints.
- Begin backend modularization without introducing a database prematurely.
