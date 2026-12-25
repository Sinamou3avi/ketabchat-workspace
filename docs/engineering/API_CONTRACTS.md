# API Contracts (Observed Baseline)

The following endpoints exist in the current Express server. Their request/response contracts need formal validation and documentation in the backend-core sprint.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/books` | List/filter books |
| GET | `/api/books/:id` | Read one book |
| GET | `/api/categories` | List categories |
| POST | `/api/chat` | Send a message to the mock assistant |
| GET | `/api/chat/:sessionId` | Read in-memory chat history |

No authentication is currently enforced. Treat this as a description of the prototype, not a stable public API guarantee.
