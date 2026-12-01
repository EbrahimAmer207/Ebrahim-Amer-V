---
trigger: always_on
---

# Core Engineering Workflow & Memory Rules

1. **Plan Before Coding:** For any multi-file change, architectural decision, or migration step, outline the exact plan, affected files, and verification method before editing code.
2. **Code Discipline:**
   - Understand existing entry points, types, and data flows before changing behavior.
   - Prefer small, verifiable edits over sweeping rewrites; avoid speculative abstractions and duplicated logic.
   - Never suppress TypeScript errors (`@ts-ignore`, `any`) or ESLint rules to silence issues; fix root causes.
   - Never claim tests, builds, or lints passed without running them after your final edit and observing clean output.
   - Review the final `git diff` for regressions, dead code, or unintended side effects.
3. **Token & Context Efficiency:**
   - Check `docs/PROJECT_MAP.md` and `docs/NOTES.md` first before scanning directories.
   - Locate symbols with targeted search, then read only the relevant line ranges.
4. **Session Memory (`docs/NOTES.md`):**
   - At the end of every meaningful work session, update `docs/NOTES.md` with: completed work, key decisions, modified files, unresolved issues, and the exact next recommended step.
   - Keep entries concise; never duplicate full file contents.
5. **Security & Secrets Hygiene:**
   - Never store, log, or commit API keys, passwords, tokens, cookies, OAuth files, or private credentials in code, `docs/`, `docs/NOTES.md`, rules, or skills.
   - Reference environment variables by name only.
