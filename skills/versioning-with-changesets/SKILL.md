---
name: versioning-with-changesets
description: Use Changesets to record a release note and a SemVer level in each pull request, then bump versions and write changelogs, in a single package or a monorepo. Covers .changeset/config.json, writing changeset files without the interactive prompt, status, version, and fixed or linked packages. Use when a change to a published package needs a changeset, or when preparing a release.
license: MIT
compatibility: Requires @changesets/cli and @changesets/changelog-github. Tested with 3.1 and 2.0.
metadata:
  author: famiglio
  category: release
---

# Versioning with Changesets

Each pull request that changes a published package adds a small file with the version level and a note for users. At release time, Changesets bumps the versions and writes the changelogs from those files.

## Prerequisites

- Changesets and its GitHub changelog are installed:

  ```bash
  pnpm add -D @changesets/cli @changesets/changelog-github
  ```

- The repository has `.changeset/config.json`. `changeset init` asks questions in version 3, so an agent writes the file itself:

  ```json
  {
    "$schema": "https://unpkg.com/@changesets/config@4.1.0/schema.json",
    "baseBranch": "main",
    "access": "public",
    "changelog": ["@changesets/changelog-github", { "repo": "owner/repo" }],
    "commit": false,
    "fixed": [],
    "linked": [],
    "updateInternalDependencies": "patch",
    "ignore": []
  }
  ```

  `@changesets/changelog-github` links each entry to its pull request and its author. Set `repo` to the GitHub repository.

- `changeset version` needs a `GITHUB_TOKEN` with the `read:user` and `repo:status` permissions, or it fails. In GitHub Actions, pass `${{ secrets.GITHUB_TOKEN }}`. On a computer, a person can run `GITHUB_TOKEN=$(gh auth token) pnpm exec changeset version`.

## Procedure

1. **Add a changeset only when a published package changes for its users.** Skip it for changes to tests, CI, or internal documentation.

2. **Choose the level** with the `versioning-releases` skill: `major` for a breaking change, `minor` for a new feature, `patch` for a fix. Before `1.0.0`, write `minor` for a breaking change: a `major` changeset on `0.4.2` releases `1.0.0`.

3. **Write the file yourself**, never with the interactive prompt. Name it `.changeset/<kebab-case-summary>.md`:

   ```markdown
   ---
   'my-package': minor
   ---

   Add a `--dry-run` flag that shows the result without changing files.
   ```

   Write for the people who use the package, in the imperative. Add the migration steps for a `major` change.

4. **In a monorepo**, list each changed package in the same file. Put packages that must always share one version in `fixed`.

5. **Before a release, check the plan:**

   ```bash
   pnpm exec changeset status
   ```

6. **Release only when the user asks.** `changeset version` bumps the versions, writes `CHANGELOG.md`, and deletes the changeset files: show the user the result. A person runs `changeset publish` (see the `publishing-to-npm` skill).

## Verification

```bash
pnpm exec changeset status
```

It lists the right packages with the right levels.
