# Architecture Baseline

## Current architecture
The application uses Express to serve static frontend assets and JSON endpoints. Catalogue data is loaded from a local JSON file. Chat sessions are held in process memory.

## Backend structure
- `server.js`: validates runtime configuration and starts the HTTP listener.
- `app.js`: composes middleware, API routers, static assets, and fallback handling.
- `routes/books.js`: catalogue list, search, and detail endpoints.
- `routes/categories.js`: category endpoint.
- `routes/chat.js`: mock chat and in-memory session history.
- `middleware/apiNotFound.js`: JSON 404 response for unmatched API routes.
- `middleware/errorHandler.js`: centralized JSON error response.

## API surface
- `GET /api/health`
- `GET /api/books` with category and query filtering
- `GET /api/books/:id`
- `GET /api/categories`
- `POST /api/chat`
- `GET /api/chat/:sessionId`

API request validation rejects invalid search parameter types and invalid chat message/session input. Unknown API routes return JSON 404 responses. JSON parser and unexpected errors are handled by centralized error middleware.

## Local development
- Native Node.js development uses Node.js 20+, `npm ci`, and `npm start` from `backend/`.
- An optional root-level Dockerfile and Compose service provide a containerized local development path.
- The container serves both the Express API and static frontend on port 3001.
- The container setup is a local development convenience, not a production hosting decision.

## Current limitations
- No database or durable chat/session persistence.
- No authentication or authorization.
- Broad default CORS configuration.
- Frontend is a single large HTML file with inline behavior.
- Book data is interpolated into HTML templates in several places; sanitize/escape untrusted values before accepting user-controlled catalogue data.
- Deployment platform, secrets strategy, persistence, and production operations remain undecided.

## Direction
Keep Express while establishing testable modules and configuration. Evaluate PostgreSQL (or another database) against deployment constraints before committing to a persistence design. Do not introduce a frontend framework without a clear maintainability or product requirement.
