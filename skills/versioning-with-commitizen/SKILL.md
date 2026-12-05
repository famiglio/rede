---
name: versioning-with-commitizen
description: Release with commitizen, the Python tool on PyPI, which reads Conventional Commits, bumps the version in every file that holds it, and writes CHANGELOG.md. Covers [tool.commitizen], version providers, version_files, tag_format, major_version_zero, the incremental changelog, and releases on a protected main with squash merges. Use when setting up commitizen, preparing a release, or when cz bump picks the wrong version.
license: MIT
compatibility: Requires commitizen 4 on PyPI, installed with uv, and Git. Tested with 4.20.
metadata:
  author: famiglio
  category: release
---

# Versioning with commitizen

[commitizen](https://commitizen-tools.github.io/commitizen/) works out the next version from the Conventional Commits since the last tag, writes it in every file that holds the version, and adds the release to `CHANGELOG.md`. It works for Python and Node.js projects.

The npm package also named `commitizen` is a different tool, a commit prompt: see the `configuring-czg` skill. Both install a `cz` command, so run this one with `uv run cz`.

## Prerequisites

- The commits on `main` follow Conventional Commits (see the `writing-commit-messages` skill). With squash merges, the pull request titles become those commits, so check the titles in CI.
- uv manages the Python tools (see the `configuring-uv` skill).

## Procedure

1. **Install commitizen** in the dev group, pinned:

   ```bash
   uv add --dev 'commitizen==4.20.1'
   ```

2. **Configure it** in `pyproject.toml`. Choose the version provider from the file that owns the version:

   | Project                     | `version_provider` | `version_scheme` |
   | --------------------------- | ------------------ | ---------------- |
   | Python, `[project].version` | `pep621` or `uv`   | `pep440`         |
   | Node.js, `package.json`     | `npm`              | `semver2`        |
   | Only tags, no version file  | `scm`              | `semver2`        |

   ```toml
   [tool.commitizen]
   name = 'cz_conventional_commits'
   version_provider = 'npm'
   version_scheme = 'semver2'
   tag_format = 'v$version'
   major_version_zero = true
   update_changelog_on_bump = true
   changelog_incremental = true
   version_files = [
     'src/my_package/__init__.py:__version__',
     'plugin.json:"version"',
   ]
   ```

   - `version_files` lists the other files that hold the version, as `path:regex`. commitizen replaces the version only on the lines that match the regex.
   - `tag_format` must match the existing tags, or commitizen reads the whole history as unreleased.
   - `major_version_zero = true` keeps a breaking change at a minor release before `1.0.0`. Remove it to release `1.0.0`.
   - `changelog_incremental = true` adds each release to `CHANGELOG.md` and keeps the edits made by hand.

3. **Preview the release:**

   ```bash
   uv run cz bump --dry-run --yes
   ```

   It prints the new version, the tag, and the changelog. Check that the level matches the changes with the `versioning-releases` skill. Force a level with `--increment MINOR`.

4. **On a protected `main`, bump on a branch without committing or tagging:**

   ```bash
   uv run cz bump --version-files-only --yes
   ```

   Open a pull request with the result. After a person merges it, tag the merge commit on `main`. A tag made on the branch points to a commit that the squash merge leaves out of `main`.

   Without branch protection, `uv run cz bump --yes` commits and tags, and `git push --follow-tags` publishes both.

5. **Release only when the user asks.** Never push a tag or publish a package without approval.

## Verification

```bash
uv run cz bump --dry-run --yes
uv run cz version --project
```

The first command proposes the expected version. After the bump, the second prints it, and every file in `version_files` has it.
