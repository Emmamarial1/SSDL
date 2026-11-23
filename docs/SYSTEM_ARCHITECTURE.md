# System Architecture

## Architecture style
Use a modular monolith: one Express application with clearly separated modules. Do not split into microservices during the initial build.

## High-level flow
Browser (HTML/CSS/JS) -> Express REST API (`/api/v1`) -> services/repositories -> PostgreSQL.

Document binaries are stored separately from PostgreSQL. The database stores metadata and storage keys. Pending/unapproved files remain private. Approved resources are delivered through controlled access according to rights.

## Backend responsibilities
- Routes: HTTP endpoints
- Controllers: request/response coordination
- Services: business rules
- Repositories: database access
- Middleware: authentication, authorization, validation, errors, rate limits
- Validators: request schemas
- Config: environment, database, storage

## Frontend responsibilities
Pages live in `frontend/`; shared styles and scripts live in `frontend/assets/`. Use reusable CSS classes and small JavaScript modules.

## API convention
Prefix: `/api/v1`. Use consistent HTTP methods, status codes, validation, and JSON response shapes. Document endpoints in `API_DOCUMENTATION.md`.

## Security boundaries
The browser is untrusted. Enforce permissions and validate inputs on the server. Never expose secrets or private file paths.
