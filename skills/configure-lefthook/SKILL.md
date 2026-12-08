---
name: configure-lefthook
description: Set up Lefthook to fix and check the staged files before each commit and the message with Commitlint, and to reinstall dependencies when the lock file changes. Use when the user adds or changes lefthook.yml or .config/lefthook.yml, a project has no Git hooks, a hook fails or does not run, or a hook checks the whole repository.
license: MIT
compatibility: Requires Git, pnpm and a package.json. The jobs run the project's ESLint, Prettier, CSpell and Commitlint.
metadata:
  author: famiglio
  standard: quality-checks
---

# Configure Lefthook

Run the fixers and checks of the quality-checks standard on the staged files before each commit, and check the commit message. Lefthook has no spellbook package, so the configuration is copied from this skill.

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

1. **Look for a hook manager:** `lefthook.yml`, `.config/lefthook.yml` or `.husky/`. Use only one (QC-11): when the project has Husky, add the jobs of [assets/lefthook.yml](assets/lefthook.yml) to its hooks instead, and stop here.
2. **Install** Lefthook, and install the hooks on every `pnpm install`:

   ```sh
   pnpm add -D lefthook
   npm pkg set scripts.prepare="lefthook install"
   ```

3. **Allow its install script** in `pnpm-workspace.yaml`, which sets up the `lefthook` binary:

   ```yaml
   allowBuilds:
     lefthook: true
   ```

4. **Copy the configuration** [assets/lefthook.yml](assets/lefthook.yml) to `.config/lefthook.yml`. When the project already has one, add the missing jobs to it.
   - `pre-commit` fixes and checks only `{staged_files}` (QC-12), in order: ESLint, then Prettier, then CSpell. `stage_fixed: true` adds the fixes to the commit, so read the diff after a commit that changed files (QC-7).
   - `commit-msg` checks the message with Commitlint (QC-11).
   - `post-merge` and `post-checkout` reinstall the dependencies when `pnpm-lock.yaml` changes.
   - Remove a job whose tool the project does not have, and add a `fail_text` that says how to fix a failure.
5. **Install the hooks:**

   ```sh
   pnpm install
   ```

6. **Check** the configuration and the hooks:

   ```sh
   pnpm exec lefthook validate
   pnpm exec lefthook check-install
   pnpm exec lefthook run pre-commit
   ```

   The first prints `All good`, the second finds the hooks installed, and the third passes.

When a hook fails, fix the cause and commit again (QC-9). Never skip the hooks with `--no-verify` or `LEFTHOOK=0` without a maintainer's approval (GC-5).
