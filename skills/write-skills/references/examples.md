# Example Skill

`run-quality-checks` comes from the `quality-checks` standard, whose draft is in the examples of the `write-standards` skill. It shows the level of detail to aim for: each step is one action with its command, and the rules are cited by ID, never restated.

````markdown
---
name: run-quality-checks
description: Run the project's fixers and read-only checks, fix what fails, and report what ran. Use after editing files, before each commit, and before marking a pull request ready, or when lint:check, a Git hook or CI fails.
license: MIT
metadata:
  author: famiglio
  standard: quality-checks
---

# Run Quality Checks

Run the checks of the quality-checks standard before a change leaves the
computer, and report what ran.

<!-- famiglio:requirements:start quality-checks -->
<!-- Copied from the quality-checks standard by `pnpm sync:skills`. Do not edit. -->

- **QC-1** (must) …, every requirement of the standard, word for word.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the scripts** in `package.json` or `pyproject.toml`.
2. **Run the fixers,** then read the diff (QC-5):

   ```sh
   pnpm lint:fix
   git diff
   ```

3. **Run the checks** (QC-1):

   ```sh
   pnpm lint:check
   pnpm fmt:check
   pnpm test
   ```

4. **Fix each failure at its cause** (QC-7), and run the check again. Never
   skip a hook or turn off a check (QC-4).
5. **Report** which checks ran, and which did not and why (QC-6).
````

## What makes it work

- **The description names the triggers:** editing files, a commit, a pull request, and the failures of `lint:check`, a hook or CI.
- **The steps cite QC-1 and QC-4 to QC-7** and add only what the standard leaves out: the order and the commands.
- **No Prerequisites or Verification sections.** Reading the scripts is the first step, and the report is the last.
- **No references.** The task is short, so `SKILL.md` holds all of it.
