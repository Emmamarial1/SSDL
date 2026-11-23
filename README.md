# South Sudan Digital Library (SSDL)

**Tagline:** Preserving Knowledge. Connecting Generations.

An independent digital library initiative for preserving, organizing, discovering, and sharing South Sudanese knowledge and publications.

## Project status
This ZIP contains the initial project scaffold, architecture notes, development rules, and placeholder application entry points. It is **not yet a functioning production library**. Features will be implemented and tested phase by phase.

## Technology
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express
- Database: PostgreSQL
- PDF reading: PDF.js (to be integrated)
- Version control: Git

## Start here
1. Open this folder in VS Code.
2. Read `AI_MASTER_PROMPT.md`.
3. Read `docs/PROJECT_OVERVIEW.md` and `docs/DEVELOPMENT_ROADMAP.md`.
4. Give the folder and master prompt to DeepSeek.
5. Ask DeepSeek to inspect the scaffold and propose Phase 1 only. Do not ask it to generate the entire system at once.

## Local setup
Install Node.js LTS, Git, and PostgreSQL before running the backend.

```bash
npm install
npm run dev
```

The backend entry point is `backend/server.js`. Database connection and environment configuration are intentionally left for Phase 1.

## Important
- Never commit `.env` files, passwords, API keys, or private documents.
- Only publish materials when distribution rights are established.
- Do not treat demonstration data as real library statistics.
- Update `docs/PROJECT_STATUS.md` after each milestone.
