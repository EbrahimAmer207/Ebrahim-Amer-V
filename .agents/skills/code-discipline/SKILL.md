---
name: code-discipline
description: >-
  Enforce engineering rigor before, during, and after code changes. Use when
  planning implementations, decomposing tasks, reviewing diffs, debugging
  failures, or verifying builds, types, lints, and tests across frontend or
  Laravel backend codebases.
---

# Code Discipline

Structured workflow inspired by engineering discipline practices (plan-first execution, strict typing, minimal abstractions, honest verification).

## Steps

1. **Clarify Requirements & Scope:**
   - Restate the exact goal, affected boundaries (Frontend UI, API contract, DB schema), and acceptance criteria before writing code.
   - Stop and ask if a breaking schema, auth, or positioning decision is ambiguous.
2. **Design the Minimal Change:**
   - Check existing helpers, components, and API patterns before introducing new abstractions.
   - Break work into small, independent steps where each step compiles and can be verified on its own.
3. **Implement Cleanly:**
   - Keep functions/components single-purpose with shallow nesting and explicit types.
   - Handle failure, empty, and edge cases explicitly; never swallow errors or relax lint/type rules to pass checks.
4. **Verify Against Real Tools:**
   - Run the actual project checks after the final edit (e.g., `npx tsc --noEmit`, `npm run lint`, `npm run build`, PHPUnit/Pest tests, or live browser verification).
   - Never claim a check passed unless you ran it after the final edit and observed zero errors.
5. **Final Diff Review:**
   - Inspect `git status` and `git diff` for dead code, unused imports, hardcoded secrets, missing `key`s, or accidental changes outside scope.
