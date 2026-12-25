# Architecture Baseline

## Current architecture
The application is a small Express server that serves static frontend assets and exposes JSON endpoints. Catalogue data is loaded from a local JSON file. Chat sessions are held in process memory.

## API surface observed
- `GET /api/health`
- `GET /api/books` with category and query filtering
- `GET /api/books/:id`
- `GET /api/categories`
- `POST /api/chat`
- `GET /api/chat/:sessionId`

## Current limitations
- No database or durable chat/session persistence.
- No authentication or authorization.
- Broad default CORS configuration.
- No request schema validation or centralized error contract.
- Frontend is a single large HTML file with inline behavior.
- Book data is interpolated into HTML templates in several places; sanitize/escape untrusted values before accepting user-controlled catalogue data.
- No automated test suite or CI workflow was present in the original repository.

## Direction
Keep Express while establishing testable modules and configuration. Evaluate PostgreSQL (or another database) against deployment constraints before committing to a persistence design. Do not introduce a frontend framework without a clear maintainability or product requirement.
