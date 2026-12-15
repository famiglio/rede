# Workflows conventions

How to name and write the GitHub Actions workflows in [`.github/workflows/`](../.github/workflows/). **Must** marks a rule, and **should** marks a rule that can have a justified exception.

## Location

GitHub only runs a workflow that sits directly in `.github/workflows/`, never in a folder inside it, and that ends in `.yml` or `.yaml`. Here, the extension must be `.yml`.

## File names

A file name must follow this form, in lowercase with `-` between words:

```text
action[-target].yml
```

| Part   | What it says           | Examples                                |
| ------ | ---------------------- | --------------------------------------- |
| Action | What the workflow does | `check`, `test`, `validate`             |
| Target | What it does it to     | `code-quality`, `pr-title`, `workflows` |

- Put the action first: `check-pr-title.yml`, not `pr-title-check.yml`. Workflows with the same action then stay together in a list.
- Keep the name short. People type it, as in `gh run list --workflow test-coverage.yml`.
- Do not use a generic name, such as `ci.yml`, `main.yml` or `pipeline.yml`. The name must say what the workflow does, so that a failed run is clear without opening it.
- Do not name a file after a tool, such as `eslint.yml`.

Use these actions, and add a new one to the table when none fits:

| Action     | What it does                                              |
| ---------- | --------------------------------------------------------- |
| `check`    | Finds problems in code, text or workflows                 |
| `test`     | Runs the tests                                            |
| `validate` | Checks configuration files with the tools that read them  |
| `deploy`   | Puts a version online. The target is the environment      |
| `publish`  | Sends a package to a registry. The target is the registry |

There are no `deploy` or `publish` workflows yet.

## Display names

- `name:` must say the same as the file name, in title case: `check-pr-title.yml` is `Check PR Title`. Without it, GitHub shows the path of the file.
- Each job must have a short `name:` too, such as `PR title`. The [ruleset of `main`](../.github/rulesets/protect-default-branch.json) requires a check by this name, so do not change it without updating the ruleset, on GitHub too.

## Content

Every workflow must:

- Start with `permissions: contents: read`. Give a job more permissions only when it needs them.
- Pin each action to a full commit SHA, with the version in a comment. Renovate updates both.
- Set `persist-credentials: false` on `actions/checkout`, unless a later step pushes.
- Set `timeout-minutes` on each job.
- Cancel the old runs of a pull request with `concurrency`, but never the runs on `main`.
- Pass text that a person wrote, such as the title of a pull request, through `env:`, never directly into `run:`.

A step should call a script of `package.json`, such as `pnpm lint`, so that the same check runs on a computer. Use one step for each check, so that the one that fails is clear.

## Add a workflow

1. Choose the file name with the form above, and write the matching `name:`.
2. Start from [`check-code-quality.yml`](../.github/workflows/check-code-quality.yml), and change its steps.
3. Run `pnpm lint+fmt:fix`.
4. Add the workflow to the table in [Architecture](architecture.md#checks).
5. Open a pull request. `check-workflows.yml` looks for mistakes and security problems in every workflow.
