---
name: codebase-research
description: >-
  Investigate codebase architecture, entry points, data flow, API boundaries,
  database schemas, and dependencies with minimal token waste. Use before major
  refactors, migrations, or cross-stack planning, and to keep docs/PROJECT_MAP.md
  current.
---

# Codebase Research & Mapping

Token-efficient investigation procedure for understanding unfamiliar or evolving frontend and backend systems.

## Steps

1. **Start With Existing Maps:**
   - Read `docs/PROJECT_MAP.md` and `docs/NOTES.md` first to avoid rescanning unchanged files.
2. **Locate Before Reading:**
   - List top-level manifests (`package.json`, `composer.json`, `next.config.*`, `tsconfig.json`) and directory structure excluding `node_modules`, `.next`, `vendor`, `.git`.
   - Use targeted searches (`rg` / `Select-String`) to locate entry points, route handlers, auth guards, and database queries before opening files.
3. **Trace Boundaries End-to-End:**
   - Document: Entry points -> Routing/Proxy -> Data/API client -> Backend Controllers/Handlers -> Database Schema & Storage -> Caching/Revalidation.
   - Read only the relevant line ranges (`StartLine`/`EndLine`) rather than whole large files.
4. **Verify, Never Assume:**
   - Cross-check static claims (e.g., `revalidate`, links, environment variable names, dependencies) against actual build output and file contents.
   - Never print or record secret values—only variable names and presence checks.
5. **Update `docs/PROJECT_MAP.md`:**
   - Record concise structural changes, new routes, API endpoints, and technical risks so future sessions can orient in one read.
