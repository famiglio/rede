# Example Standards

Two drafts from the review of rede 0.3.0, written in the template. They show the level of detail to aim for: the decision and the rules are complete, and the tool setup is only named, because the `spellbook-*` skills and the derived skills hold the steps.

## Quality checks

It does not merge six tool standards into one: it says which checks exist, where they run, and which rules apply.

```markdown
---
id: quality-checks
title: Quality checks
summary: Every project runs the same fixers and checks on the computer, in Git hooks, and in CI.
prefix: QC
labels: [quality, workflow]
skills: [run-quality-checks, configure-lefthook]
status: draft
---

# Quality checks

## Decision

Every Famiglio project has one set of checks: lint, formatting, spelling,
types, and tests. People and agents run them on their computer, Git hooks run
them on the staged files, and CI runs them on every pull request.

## Why

A problem found before the push costs a minute. A problem found in review
costs a round trip. When the checks differ between a computer and CI, people
stop trusting both.

## Requirements

- **QC-1** (must) The project has the scripts `lint:fix`, `lint:check`, and
  `test`. A `*:check` script never changes files. A `*:fix` script can.
- **QC-2** (must) CI runs the same `*:check` scripts and tests, after a frozen
  install, with the pinned runtime. CI runs no check that is not a script.
- **QC-3** (must) Git hooks fix and check only the staged files, and check the
  commit message. The full test suite runs in CI, not in a hook.
- **QC-4** (must not) Skip the hooks (`--no-verify`, `LEFTHOOK=0`), or turn
  off a check to make it pass.
- **QC-5** (must) After a fixer runs, read the diff before you commit. Fixers
  can change files that you did not edit.
- **QC-6** (must) Report the checks that you ran. Never say that a check
  passed if it did not run.
- **QC-7** (should) Fix a failure at its cause. An ignore comment names the
  rule and says why.

## Adopt it

Famiglio projects use ESLint, Prettier, CSpell, and TypeScript with the
shared configurations of spellbook, and Lefthook for the Git hooks. Python
projects use Ruff, mypy, and pytest (see [Python projects](./python-projects.md)).

The skills for ESLint, Prettier, CSpell, VS Code, Commitlint, czg,
EditorConfig, and the tsconfig files are installed separately, with spellbook.

| Script       | Runs                                    | Changes files |
| ------------ | --------------------------------------- | ------------- |
| `lint:fix`   | ESLint `--fix`, Prettier `--write`      | Yes           |
| `lint:check` | ESLint, Prettier `--check`, CSpell, tsc | No            |
| `test`       | Vitest or pytest, once                  | No            |

## Examples

Good, `lefthook.yml`:

    pre-commit:
      piped: true
      jobs:
        - run: pnpm exec eslint --fix {staged_files}
          stage_fixed: true
        - run: pnpm exec prettier --write {staged_files}
          stage_fixed: true

Bad:

    git commit --no-verify -m "wip"

## Exceptions

Generated or vendored files can be excluded in the tool's ignore file, with a
comment that says where they come from.

## Related

- [Continuous integration](./continuous-integration.md)
- [Naming](./naming.md): the script names.
```

## Releases

It groups twelve requirements under three `###` headings. If it grows too long, Versions and Changelog, and Publishing, can become two standards: `versioning` and `publishing`.

```markdown
---
id: releases
title: Releases
summary: SemVer versions, changelogs for users, and packages published only from CI.
prefix: REL
labels: [release]
skills: [prepare-release, publish-package]
status: draft
---

# Releases

## Decision

Famiglio versions every published package with SemVer, writes a changelog
for the people who use it, and publishes only from CI, with trusted
publishing and provenance. Node.js packages use Changesets. Python packages
use commitizen.

## Why

The version tells users how risky an update is, and the changelog tells them
what to do. npm and PyPI never let you reuse a version. A release from a
laptop with a long-lived token is the easiest way to publish a compromised
package.

## Requirements

### Versions

- **REL-1** (must) From `1.0.0`: `major` for a breaking change, `minor` for
  a compatible feature or a deprecation, `patch` for a compatible fix.
- **REL-2** (must) Before `1.0.0`: `minor` for a breaking change or a
  feature, `patch` for a fix. Never release `1.0.0` by accident.
- **REL-3** (must) A breaking change includes removing an option or an
  export, changing an output that tools read, and raising the minimum runtime.
- **REL-4** (must) Tags start with `v`. Never move or delete a published tag.

### Changelog

- **REL-5** (must) `CHANGELOG.md` is newest first, with ISO dates. Each entry
  says what changes for the reader and how to migrate. Never paste raw
  commit messages.
- **REL-6** (should) Each pull request that changes a published package
  adds a changeset. Changes to tests or CI only need none.

### Publishing

- **REL-7** (must) Change the version and the changelog in a pull request,
  then tag the merge commit on `main`.
- **REL-8** (must) Publish from CI with trusted publishing and provenance.
  Never keep a long-lived registry token in a secret or on a computer.
- **REL-9** (must) Read the contents of the package before you publish it.
- **REL-10** (must) A prerelease gets its own tag on the registry, never
  `latest`.
- **REL-11** (must) In a pnpm workspace, publish with `pnpm`, never `npm`.

## Adopt it

|                  | Node.js                     | Python                     |
| ---------------- | --------------------------- | -------------------------- |
| Versions and log | Changesets                  | commitizen (`cz bump`)     |
| Registries       | npm, JSR                    | PyPI                       |
| Check contents   | `pnpm pack --dry-run`       | `uv build`, list the files |
| Publish          | `pnpm publish --provenance` | `uv publish`               |

Both publish from a workflow with `id-token: write` and a protected
environment.

## Examples

    ## 2.0.0 - 2026-03-14

    ### Removed

    - The `--legacy` flag. Use `--format=v1` instead.

## Exceptions

A private package without releases needs no version or changelog.

## Related

- [Commit messages](./commit-messages.md): commitizen reads them.
- [Continuous integration](./continuous-integration.md): the publish workflow.
```

## A derived skill

The steps of `run-quality-checks` cite the IDs of `quality-checks`. `pnpm sync:skills` copies every requirement of the standard, word for word, between the markers (ADR 0007); the steps are written by hand.

```markdown
---
name: run-quality-checks
description: Run the project's fixers and read-only checks, fix what fails, and report what ran. Use after editing files, before each commit, and before marking a pull request ready.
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

- **QC-1** (must) The project has the scripts `lint:fix`, `lint:check`, and `test`. A `*:check` script never changes files. A `*:fix` script can.
- **QC-2** (must) CI runs the same `*:check` scripts and tests, after a frozen install, with the pinned runtime. CI runs no check that is not a script.
- **QC-3** (must) Git hooks fix and check only the staged files, and check the commit message. The full test suite runs in CI, not in a hook.
- **QC-4** (must not) Skip the hooks (`--no-verify`, `LEFTHOOK=0`), or turn off a check to make it pass.
- **QC-5** (must) After a fixer runs, read the diff before you commit. Fixers can change files that you did not edit.
- **QC-6** (must) Report the checks that you ran. Never say that a check passed if it did not run.
- **QC-7** (should) Fix a failure at its cause. An ignore comment names the rule and says why.

<!-- famiglio:requirements:end -->

## Steps

1. Read the scripts in `package.json` or `pyproject.toml`.
2. Run the fixers: `pnpm lint:fix`. Then read `git diff` (QC-5).
3. Run the checks: `pnpm lint:check`, then `pnpm test`.
4. For each failure, fix the cause (QC-7) and run the check again.
5. Report which checks ran, and which did not and why (QC-6).
```
