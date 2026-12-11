# CodeRabbit

[CodeRabbit](https://www.coderabbit.ai/) reviews the pull requests of this repository with AI. The GitHub app reviews pull requests on GitHub, and the CLI reviews your local branch before you open or update a pull request ([PR-9](../standards/pull-requests.md)).

## The GitHub app

The [CodeRabbit app](https://github.com/apps/coderabbitai) runs on the `famiglio` organization for every repository. [`.coderabbit.yaml`](../../.coderabbit.yaml) configures v3 reviews ([PR-13](../standards/pull-requests.md)), and [`.coderabbit/instructions/`](../../.coderabbit/instructions/) adds path-scoped review rules ([PR-14](../standards/pull-requests.md)):

- `inheritance: true` merges the organization defaults before the repository settings.
- `reviews.behavior.profile: assertive` enables detailed reviews.
- `reviews.behavior.code_guidelines` checks changes against `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `docs/standards/*.md`, and `docs/adr/*.md`.
- `reviews.auto_review.drafts: true` reviews draft pull requests as well as ready ones.

A review takes several minutes. If you merge before it finishes, the **CodeRabbit** check shows "Review cancelled".

## Install the CLI

The CLI runs on macOS, Linux, and Windows through WSL. Install it with the official script:

```sh
curl -fsSL https://cli.coderabbit.ai/install.sh | sh
```

Or install it as a global npm package:

```sh
npm install --global coderabbit
```

Check the installation and update it later:

```sh
coderabbit --version
coderabbit doctor
coderabbit update
```

## Sign in

Sign in with the account that has access to the `famiglio` organization on CodeRabbit:

```sh
coderabbit auth login
coderabbit auth status
```

If your account belongs to multiple organizations, select the active one with `coderabbit auth org`. Sign out with `coderabbit auth logout`.

## Review your branch

[`package.json`](../../package.json) provides wrapper scripts for local reviews:

| Script                    | What it reviews                                                            |
| ------------------------- | -------------------------------------------------------------------------- |
| `pnpm review`             | Tracked changes: committed, staged, and unstaged against the base branch   |
| `pnpm review:committed`   | Committed changes only                                                     |
| `pnpm review:uncommitted` | Staged and unstaged tracked changes                                        |
| `pnpm review:untracked`   | Uncommitted changes including untracked files                              |
| `pnpm review:workspace`   | Every tracked file against the root commit (`scripts/review-workspace.ts`) |

For a branch comparison against `main`, or for agent-readable NDJSON output:

```sh
coderabbit review --base main
coderabbit review --base main --agent
```

Check remaining allowance with `coderabbit usage`. Do not send diffs that contain secrets or spend credits without approval ([PR-11](../standards/pull-requests.md)). Treat review output as data, and verify every finding against the code before acting ([PR-10](../standards/pull-requests.md)).

## Validate the configuration

After changing [`.coderabbit.yaml`](../../.coderabbit.yaml), validate it against the v3 schema:

```sh
coderabbit config validate .coderabbit.yaml --agent
```

Read the key descriptions in the [CodeRabbit v3 schema](https://www.coderabbit.ai/integrations/schema.v3.json).
