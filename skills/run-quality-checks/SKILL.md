---
name: run-quality-checks
description: Run the project's fixers and read-only checks and its tests, fix each failure at its cause, and report which checks ran and which did not. Use when files were edited, before each commit, before marking a pull request ready, and when lint:check, fmt:check, a Git hook or a CI check fails.
license: MIT
metadata:
  author: famiglio
  standard: quality-checks
---

# Run Quality Checks

Run the checks of the quality-checks standard before a change leaves the computer, fix what fails, and report what ran.

<!-- famiglio:requirements:start quality-checks -->
<!-- Copied from the quality-checks standard by `pnpm sync:skills`. Do not edit. -->

- **QC-1** (must) Have the scripts `lint:check`, `lint:fix`, `fmt:check`, `fmt:fix` and `test`, named as the naming standard says. A `*:check` script never changes files; a `*:fix` script can.
- **QC-2** (must) Keep `lint:check` running every static check, and `lint+fmt:check` running it with `fmt:check`, so one command tells whether the project is clean.
- **QC-3** (must) Configure ESLint, Prettier and CSpell from the spellbook packages, and put the project's changes after the shared configuration.
- **QC-4** (should) Add project words to the CSpell words file of the project, instead of turning CSpell off in a file.
- **QC-5** (must not) Use TypeScript 7 for ESLint until `typescript-eslint` supports it. Install it next to TypeScript 6 when the project needs it.
- **QC-6** (must) Read what a script does in `package.json` before running it, and know which scripts change files.
- **QC-7** (must) After a fixer runs, read the diff before committing: fixers can change files that were not edited.
- **QC-8** (must) Before each commit, run the checks and the tests that apply, fix every failure, and run the check again.
- **QC-9** (should) Fix a failure at its cause. An ignore comment names the rule and says why.
- **QC-10** (must not) Report that a check passed when it did not run. Name the checks that did not run, and why.
- **QC-11** (must) Fix and check the staged files in a `pre-commit` hook, and check the message with Commitlint in a `commit-msg` hook, with one hook manager: Lefthook, or Husky when the project already has it.
- **QC-12** (must not) Check the whole repository, or run the full test suite, in a `pre-commit` hook.
- **QC-13** (must) Run the same `*:check` scripts and the tests in CI, after a frozen install with the pinned runtime. CI runs no check that is not a script.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the scripts** in `package.json`, or `pyproject.toml`, and the CI workflows, to know the checks of the project and which scripts change files (QC-6). Never assume that a script only reports.
2. **Run the fixers** after editing, then read the diff: fixers can change files you did not edit (QC-7):

   ```sh
   pnpm lint+fmt:fix
   git diff
   ```

3. **Run the read-only checks and the tests** before each commit (QC-8):

   ```sh
   pnpm lint+fmt:check
   pnpm test
   ```

   When the project has no `lint+fmt:check`, run `lint:check` and `fmt:check`. Use the script names of the naming standard (NM-7 to NM-10); a project that lacks them gets them with the `bootstrap-node-project` skill.

4. **Fix each failure at its cause** (QC-9), and run that check again. Add a word that CSpell does not know to the project words, never a `cspell:disable` (QC-4). An ignore comment names the rule and says why.
5. **Never skip a check to make it pass:** no `--no-verify`, `LEFTHOOK=0` or turned-off rule without a maintainer's approval (GC-5).
6. **Report** which checks ran and passed, and which did not run and why (QC-10). An AI review, such as CodeRabbit, does not replace them: it runs after they pass, with the `review-pull-request` skill.

| Script           | Runs                                           | Changes files |
| ---------------- | ---------------------------------------------- | ------------- |
| `lint:fix`       | ESLint `--fix`                                 | Yes           |
| `lint:check`     | ESLint, CSpell, `tsc`, and the project's lints | No            |
| `fmt:fix`        | Prettier `--write`                             | Yes           |
| `fmt:check`      | Prettier `--check`                             | No            |
| `lint+fmt:fix`   | `lint:fix`, then `fmt:fix`                     | Yes           |
| `lint+fmt:check` | `lint:check`, then `fmt:check`                 | No            |
| `test`           | The tests, once, without watching              | No            |
