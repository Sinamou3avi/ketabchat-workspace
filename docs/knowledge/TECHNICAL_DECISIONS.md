# Technical Decisions

## Accepted

### Retain Express for the near-term backend
- Context: the existing backend is already Express-based.
- Decision: retain Express while improving testability and configuration.
- Consequence: avoid a rewrite without evidence that the current framework blocks product requirements.

### Keep the frontend framework-free for now
- Context: the current frontend is a small HTML/CSS/Vanilla JS application.
- Decision: do not introduce a frontend framework until a concrete maintainability or product requirement justifies it.
- Consequence: keep the current frontend architecture and improve its boundaries incrementally.

### Use npm lockfiles and exclude installed dependencies
- Context: repeatable installs are required across developer machines and CI.
- Decision: commit npm lockfiles and exclude `node_modules`.
- Consequence: use `npm ci` in CI and clean environments.

### Provide Docker Compose as an optional local development path (2026-12-25)
- Context: developers may prefer a reproducible container without requiring a local Node installation. Hosting and production deployment constraints have not yet been established.
- Options: native Node/npm only; Docker as the only supported workflow; Docker as an optional local workflow alongside native Node/npm.
- Decision: provide an optional Dockerfile and Compose service while retaining native Node/npm as the baseline.
- Consequence: container build is checked in CI. This does not select a production hosting platform, orchestration system, database, or release strategy.

## Pending
- Database: evaluate PostgreSQL and deployment constraints before selection.
- Authentication: choose only after defining user roles, session requirements, and deployment model.
- Production deployment platform and CI/CD release strategy.
- Secrets management and persistent storage strategy.

Record each decision with context, options considered, consequences, and date.
