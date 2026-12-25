# Sprint 00: Repository Migration and Baseline

## Objective
Create a maintainable working copy, preserve the original project, and establish durable engineering documentation.

## Scope
- [x] Inspect original repository structure and application behavior.
- [x] Confirm GitHub write access to the workspace.
- [x] Copy source files and lockfile, excluding vendored dependencies.
- [x] Add .gitignore and engineering documentation.
- [ ] Add knowledge base and sprint handoff docs.
- [ ] Verify commit history and CI state.
- [ ] Open a pull request into main.

## Acceptance criteria
- Working repository contains app source and lockfile, but no node_modules.
- Documentation describes verified architecture and current limitations.
- Pull request is open and reviewable.
- No changes are made to the original repository.

## Risks
- Frontend templates interpolate book properties into HTML; sanitize before introducing user-managed content.
- Current chat history is process-local and lost on restart.
- Current login/cart UI is simulated or incomplete.
