---
description: Choose the version of the next release from the changes since the last tag, and write the changelog entry for users.
argument-hint: '<package>'
skills:
  - version-release
  - version-with-changesets
  - version-with-commitizen
---

# Prepare a release

Prepare the next release of `<package>`.

1. List the changes since the last tag, and choose the SemVer level with the `version-release` skill. Tell me why, and name every breaking change.
2. Bump the version and write the changelog with the tool of the project: the `version-with-changesets` skill for Changesets, or the `version-with-commitizen` skill for commitizen.
3. Write the changelog entry for users: what changed for them, and what they must do to upgrade.

Do not tag, publish, or push to `main`. Open a pull request, and tell me the command to publish after it is merged.
