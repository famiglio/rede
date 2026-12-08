---
name: update-dependencies
description: Add, update or remove dependencies safely - sort the updates, merge security fixes first, review minor and patch updates grouped and each major on its own, read the lock file diff, approve install scripts, audit, and write down every version held back. Use when the user asks to add, update, upgrade or remove a package, reviews a Renovate pull request, pnpm audit reports an advisory, or pnpm refuses a version or an install script.
license: MIT
compatibility: Requires pnpm, or uv for Python projects.
metadata:
  author: famiglio
  standard: dependencies
---

# Update Dependencies

Change the dependencies of a project in small, reviewed steps from the lock file, as the dependencies standard says.

<!-- famiglio:requirements:start dependencies -->
<!-- Copied from the dependencies standard by `pnpm sync:skills`. Do not edit. -->

- **DP-1** (must) Add a dependency only when the platform or an existing dependency cannot do the job, after checking who publishes it and what it brings. Remove the unused ones.
- **DP-2** (must) Commit the lock file with every change to a manifest, and install in CI with `pnpm install --frozen-lockfile` or `uv sync --locked`.
- **DP-3** (must) Allow install scripts only for reviewed packages, in `allowBuilds` of `pnpm-workspace.yaml`.
- **DP-4** (must) In a workspace, add a dependency to the package that uses it, keep shared versions in the catalog with `catalog:`, and reference workspace packages with `workspace:*`.
- **DP-5** (should) Use `peerDependencies` for packages that the host provides, such as `eslint` for an ESLint plugin.
- **DP-6** (must not) Commit binaries or build output, except intended assets.
- **DP-7** (must) Wait before installing new versions: keep pnpm's `minimumReleaseAge` or uv's `exclude-newer`, and set Renovate's `minimumReleaseAge` longer.
- **DP-8** (must) Audit in CI with `pnpm audit --audit-level=high` or `uv audit --locked`, and fix high and critical advisories, or write down why they do not apply.
- **DP-9** (must) Configure Renovate in one file, `.github/renovate.json5`, with a weekly schedule, pinned action digests, and commit messages that pass Commitlint.
- **DP-10** (must) Merge a verified high or critical security fix at once, review minor and patch updates grouped, and each major update on its own, after reading its migration guide.
- **DP-11** (must) Read the lock file diff of an update, not only the CI result, and look for unexpected packages and install scripts.
- **DP-12** (must not) Merge major updates automatically.
- **DP-13** (must) Write down every version held back, or let in before the release delay, with the reason and when to remove it.

<!-- famiglio:requirements:end -->

## Steps

1. **Check that a new dependency is needed** (DP-1): the platform or an existing dependency cannot do the job, and the package comes from the publisher you expect. Follow [references/security.md](references/security.md).
2. **Add or remove it** with the package manager, never by editing the lock file, as [references/pnpm.md](references/pnpm.md) says:

   ```sh
   pnpm add -D <package>
   pnpm remove <package>
   ```

3. **Sort the updates** (DP-10):

   | Update                        | What to do                                                |
   | ----------------------------- | --------------------------------------------------------- |
   | High or critical security fix | Merge it as soon as it is verified, before other work.    |
   | Minor or patch                | Review them grouped, once a week.                         |
   | Major                         | One pull request each, after reading the migration guide. |

4. **Read the lock file diff,** not only the CI result (DP-11). Look for packages you do not expect, and for new install scripts:

   ```sh
   git diff -- pnpm-lock.yaml
   ```

   Approve an install script in `allowBuilds` only after reading what it does (DP-3).

5. **For a major update,** read the release notes and the migration guide, check the peer dependencies, `engines` and the TypeScript version, and change the code, the configuration and the tests on the same branch.
6. **Write down every version held back,** or let in before the release delay, with the reason and when to remove it, in the Renovate rule's `description` or in an issue (DP-13).
7. **Check** the install, the audit, and the project's checks and tests:

   ```sh
   pnpm install --frozen-lockfile
   pnpm audit --audit-level=high
   pnpm lint+fmt:check
   pnpm test
   ```

   `pnpm audit` reports no high or critical advisory, or each one has a written reason (DP-8). A person merges the pull request (IW-12).

## References

| File                                  | Read it to                                                  |
| ------------------------------------- | ----------------------------------------------------------- |
| [pnpm.md](references/pnpm.md)         | Add, remove and organize dependencies with pnpm.            |
| [security.md](references/security.md) | Check a new dependency, and the supply chain, also with uv. |
