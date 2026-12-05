---
name: update-dependencies
description: Review, verify, and merge dependency updates - Renovate or Dependabot pull requests, security fixes, and manual major upgrades - without letting unreviewed install scripts or several majors in. Use when reviewing a dependency pull request, fixing a security advisory, or upgrading a package by hand.
license: MIT
compatibility: Requires git >= 2.40 and the project's package manager.
metadata:
  author: famiglio
  category: workflow
---

# Update Dependencies

Update dependencies in small, regular steps, so each change is easy to check and to revert.

## Prerequisites

- CI runs the checks and tests on every dependency pull request.

## Procedure

1. **Sort the updates:**

   | Update                        | What to do                                             |
   | ----------------------------- | ------------------------------------------------------ |
   | High or critical security fix | Merge it as soon as it is verified, before other work. |
   | Patch or minor                | Review them grouped, once a week.                      |
   | Major                         | One pull request each. Read the migration guide first. |

2. **Read the lock file diff**, not only the CI result. Look for new packages that you do not expect, and for packages that need an install script. pnpm runs install scripts only for the packages in `allowBuilds`: approve a new one only after you check it.

3. **For a major upgrade:**
   - Read the release notes and the migration guide.
   - Check the peer dependencies, the Node.js `engines`, and the TypeScript version.
   - Change the code, the configuration, and the tests in the same branch, and run all the checks.
   - Tell the user what changed. A person merges it.

4. **Keep shared versions in one place**, such as the catalog in `pnpm-workspace.yaml`, instead of different versions in each `package.json`.

5. **Update the Python packages that pnpm installs by hand.** Renovate cannot update `pylock.toml`. Follow the `managing-python-dependencies-with-pnpm` skill: `pnpm outdated`, a release at least 3 days old, then `pnpm update --latest pypi:<name>`.

6. **Write down every version you hold back**, with the reason and when to remove it: in the Renovate rule's `description`, or in an issue.

## Verification

```bash
git diff --stat -- package.json pnpm-workspace.yaml pnpm-lock.yaml
pnpm install --frozen-lockfile
pnpm audit --audit-level=high
```

Then run the checks and tests of the project. `pnpm audit` reports no new high or critical problems.
