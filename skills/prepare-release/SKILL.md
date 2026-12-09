---
name: prepare-release
description: Prepare a release - list the changes since the last tag, decide which ones break users, choose the SemVer level, bump the version and write the changelog with Changesets or commitizen in a pull request, and hand the tag to a person. Use when the user asks to release, bump the version, write the changelog or add a changeset, or when a change to a published package needs a changeset.
license: MIT
compatibility: Requires Git, and Changesets or commitizen in the project.
metadata:
  author: famiglio
  standard: releases
---

# Prepare Release

Turn the changes since the last release into a version and a changelog that users can trust, as the releases standard says. A person approves, tags and publishes the release (RL-15).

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

1. **Find the release tool:** `.changeset/config.json` means Changesets, `[tool.commitizen]` in `pyproject.toml` means commitizen. If the user asks only for a changeset, first check RL-8 eligibility (skip tests, CI, and internal documentation), add it with [references/changesets.md](references/changesets.md), and stop unless the user also asks for a release or version bump. Skip this skill for a package that is never released.
2. **List the changes** since the last tag, or the full history for a first release with no tags yet:

   ```sh
   last_tag=$(git describe --tags --abbrev=0 2> /dev/null || true)
   if [ -n "$last_tag" ]; then
     git log --oneline "$last_tag"..HEAD
   else
     git log --oneline HEAD
   fi
   ```

3. **Find the breaking changes** (RL-3): a removed or renamed option, export or command, a changed schema or output that tools read, and a raised minimum runtime version. Deprecate before removing when you can, and write the migration steps (RL-4).
4. **Choose the level** (RL-1, RL-2), and tell the user which one and why:

   | Change                            | From `1.4.2` | From `0.4.2` |
   | --------------------------------- | ------------ | ------------ |
   | A breaking change                 | `2.0.0`      | `0.5.0`      |
   | A new feature that breaks nothing | `1.5.0`      | `0.5.0`      |
   | A bug fix                         | `1.4.3`      | `0.4.3`      |

5. **Bump the version and write the changelog** with the project's tool, on a branch, never by hand (RL-5): follow [references/changesets.md](references/changesets.md) or [references/commitizen.md](references/commitizen.md).
6. **Write the changelog for the reader** (RL-6, RL-7): newest first, with the ISO date, in the sections `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` and `Security`, or the format that Changesets writes. Say what changes and how to migrate; never paste raw commit messages.

   ```markdown
   ## 2.0.0 - 2026-03-14

   ### Removed

   - The `--legacy` flag. Use `--format=v1` instead.
   ```

7. **Open a pull request** with the bump, with the `plan-work-in-issues` skill. After a person merges it, give them the commands to resolve and tag the release pull request's merge commit on `main` explicitly, rather than the moving tip of `main` (RL-9):

   ```sh
   git fetch origin
   pr_number=<pr-number>
   merge_sha=$(gh pr view "$pr_number" --json mergeCommit --jq .mergeCommit.oid)
   release_version=<selected-version>
   test -n "$merge_sha" &&
     git tag -a "v$release_version" "$merge_sha" -m "Release v$release_version" &&
     git push origin "v$release_version"
   ```

   The tag starts the publish workflow of the `publish-package` skill.

8. **Check** the version:

   ```sh
   git tag --sort=-v:refname | head -n 5
   ```

   The new version is valid SemVer and higher than the latest tag, and the changelog says what changed for users and how to upgrade.

## References

| File                                      | Read it to                                   |
| ----------------------------------------- | -------------------------------------------- |
| [changesets.md](references/changesets.md) | Version a pnpm package or workspace.         |
| [commitizen.md](references/commitizen.md) | Version from the commit messages, in Python. |
