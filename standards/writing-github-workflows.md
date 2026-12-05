---
id: writing-github-workflows
description: 'Check every pull request automatically.'
labels: [ci, github, quality]
---

# GitHub Actions

> Check every pull request automatically.

---

## Purpose

Problems are found before they reach `main`, and nobody has to remember to run the checks.

## Prerequisites

- The project has scripts for its checks.
- You have read [GitHub Actions security](./securing-github-actions.md).

## Dependencies

- Optional: [actionlint](https://github.com/rhysd/actionlint), which checks the workflow files

---

## Run the checks

### Correct way

- Run them for pull requests and for pushes to `main`.
- Install the dependencies from the lock file.
- Run each check as its own step.

### Bad way

- Running on every push to every branch, which runs everything twice for a pull request.
- Commands that do not exist in `package.json`.

## Save time

### Correct way

Set a time limit for each job, and cancel old runs of the same pull request.

### Bad way

Canceling runs on `main`, where each commit needs a result.

## Rename a check

### Correct way

Change the job's `name` and the required check in the branch ruleset together.

### Bad way

Renaming a job that the ruleset requires. Every pull request then waits for a check that never comes.

---

## Examples

`.github/workflows/check-code-quality.yml`:

```yaml
name: Check Code Quality

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  lint:
    name: Lint
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm run lint:check
```

---

## Verification

Open a pull request, and check that the workflow runs and passes.

## Troubleshooting

| Problem                                     | Solution                                                          |
| ------------------------------------------- | ----------------------------------------------------------------- |
| A required check waits forever              | The job was renamed. Update the required check in the ruleset.    |
| `ERR_PNPM_OUTDATED_LOCKFILE`                | Run `pnpm install` on your computer, and commit `pnpm-lock.yaml`. |
| The workflow does not run on a title change | Add `edited` to the `pull_request` types of that workflow.        |

## Related

- [Workflow names](./naming-github-workflows.md): Name a GitHub Actions workflow after what it does.
- [Renovate](./configuring-renovate.md): Get a pull request when one of your dependencies has an update.
- [Commitlint](./configuring-commitlint.md): Reject commit messages that do not follow the project's format.
