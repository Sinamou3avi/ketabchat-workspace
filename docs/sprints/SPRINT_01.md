# Sprint 01: Foundation and CI

<badge>Completed</badge>

## Objective
Establish a repeatable backend test baseline, configuration validation, consistent API error handling, documented local development workflows, and a maintainable backend foundation.

## Implemented and merged
- PR #2 (`357779e9f03aac6f86e6669356a33f6e2bcedccd`): Node built-in test runner, baseline integration tests, and GitHub Actions.
- PR #3 (`a5e081744a2d125a0747b72b58d427652e556d9b`): strict PORT configuration, chat/search request validation, JSON API 404 handling, centralized JSON error middleware, and expanded tests.
- PR #4 (`0fe6c03e84021c10a410b555f0d557c63bfb4294`): optional Dockerfile/Compose local workflow, README instructions, Docker build CI step, and documented decision that Docker does not determine production hosting.
- PR #5 (`cb6dd8af6b5fb41e040fe7b62c69530b13f380bb`): modular Express app composition, book/category/chat routers, API not-found middleware, centralized error middleware, and category regression coverage.

## Verification
- PR #2 CI run [51781836292](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51781836292): success; 4 tests passed.
- PR #3 CI run [51782059419](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782059419): success; 13 tests passed, 0 failed.
- PR #4 CI run [51782317584](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782317584): success; 13 tests passed, 0 failed; Docker image build succeeded.
- PR #5 CI run [51782557669](https://github.com/Sinamou3avi/ketabchat-workspace/actions/runs/51782557669): success; 14 tests passed, 0 failed; Docker image build succeeded.
- Each PR was merged only after the successful workflow result was verified for the exact PR head.

## Deferred risks
- Initial npm install reported one moderate npm audit vulnerability. Identify the affected package and apply a targeted fix after review.
- Frontend `innerHTML` interpolation needs escaping before catalogue data becomes user-managed.
- CORS policy needs to be narrowed when deployment origins are known.
- Chat persistence remains in memory and is a Sprint 2 concern.

## Sprint exit
Sprint 1 objectives are complete. Sprint 2 begins with persistence requirements and data-model discovery; no database has been selected.
