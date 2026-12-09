---
name: configure-renovate
description: Set up Renovate in .github/renovate.json5 - a weekly schedule, a release delay longer than pnpm's, grouped minor and patch updates, pinned GitHub Action digests, and commit messages that pass Commitlint - so that dependency updates arrive as small, reviewable pull requests. Use when the user adds or changes renovate.json5, sets up dependency updates, or a Renovate pull request fails the PR title check or proposes versions pnpm refuses.
license: MIT
compatibility: Requires the Renovate GitHub app on the repository.
metadata:
  author: famiglio
  standard: dependencies
---

# Configure Renovate

Let Renovate propose the updates of the dependencies standard, from the template of this skill, in one configuration file.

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
- **DP-14** (should) Turn on Dependabot alerts, and keep Renovate the only tool that opens updates: no Dependabot version or security updates.
- **DP-15** (should) Review each dependency change with the Socket Security app, which flags malware, new install scripts, typosquats and new maintainers in pull requests (DP-1, DP-11). A malware alert blocks the merge.

<!-- famiglio:requirements:end -->

## Steps

1. **Check the app:** the [Renovate app](https://github.com/apps/renovate) can access the repository, in the repository settings under GitHub Apps. Ask the user to install it otherwise, together with the [Socket Security app](https://github.com/apps/socket-security), which reviews the dependency changes of each update (DP-15).
2. **Keep one configuration** (DP-9). Look for `renovate.json`, `renovate.json5`, `.github/renovate.json5` and a `renovate` field in `package.json`, and merge them into `.github/renovate.json5`.
3. **Apply the template** [assets/renovate.json5](assets/renovate.json5): copy it to `.github/renovate.json5` when the repository has no configuration, or merge its settings into the consolidated `.github/renovate.json5` from step 2 so existing project rules and documented exceptions (such as `allowedVersions`, DP-13) stay intact. Keep its parts:
   - `schedule`: once a week (DP-9).
   - `minimumReleaseAge`: read the package manager's configured release delay first (`minimumReleaseAge` in `pnpm-workspace.yaml`, 1 day by default, or `exclude-newer` in `pyproject.toml`, `'3 days'` under PY-5) and set Renovate's `minimumReleaseAge` strictly longer than it (for example `'3 days'` for pnpm's 1-day default, or `'4 days'` when uv waits 3 days), with `internalChecksAsSuccess: true` and `prCreation: 'not-pending'` (DP-7).
   - `helpers:pinGitHubActionDigests`, which pins the actions to a commit SHA with the version in a comment (CI-9).
   - `semanticCommitType: 'build'` with no scope, and `ci` for the workflows, so that the titles pass `@famiglio/commitlint-config` (DP-9, CM-3).
   - The `packageRules` that group the minor and patch updates (DP-10). Never automerge a major update (DP-12).
4. **Remove the rules that do not apply,** such as the `@famiglio` group in a project without spellbook packages, and the `nvm` rule without `.nvmrc`.
5. **Write the reason of every exception** in its `description`, such as a version held back, and when to remove it (DP-13).
6. **Commit** the file with the `commit-change` skill.
7. **Check** it with the Renovate validator, after the user agrees to download it:

   ```sh
   pnpm dlx --package renovate renovate-config-validator .github/renovate.json5
   ```

   After the next run, the repository has a "Dependency Dashboard" issue, and every Renovate pull request title passes the PR title check.
