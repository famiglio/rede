---
description: Review the open dependency updates, check each one, and advise which are safe to merge.
skills:
  - update-dependencies
  - secure-dependencies
  - run-quality-checks
---

# Review dependency updates

Review the open dependency updates of this repository.

1. List the open Renovate or Dependabot pull requests, and the outdated dependencies that have none.
2. Review each update with the `update-dependencies` skill: read its changelog, look for breaking changes, and check new install scripts with the `secure-dependencies` skill.
3. Run every check with the `run-quality-checks` skill on each update.

Do not merge. Show me one table: package, from, to, risk, checks, and your advice. Fix the code for the updates that I approve.
