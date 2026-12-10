# @famiglio/rede

## 0.10.0

### Minor Changes

- [#230](https://github.com/famiglio/rede/pull/230) [`c5739a7`](https://github.com/famiglio/rede/commit/c5739a773a15b475d73c48302341d7f1fee02a90) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add a `SessionStart` update-check hook for Claude Code (`hooks/hooks.json`) and Antigravity (root `hooks.json`) that notifies on startup when a newer `famiglio/rede` release is available (cached for 24 hours, with a 15-minute offline backoff) or when adopted standards in `docs/standards/README.md` lag behind the installed plugin version. Set `REDE_DISABLE_UPDATE_CHECK=1` to opt out. Also align the `description` field across all plugin manifests with `package.json`.

## 0.9.0

### Minor Changes

- [#222](https://github.com/famiglio/rede/pull/222) [`6ea92d9`](https://github.com/famiglio/rede/commit/6ea92d9b57c8688d944ecac65a30ff6f33a12498) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `DOC-17` and `DOC-18` to the documentation standard for keeping project documentation in sync while leaving copied standards, accepted ADRs, and changelogs untouched, and add the `audit-documentation` skill.

## 0.8.0

### Minor Changes

- [#202](https://github.com/famiglio/rede/pull/202) [`080c46a`](https://github.com/famiglio/rede/commit/080c46ad27666ddb3b8a1f152314338fafe0f045) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `PR-14` to the pull-requests standard for path-scoped CodeRabbit v3 review instructions in `.coderabbit/instructions/*.md`, and add the `configure-coderabbit` skill with starter v3 configuration and instruction templates. Wire `configure-coderabbit` into `bootstrap-repository`, `review-pull-request`, and `docs/github-apps.md`.

## 0.7.0

### Minor Changes

- [#196](https://github.com/famiglio/rede/pull/196) [`6eb5863`](https://github.com/famiglio/rede/commit/6eb5863ba64d35777c051bfaa4ba7f6968dfa28f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add RB-13 to the repository-baseline standard: list the GitHub apps that a repository relies on, with what each does and the requirement it serves. Adopt it names the apps that the standards ask for: CodeRabbit, Renovate, Socket Security and changeset-bot.
  
  The `audit-repository` skill checks the installed GitHub apps and asks a person to install the missing ones, and `bootstrap-repository` ends by asking for them.

### Patch Changes

- [#187](https://github.com/famiglio/rede/pull/187) [`34896eb`](https://github.com/famiglio/rede/commit/34896eb0ff04b2bf24db0d0f597979b9224468f3) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The workflow templates of the `create-github-workflow` skill name each step after what it checks and the tool that checks it, such as "Check formatting with Prettier", so a failed run says what failed.

## 0.6.0

### Minor Changes

- [#174](https://github.com/famiglio/rede/pull/174) [`97d1f43`](https://github.com/famiglio/rede/commit/97d1f43665ca0580d7b7b79452f64250bf2f7c8d) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Review dependency changes with the Socket Security app (DP-15), and remind pull requests without a changeset with changeset-bot (RL-16). The `update-dependencies` skill reads Socket's comment before merging an update, and treats a malware alert as blocking; `configure-renovate` and `prepare-release` ask the user to install the apps.

## 0.5.0

### Minor Changes

- [#171](https://github.com/famiglio/rede/pull/171) [`7e314f0`](https://github.com/famiglio/rede/commit/7e314f0ffb11bd06ac003cce6b226e4806add690) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Turn on GitHub's security features. Three new `should` requirements: secret scanning and push protection (SC-11), Dependabot alerts with Renovate as the only tool that opens updates (DP-14), and the CodeQL default setup (CI-15). The settings script of the `configure-branch-ruleset` skill turns them on: Dependabot alerts everywhere, and secret scanning, push protection and CodeQL on public repositories, since a private one needs GitHub Advanced Security. Copy the new script and run it with `--dry-run` first.

## 0.4.0

### Minor Changes

- **The standards-first model.** Rede is now 28 standards for people, in `standards/`, and 35 skills for agents, each derived from one standard and citing its requirements by ID, such as `CM-6`. The rules, the prompts and the guides are gone ([ADR 0006](https://github.com/famiglio/rede/blob/v0.4.0/docs/adr/0006-standards-first-model.md)). The names of the standards and skills are frozen until 1.0.
  
  ### Migrate from 0.3.0
  
  1. Remove the rede 0.3.0 skills that a project vendored in `.agents/skills/`, `.claude/skills/` or `.openhands/skills/`, and their entries in `skills-lock.json`. Keep the `spellbook-*` skills.
  2. Install the plugin again, as the [README](https://github.com/famiglio/rede/blob/v0.4.0/README.md#install-the-plugin) says.
  3. Run `/rede:adopt-famiglio`. It copies the standards you choose to `docs/standards/` and writes their `must` requirements in the "Always" section of `AGENTS.md`, which replaces the rules.
  4. Remove `docs/rules/`, `docs/guides/`, `.github/copilot-instructions.md` and `.github/instructions/`: `AGENTS.md` replaces them.
  5. Point `.coderabbit.yaml` at `docs/standards/*.md` instead of `docs/rules/*.md`, as the `pull-requests` standard says (PR-13).
  6. Call the skills by their new names, below. The tags of 0.2.0 and 0.3.0 are in [famiglio/rede-legacy](https://github.com/famiglio/rede-legacy).
  
  ### Renamed or merged skills
  
  | 0.3.0                                                                                   | 0.4.0                                     |
  | --------------------------------------------------------------------------------------- | ----------------------------------------- |
  | `bootstrap-monorepo-with-pnpm`, `configure-turborepo`                                   | `bootstrap-monorepo`                      |
  | `configure-ruff`, `configure-uv`, `managing-python-dependencies-with-pnpm`              | `bootstrap-python-project`                |
  | `configure-twelve-factor-app`                                                           | `configure-runtime-settings`              |
  | `create-agent-skill`                                                                    | `write-skills`                            |
  | `create-standard`                                                                       | `write-standards`                         |
  | `create-agents-md`, `set-up-standards`                                                  | `adopt-famiglio`                          |
  | `create-gitattributes`, `create-gitignore`, `use-dot-config`                            | `bootstrap-repository`                    |
  | `handle-api-error`, `handle-typescript-error`                                           | `harden-error-handling`                   |
  | `manage-secrets`                                                                        | `encrypt-env-file`, `respond-to-leaked-secret` |
  | `managing-dependencies-with-pnpm`, `secure-dependencies`                                | `update-dependencies`                     |
  | `publish-to-jsr`, `publish-to-npm`, `publish-to-pypi`                                   | `publish-package`                         |
  | `review-with-coderabbit`, `configure-coderabbit`                                        | `review-pull-request`                     |
  | `secure-github-actions`                                                                 | `audit-github-actions`                    |
  | `test-with-playwright`, `test-with-pytest`, `test-with-vitest`                          | `add-tests`                               |
  | `version-release`, `version-with-changesets`, `version-with-commitizen`                 | `prepare-release`                         |
  | `write-jsdoc`, `writing-file-headers`                                                   | `document-source-files`                   |
  | `write-structured-logs`                                                                 | `add-structured-logs`                     |
  
  Unchanged: `audit-repository`, `bootstrap-node-project`, `bootstrap-repository`, `build-accessible-interface`, `commit-change`, `configure-branch-ruleset`, `configure-lefthook`, `configure-renovate`, `create-dockerfile`, `create-github-workflow`, `encrypt-env-file`, `plan-work-in-issues`, `review-pull-request`, `run-quality-checks`, `update-dependencies`, `validate-input` and `write-adr`.
  
  New: `bootstrap-go-project`, `bootstrap-rust-project`, `check-skills`, `check-standards`, and the skills that replace prompts, below.
  
  ### Skills that moved to spellbook
  
  `configure-commitlint`, `configure-cspell`, `configure-czg`, `configure-editorconfig`, `configure-eslint`, `configure-prettier`, `configure-typescript` and `configure-vscode` are the `spellbook-*` skills of [famiglio/spellbook](https://github.com/famiglio/spellbook) ([ADR 0003](https://github.com/famiglio/rede/blob/v0.4.0/docs/adr/0003-adopt-spellbook-skills.md)).
  
  ### Skills that became standards
  
  A convention with no steps to run lives only in its standard:
  
  | 0.3.0                                                         | Standard                       |
  | ------------------------------------------------------------- | ------------------------------ |
  | `naming-files`, `naming-github-workflows`, `naming-scripts`   | `naming`                       |
  | `writing-commit-messages`                                     | `commit-messages`              |
  | `writing-typescript-modules`                                  | `javascript`, `typescript`     |
  | `write-docs`                                                  | `documentation`                |
  
  ### Removed
  
  - **The 23 rules.** The "Always" section of `AGENTS.md`, written by `adopt-famiglio`, holds the `must` requirements of the adopted standards instead, and the skill descriptions say when each skill applies.
  - **The 19 prompts**, which were the `/rede:…` commands. Call the skills instead: `/rede:plan-work-in-issues` for `plan-request`, `/rede:review-pull-request` for `review-open-pull-request`, `/rede:commit-change` for `ship-change`, `/rede:write-adr` for `record-decision`, `/rede:run-quality-checks` for `fix-failing-checks`, `/rede:audit-repository` for `audit-security`, `/rede:update-dependencies` for `review-dependency-updates`, `/rede:adopt-famiglio` for `adopt-standards`, `/rede:build-accessible-interface` for `build-accessible-page`, and `/rede:bootstrap-monorepo`, `/rede:bootstrap-node-project` and `/rede:bootstrap-python-project` for the `start-*` prompts. `add-tests`, `document-source-files`, `harden-error-handling`, `prepare-release`, `publish-package` and `respond-to-leaked-secret` are now skills of the same name. `document-project` has no replacement: follow the `documentation` standard.
  - **The guides**, in `docs/guides/`. The README has a short getting started, and the standards hold the rest.
  - `audit-agent-plugin`, which only maintained rede itself, `configure-git`, which set up a computer rather than a project, `create-agent-rule`, because there are no rules, and `set-up-github-copilot`, because Copilot reads `AGENTS.md`.
