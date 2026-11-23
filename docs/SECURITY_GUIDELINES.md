# Security Guidelines

- Hash passwords using Argon2id or a maintained secure alternative.
- Use secure session handling and HTTP-only cookies.
- Apply CSRF protection where applicable.
- Validate all request data on the server.
- Use parameterized database queries.
- Apply rate limits to sensitive endpoints.
- Enforce authorization on every protected backend operation.
- Validate upload size, extension, MIME type, and file signature.
- Generate safe storage filenames.
- Keep pending submissions private.
- Do not expose local storage paths.
- Keep secrets in environment variables.
- Commit `.env.example`, never `.env`.
- Use safe error messages and server-side logs.
- Maintain backups and audit records.
- Restrict disputed publications while rights complaints are reviewed.
