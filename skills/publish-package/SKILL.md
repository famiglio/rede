---
name: publish-package
description: Publish a package to npm, JSR or PyPI from CI with trusted publishing and provenance - check the package contents, dry-run, write the publish workflow that runs on a tag in a protected environment, and leave the tag and the approval to a person. Use when the user asks to publish a package, set up npm, JSR or PyPI publishing, trusted publishing or provenance, or when a published package holds files it should not.
license: MIT
compatibility: Requires a GitHub repository, and an account on the registry where a person sets up the trusted publisher.
metadata:
  author: famiglio
  standard: releases
---

# Publish Package

Publish a released version from CI, never from a computer, as the releases standard says. An agent prepares and checks; a person approves the publish (RL-15).

<!-- famiglio:requirements:start releases -->
<!-- Copied from the releases standard by `pnpm sync:skills`. Do not edit. -->

- **RL-1** (must) From `1.0.0`, release a breaking change as `major`, a compatible feature or a deprecation as `minor`, and a compatible fix as `patch`.
- **RL-2** (must) Before `1.0.0`, release a breaking change or a feature as `minor`, and a fix as `patch`. Never reach `1.0.0` by mistake: no `major` changeset on `0.x`, and `major_version_zero = true` with commitizen.
- **RL-3** (must) Treat as breaking: removing or renaming an option, an export or a command, changing a schema or an output that tools read, and raising the minimum runtime version.
- **RL-4** (should) Deprecate before removing, and give the migration steps.
- **RL-5** (must) Change the version and the changelog in a pull request, with Changesets or commitizen, never by hand in one file.
- **RL-6** (must) Keep `CHANGELOG.md` newest first, with ISO dates, and say what changes for the reader and how to migrate.
- **RL-7** (must not) Paste raw commit messages, such as "fix tests" or "wip", into the changelog.
- **RL-8** (must) Add a changeset only when a published package changes for its users, not for tests, CI or internal documentation.
- **RL-16** (should) With Changesets, install the changeset-bot app, which comments on a pull request that has no changeset. Ignore its comment on a change that RL-8 leaves out.
- **RL-9** (must) Tag the release commit on `main` after the merge, with a `v` prefix, as in `v1.4.0`. Never move or delete a published tag.
- **RL-10** (must) Read the contents of the package before publishing it: no secrets, coverage reports, build leftovers or internal documents.
- **RL-11** (must) Publish from CI with trusted publishing and provenance, except for a registry's first release where trusted publishing cannot be configured before the package exists. Never keep a registry token in a repository secret or on a computer.
- **RL-12** (must) Publish a prerelease, such as `1.5.0-alpha.1`, under its own tag, never `latest`.
- **RL-13** (must) Publish a pnpm workspace with `pnpm publish`, which replaces the `workspace:` and `catalog:` versions.
- **RL-14** (should) Upload a new Python package, or a new publishing workflow, to TestPyPI first.
- **RL-15** (must not) Let an agent tag, publish or push a release without a person's approval.

<!-- famiglio:requirements:end -->

## Steps

1. **Start from a prepared release:** the version and the changelog are merged, with the `prepare-release` skill, and CI passes on `main`.
2. **Follow the guide of the registry:**

   | Registry | Follow                                   |
   | -------- | ---------------------------------------- |
   | npm      | [references/npm.md](references/npm.md)   |
   | JSR      | [references/jsr.md](references/jsr.md)   |
   | PyPI     | [references/pypi.md](references/pypi.md) |

3. **Read the contents of the package** and show them to the user using the command for the package's registry (RL-10): no secrets, coverage reports, build leftovers or internal documents.

   ```sh
   # npm
   pnpm pack --dry-run
   
   # JSR
   pnpm dlx jsr publish --dry-run
   
   # PyPI
   rm -rf dist && uv build && python3 -m zipfile -l dist/*.whl && tar tzf dist/*.tar.gz
   ```

4. **Write the publish workflow** from the registry guide in step 2 (`references/npm.md`, `references/jsr.md`, or `references/pypi.md`), in its own file such as `.github/workflows/publish-npm.yml` (CI-7): set top-level `permissions: {}` (CI-8), a stable job `name` and `timeout-minutes` (CI-2), a `v*` tag trigger, an environment with required reviewers (CI-14), `id-token: write` on the publish job only (CI-13), SHA-pinned actions with `persist-credentials: false` (CI-9, CI-10), and trusted publishing with provenance (RL-11). Audit the workflow with the `audit-github-actions` skill and merge it to `main` before pushing any release tag.
5. **Tell the user the registry settings** to change: the trusted publisher on the registry, for the repository, the workflow file and the environment. Never create or store a registry token.
6. **Dry-run the publish** in the workflow or on the computer, such as `pnpm publish --dry-run`, `pnpm dlx jsr publish --dry-run` or `uv publish --dry-run`. A new Python package, or a new workflow, goes to TestPyPI first (RL-14).
7. **Hand over:** a person pushes the tag (RL-9) and approves the environment. Never tag or publish yourself (RL-15).
8. **Check** the release on the registry, as the guide of the registry says: the version matches the tag, a prerelease is not on `latest` (RL-12), and the package installs in an empty folder.

## References

| File                          | Read it to                                       |
| ----------------------------- | ------------------------------------------------ |
| [npm.md](references/npm.md)   | Publish to npm with `pnpm publish --provenance`. |
| [jsr.md](references/jsr.md)   | Publish TypeScript source to JSR.                |
| [pypi.md](references/pypi.md) | Publish to PyPI with uv and trusted publishing.  |
