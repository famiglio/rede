---
name: running-quality-checks
description: Run the project's fixers and read-only checks - lint, format, spelling, types, tests - in the right order before committing, and set up the same script names so local runs match CI. Use before a commit or a ready pull request, or when adding quality scripts to package.json.
license: MIT
compatibility: Requires the project's package manager and installed dev dependencies.
metadata:
  author: famiglio
  category: workflow
---

# Running Quality Checks

Run on your computer the same checks that CI runs, so problems are found before the push.

## Prerequisites

- The dependencies are installed.
- Read the `scripts` of `package.json`, and the workflow files, to find the checks the project has. Never assume that a script only reports: in some projects `lint` also fixes.

## Procedure

1. **After editing, run the fixers**, then read the diff for files you did not mean to change:

   ```bash
   pnpm run lint:fix
   git status --short
   ```

2. **Before committing, run the read-only checks and the tests** that the project has:

   ```bash
   pnpm run lint:check
   pnpm run lint:types
   pnpm run test
   ```

   Fix each failure, and run that check again. An AI review, such as CodeRabbit, does not replace these checks: run it after they pass and the work is committed (see the `reviewing-with-coderabbit` skill).

3. **Report the result truthfully:** the checks you ran, and the ones you did not run, with the reason.

## Script names

`sbx init` creates the `lint:*` and `format:*` scripts below. Add `lint:types` and `test` with the same names, so people and CI can guess them:

| Script          | What it does                                       | Changes files? |
| --------------- | -------------------------------------------------- | -------------- |
| `lint:fix`      | Fixes ESLint problems, then formats the files      | Yes            |
| `lint:check`    | Runs ESLint, the format check, and `lint:spelling` | No             |
| `format:fix`    | Formats the files with Prettier                    | Yes            |
| `format:check`  | Checks the formatting                              | No             |
| `lint:spelling` | Checks the spelling with CSpell                    | No             |
| `lint:types`    | Type-checks every TypeScript project               | No             |
| `test`          | Runs the tests once, without watching              | No             |

In CI, run the read-only scripts, each as its own step when they are separate, so the failing one is clear.

## Verification

```bash
pnpm run lint:check
git status --short
```

Every check passes, and the fixers left no unexpected changes.
