---
id: configuring-renovate
description: 'Get a pull request when one of your dependencies has an update.'
labels: [tooling, dependencies, ci]
---

# Renovate

> Get a pull request when one of your dependencies has an update.

---

## Purpose

With [Renovate](https://docs.renovatebot.com/), you do not have to look for updates yourself.

## Prerequisites

- The [Renovate app](https://github.com/apps/renovate) can access the repository.
- CI runs on every pull request.

## Dependencies

- Optional: `renovate-config-validator`, from the `renovate` package, which checks the configuration

---

## Limit the noise

### Correct way

Group the small updates, and run once a week.

### Bad way

One pull request for each small update, at any time of day.

## Update safely

### Correct way

Wait a few days after each release, and review major updates yourself. See [Dependency updates](./updating-dependencies.md).

### Bad way

Merging major updates automatically.

## Match your commit rules

### Correct way

Set the commit type, and remove the scope, so the messages pass [Commitlint](./configuring-commitlint.md):

```json5
semanticCommitType: 'build',
semanticCommitScope: null,
```

### Bad way

Keeping the default `chore(deps): …`. `@famiglio/commitlint-config` rejects the `deps` scope.

---

## Examples

`.github/renovate.json5`:

```json5
{
  $schema: 'https://docs.renovatebot.com/renovate-schema.json',
  extends: ['config:recommended', 'helpers:pinGitHubActionDigests'],
  schedule: ['before 6am on monday'],
  minimumReleaseAge: '3 days',
  prCreation: 'not-pending',
  rangeStrategy: 'bump',
  semanticCommitType: 'build',
  semanticCommitScope: null,
  packageRules: [
    {
      matchManagers: ['npm'],
      matchUpdateTypes: ['minor', 'patch'],
      groupName: 'npm non-major dependencies',
    },
  ],
}
```

---

## Verification

After the next run, the repository has an issue called "Dependency Dashboard".

## Troubleshooting

| Problem                         | Solution                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| There are no pull requests      | Look in the Dependency Dashboard. The updates may wait for the schedule or the release age. |
| pnpm cannot install the update  | Make `minimumReleaseAge` in Renovate longer than in pnpm.                                   |
| Commitlint rejects the PR title | Set `semanticCommitType` and `semanticCommitScope: null`.                                   |

## Related

- [Dependency updates](./updating-dependencies.md): Update dependencies in small, regular steps.
- [pnpm](./managing-pnpm-dependencies.md): Install JavaScript packages, and manage projects that contain several packages.
