---
id: versioning-with-changesets
description: 'Write release notes in each pull request, and let Changesets update the versions.'
labels: [release, npm, workflow]
---

# Changesets

> Write release notes in each pull request, and let Changesets update the versions.

---

## Purpose

[Changesets](https://github.com/changesets/changesets) works out the version numbers and writes the changelog from the notes in each pull request.

## Prerequisites

- The repository has a `.changeset/config.json` file. `pnpm exec changeset init` creates it, after a few questions.
- A `GITHUB_TOKEN` is set when you run `changeset version`, for the GitHub changelog.

## Dependencies

- `@changesets/cli`
- `@changesets/changelog-github`, which links each changelog entry to its pull request and author

---

## Add a changeset

### Correct way

Run `pnpm exec changeset` and answer the questions. Write for the people who use the package. To choose the level, see [Versions and changelogs](./versioning-releases.md).

### Bad way

- A changeset for a pull request that changes only tests or CI.
- A note such as "Refactor the parser", which means nothing to users.

## Release

### Correct way

Check the plan with `changeset status`, then run `changeset version` and review the result before you publish.

### Bad way

Running `changeset publish` without reading the new versions.

---

## Examples

`.changeset/config.json`:

```json
{
  "$schema": "https://unpkg.com/@changesets/config@4.1.0/schema.json",
  "baseBranch": "main",
  "access": "public",
  "changelog": ["@changesets/changelog-github", { "repo": "owner/repo" }],
  "commit": false,
  "fixed": [],
  "linked": [],
  "updateInternalDependencies": "patch",
  "ignore": []
}
```

`.changeset/add-dry-run.md`:

```markdown
---
'my-package': minor
---

Add a `--dry-run` flag that shows the result without changing files.
```

```bash
pnpm exec changeset status
pnpm exec changeset version
pnpm exec changeset publish
```

---

## Verification

```bash
pnpm exec changeset status
```

It lists the right packages and levels.

## Troubleshooting

| Problem                                        | Solution                                                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| `changeset status` finds no changesets         | Add one, or check that `baseBranch` in `.changeset/config.json` is correct. |
| `Please create a GitHub personal access token` | Set `GITHUB_TOKEN`, for example with `GITHUB_TOKEN=$(gh auth token)`.       |

## Related

- [Versions and changelogs](./versioning-releases.md): Choose version numbers and write changelogs that tell people if an update is safe.
- [Releasing to npm](./publishing-to-npm.md): Check an npm package before you publish it, and publish it safely.
