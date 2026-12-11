# Renovate

[Renovate](https://docs.renovatebot.com/) keeps the dependencies of this repository up to date by opening pull requests for npm packages, Node.js versions, and GitHub Actions. It runs as a GitHub app on Mend's servers; the CLI is only needed to validate or preview configuration changes locally.

## The GitHub app

The [Renovate app](https://github.com/apps/renovate) is installed on the `famiglio` organization. [`.github/renovate.json5`](../../.github/renovate.json5) configures it ([DP-9](../standards/dependencies.md)):

- Opens pull requests on Mondays before 6am UTC with the `dependencies` label.
- Waits 3 days after a release before proposing it (`minimumReleaseAge: '3 days'`, `internalChecksFilter: 'strict'`, `internalChecksAsSuccess: true`, and `prCreation: 'not-pending'`), strictly longer than pnpm's release delay ([DP-7](../standards/dependencies.md)).
- Groups `minor` and `patch` updates for npm packages and GitHub Actions, pins GitHub Actions to commit SHAs ([CI-9](../standards/continuous-integration.md)), and never automerges major updates ([DP-10](../standards/dependencies.md), [DP-12](../standards/dependencies.md)).
- Refreshes transitive dependencies in `pnpm-lock.yaml` weekly (`:maintainLockFilesWeekly`).
- Bumps ranges in the `pnpm-workspace.yaml` catalog (`rangeStrategy: 'bump'`), widens explicit `peerDependencies` ranges (`rangeStrategy: 'widen'`), keeps `.nvmrc` major-only (`rangeStrategy: 'replace'`), and leaves `engines` manual (`enabled: false`).
- Skips `@typescript/native` nightly `-dev.` builds ([DP-13](../standards/dependencies.md)), and gates `typescript` minor and major `peerDependencies` widening on the Dependency Dashboard until `typescript-eslint` supports them.
- Formats commit headers as `build:` (or `ci:` for GitHub Actions) with no scope so they pass `@famiglio/commitlint-config` ([CM-3](../standards/commit-messages.md), [DP-9](../standards/dependencies.md)).

Renovate maintains an open **Dependency Dashboard** issue in the repository listing pending updates and approval checkboxes.

## Open the Mend dashboard

Mend shows Renovate runs, logs, and repository access:

1. Open [developer.mend.io](https://developer.mend.io/).
2. Sign in with GitHub.
3. Select the `famiglio` organization, then `spellbook`.

Read the job logs there if Renovate stops opening pull requests or updating the Dependency Dashboard.

## Install the CLI

The CLI runs from the `renovate` npm package with Node.js:

```sh
npx --package renovate -- renovate-config-validator --version
```

Or install it globally:

```sh
npm install --global renovate
```

## Sign in

The GitHub app requires no personal login. The local CLI needs a GitHub token only when looking up versions with `--platform=local`; pass the token from `gh` in the command environment without storing it in any file:

```sh
GITHUB_COM_TOKEN="$(gh auth token)" pnpm preview:updates:dependencies
```

The configuration validator needs no token.

## Validate the configuration

After changing [`.github/renovate.json5`](../../.github/renovate.json5), validate it from the repository root:

```sh
npx --package renovate -- renovate-config-validator --strict
```

Omit the filename so the validator checks `.github/renovate.json5` as a repository configuration rather than a global server config. `--strict` also rejects deprecated options.

## Try it locally

To inspect the updates Renovate would propose without opening branches or pull requests, run [`package.json`](../../package.json)'s preview script with debug logging:

```sh
GITHUB_COM_TOKEN="$(gh auth token)" LOG_LEVEL=debug pnpm preview:updates:dependencies
```

It reads the repository configuration and manifests, resolves available versions, and prints the plan without modifying files.
