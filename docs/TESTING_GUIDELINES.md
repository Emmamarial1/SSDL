# Testing Guidelines

Test each feature at the appropriate level.

## Unit tests
Test isolated services, validators, and utility functions.

## Integration tests
Test API routes, database operations, authentication, and workflow transitions.

## Security tests
Test unauthorized access, role escalation attempts, input validation, upload restrictions, and rate limits.

## Manual checks
Test mobile and desktop layouts, keyboard navigation, empty states, loading states, and error messages.

## Required workflow
1. Define expected behavior.
2. Test success cases.
3. Test failure and boundary cases.
4. Record results.
5. Fix failures.
6. Rerun tests.
7. Update project status.

Never claim a feature is working without evidence from a test or a clearly described manual check.
