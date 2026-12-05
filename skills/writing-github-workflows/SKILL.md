---
name: writing-github-workflows
description: Write GitHub Actions workflows that check every pull request - precise triggers, canceled stale runs, pinned actions, least-privilege permissions, frozen installs, one step per check, and time limits. Use when creating or changing a workflow in .github/workflows/, or when a CI check behaves unexpectedly.
license: MIT
compatibility: Optional - actionlint, to check workflow files.
metadata:
  author: famiglio
  category: tooling
---

# Writing GitHub Workflows

Run the project's checks on every pull request and every push to `main`, fast and the same way each time.

## Prerequisites

- Follow the `securing-github-actions` and `naming-github-workflows` skills.
- Read `package.json`, the lock file, and `.nvmrc` or `engines`, to find the package manager, the scripts, and the Node.js version. Never invent a command that the project does not have.

## Procedure

1. **Trigger on pull requests and on pushes to `main`** only. A push to every branch runs everything twice for a pull request.

2. **Cancel old runs of a pull request, never of `main`:**

   ```yaml
   concurrency:
     group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
     cancel-in-progress: ${{ github.event_name == 'pull_request' }}
   ```

3. **Give each job a `name` and a `timeout-minutes`.** The job name is the check name that the branch ruleset requires: renaming it makes the required check wait forever.

4. **Set up the same way as on a computer:**

   ```yaml
   permissions:
     contents: read

   jobs:
     lint:
       name: Lint
       runs-on: ubuntu-latest
       timeout-minutes: 10
       steps:
         - uses: actions/checkout@<full commit SHA> # v7.0.1
           with:
             persist-credentials: false
         - uses: pnpm/action-setup@<full commit SHA> # v6.1.1
         - uses: actions/setup-node@<full commit SHA> # v7.1.0
           with:
             node-version-file: .nvmrc
             cache: pnpm
         - run: pnpm install --frozen-lockfile
         - run: pnpm run lint:check
   ```

   Pin each action to a full commit SHA, with the version in a comment, so Renovate can update it.

5. **Run each check as its own step** (lint, types, build, tests), so the failing one is clear.

6. **Upload diagnostics only on failure,** with a short retention:

   ```yaml
   - if: failure()
     uses: actions/upload-artifact@<full commit SHA> # v4
     with:
       name: playwright-report
       path: playwright-report/
       retention-days: 7
   ```

7. **Keep publishing and deploying in their own workflows,** with environments and approvals.

8. **If pull requests are squash-merged, check their title** with Commitlint (see the `configuring-commitlint` skill).

## Verification

- Run `actionlint` if it is installed, and fix what it reports.
- Push the branch, and check the run on GitHub with `gh pr checks --watch`.
- Never say that a workflow ran if you only checked the file.
