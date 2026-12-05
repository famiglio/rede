---
description: Run the project's fixers after editing, and pass its read-only checks before committing or marking a pull request ready.
trigger: always_on
---

# Quality Checks

## Rules

1. Before running a script, read what it does in `package.json`. Know which scripts change files (`lint:fix`, `format:fix`) and which only report (`lint:check`, `format:check`, `lint:spelling`, `lint:types`, `test`).
2. After editing, run the fixers, then read the diff: they can touch files you did not edit.
3. Before each commit, run the read-only checks and the tests that apply. Fix every failure and run the check again.
4. Report the checks you ran, and name the ones you did not run and why. Never write that a check passed if it did not run.

In this repository: `pnpm lint:fix`, then `pnpm lint:check`, which runs ESLint, Prettier, and CSpell. After changing a skill, a rule, or a `plugin.json`, also run `pnpm validate:plugin`.

Use `skills/running-quality-checks/SKILL.md` for the script names.
