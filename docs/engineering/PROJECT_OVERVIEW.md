# KetabChat Project Overview

## Purpose
KetabChat is a Persian-language online bookstore prototype. The current application provides a book catalogue, category filtering, book details, and a rule-based chat interface.

## Current implementation
- Backend: Node.js and Express 4.
- Frontend: single-page vanilla HTML, CSS, and JavaScript.
- Catalogue source: `backend/data/books.json` (six sample books at the time of audit).
- Chat: in-memory, rule-based mock implementation.
- Persistence: no database is currently configured.
- Authentication, cart, checkout, and order management: not implemented as production features.

## Repository layout
- `backend/server.js`: Express API and static frontend hosting.
- `backend/data/books.json`: sample catalogue data.
- `backend/package.json`: backend scripts and dependencies.
- `frontend/index.html`: storefront UI.
- `docs/`: engineering decisions and sprint handoffs.

## Working principles
Preserve working behavior while improving foundations. Avoid adding production features on top of mock persistence or simulated authentication. Every sprint must include tests or a documented reason tests are not yet available, update the handoff, and verify CI before claiming it passes.
