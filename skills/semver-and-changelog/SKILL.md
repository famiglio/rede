---
name: semver-and-changelog
description: Choose the SemVer level of a release, including the rules before 1.0.0 and for prereleases, tag releases, and write changelog entries for users. Use when deciding a version bump, writing a changeset or CHANGELOG.md entry, or tagging a release.
license: MIT
metadata:
  author: famiglio
  category: release
---

# Versions and Changelogs

The version number tells users how risky an update is. The changelog tells them what they gain and what they must change.

## Prerequisites

- The package publishes releases. Skip this skill for a private package without releases.

## Procedure

1. **Decide whether the change breaks users.** Breaking: removing or renaming an option, an export, or a command; changing a schema or an output that tools read; raising the minimum Node.js version.

2. **Choose the level:**

   | Change                            | From `1.4.2` | From `0.4.2` |
   | --------------------------------- | ------------ | ------------ |
   | A breaking change                 | `2.0.0`      | `0.5.0`      |
   | A new feature that breaks nothing | `1.5.0`      | `0.4.3`      |
   | A bug fix                         | `1.4.3`      | `0.4.3`      |

   With Changesets, write `minor` for a breaking change before `1.0.0`: a `major` changeset on `0.4.2` releases `1.0.0`.

3. **Deprecate before removing** when you can, and give the migration steps.

4. **Write the changelog for the reader,** newest first, with the date:

   ```markdown
   ## 2.0.0 - 2026-03-14

   ### Removed

   - The `--legacy` flag. Use `--format=v1` instead.

   ### Added

   - A `--dry-run` flag that shows the result without changing files.
   ```

   Use the sections `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, and `Security`, or the format that Changesets writes.

5. **Tag with `v`,** as in `v1.4.0`. Never move a published tag. Publish prereleases, such as `1.5.0-alpha.1`, under a tag such as `next`.

## Verification

```bash
node -e "const v = require('./package.json').version; if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/.test(v)) { console.error('Not SemVer:', v); process.exit(1) } console.log('SemVer:', v)"
git tag --sort=-v:refname | head -n 5
```

The version is valid SemVer, and it is higher than the latest tag.
