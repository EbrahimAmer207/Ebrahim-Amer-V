---
trigger: glob
globs: **/backend/**/*.php, **/routes/**/*.php, **/database/**/*.php, **/app/**/*.php, **/docs/**/*.md
---

# Backend API & Public Positioning Standards

Applies to the planned Laravel backend/CMS codebase and all project documentation under `docs/`.

1. **Public Positioning Boundary (Critical):**
   - Public-facing copy, metadata, hero positioning, skills emphasis, and case studies must position the portfolio owner strictly as a **Front-End Developer** (React.js, Next.js, TypeScript, UI Engineering, Performance).
   - Laravel is internal backend/CMS infrastructure; never brand the public portfolio as Full-Stack or Laravel-focused, and never re-introduce fabricated metrics or beginner template clones.
2. **Laravel API & Security Standards:**
   - Version public/admin endpoints cleanly under `/api/v1/...`, separating public read routes from authenticated admin routes.
   - Use Laravel Sanctum (cookie/SPA auth for first-party admin or scoped token auth where justified) with strict authorization Policies/Gates on every admin mutation.
   - Validate all inputs with dedicated `FormRequest` classes (explicit field allowlists, strict URL scheme validation `http`/`https`/relative path, and MIME/size/extension checks excluding SVG uploads on untrusted surfaces).
   - Transform all responses via Laravel API Resources (`JsonResource`)—never return raw Eloquent models directly.
   - Enforce rate limiting on login, contact submission, and revalidation/admin endpoints; log server errors safely without leaking stack traces or secrets.
3. **Documentation Accuracy:**
   - Ground architectural notes and project claims strictly in verified code, schemas, and measured metrics. Mark any unimplemented target state clearly as planned.
