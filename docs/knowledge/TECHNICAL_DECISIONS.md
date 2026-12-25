# Technical Decisions

## Accepted
- Retain Express for the near-term backend foundation; the existing code is already Express-based and no evidence currently justifies a rewrite.
- Keep the frontend framework-free until a concrete need justifies a framework migration.
- Exclude `node_modules` from version control and use npm lockfiles for reproducible installs.

## Pending
- Database: evaluate PostgreSQL and deployment constraints before selection.
- Authentication: choose only after defining user roles, session requirements, and deployment model.
- Deployment platform and CI/CD release strategy.

Record each decision with context, options considered, consequences, and date.
