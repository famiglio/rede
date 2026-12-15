# Workflows conventions

How rede applies the [workflows standard](../standards/workflows-conventions.md), which has the rules for the files in [`.github/workflows/`](../.github/workflows/). This page has only what is specific to this repository.

## Actions

Use these actions in the file names, and add a new one to the table when none fits:

| Action     | What it does                                              |
| ---------- | --------------------------------------------------------- |
| `check`    | Finds problems in code, text or workflows                 |
| `test`     | Runs the tests                                            |
| `validate` | Checks configuration files with the tools that read them  |
| `deploy`   | Puts a version online. The target is the environment      |
| `publish`  | Sends a package to a registry. The target is the registry |

There are no `deploy` or `publish` workflows yet.

## Required checks

The [ruleset of `main`](../.github/rulesets/protect-default-branch.json) requires each job by its name. When you change the name of a job, update the ruleset, on GitHub too.

## Steps

A step should call a script of `package.json`, such as `pnpm lint`, so that the same check runs on a computer. Use one step for each check, so that the one that fails is clear.

Renovate updates the pinned actions, and the version in their comments.

## Add a workflow

1. Choose the file name with the standard, and write the matching `name:`.
2. Start from [`check-code-quality.yml`](../.github/workflows/check-code-quality.yml), and change its steps.
3. Run `pnpm lint+fmt:fix`.
4. Add the workflow to the table in [Architecture](architecture.md#checks).
5. Open a pull request. `check-workflows.yml` looks for mistakes and security problems in every workflow.
