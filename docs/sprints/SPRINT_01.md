# Sprint 01: Foundation and CI

## Objective
Establish the first automated quality gate and a repeatable backend test baseline without changing product behavior.

## Implemented in this sprint branch
- Added `npm test` using Node's built-in test runner.
- Added integration tests for health, catalogue listing, catalogue search, and missing-book 404 behavior.
- Added GitHub Actions backend CI for pushes and pull requests targeting main.
- CI uses Node.js 20, `npm ci`, and `npm test`.

## Verification
- GitHub Actions is expected to run when the pull request is opened.
- Local test execution has not been performed in this environment.
- Do not mark the sprint complete until the PR workflow result is green and the tests are reviewed.

## Remaining scope
- Add environment configuration and startup validation.
- Add centralized error handling and request validation.
- Evaluate Docker-based local development after confirming deployment constraints.
- Begin backend modularization without introducing a database prematurely.
