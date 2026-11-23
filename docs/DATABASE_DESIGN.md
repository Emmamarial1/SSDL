# Database Design

## Planned entities
- users
- authors
- publications
- publication_authors
- categories
- languages
- publication_languages
- files
- submissions
- rights_records
- collections
- collection_publications
- favorites
- download_events
- tags
- publication_tags
- audit_logs

## Design rules
- Use primary keys and foreign keys.
- Use unique constraints for emails, slugs, and relationship pairs where appropriate.
- Index common filters and search fields.
- Use transactions for multi-step operations.
- Use parameterized SQL.
- Store file metadata and storage keys, not PDF binary data.
- Keep sensitive information out of audit metadata.
- Use migrations for schema changes.

## Publication status
Draft, Pending Review, Under Review, Changes Requested, Approved, Rejected, Archived.

## Rights
A publication must have a rights record or documented basis for distribution before public access is enabled. Reading and downloading rights may differ.

Detailed SQL schema is to be designed and reviewed during Phase 1/4 before implementation.
