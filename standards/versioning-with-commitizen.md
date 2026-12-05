---
id: versioning-with-commitizen
description: 'Let the commit messages decide the next version, and update every file that holds it.'
labels: [release, python, workflow]
---

# commitizen

> Let the commit messages decide the next version, and update every file that holds it.

---

## Purpose

[commitizen](https://commitizen-tools.github.io/commitizen/) reads the Conventional Commits since the last release, chooses the next version, writes it in each version file, and adds the release to `CHANGELOG.md`. Nobody has to remember a release note in each pull request.

## Prerequisites

- The commits on `main` follow [Conventional commits](./writing-commit-messages.md).
- The Python tools are managed with [uv](./configuring-uv.md).

## Dependencies

- `commitizen` 4, from PyPI

---

## Choose the version files

### Correct way

Set `version_provider` to the file that owns the version, and list every other copy in `version_files`, so one command updates them all.

### Bad way

Updating the version by hand in one file, or with a separate script after the bump.

## Release

### Correct way

Preview with `cz bump --dry-run`. On a protected `main`, run `cz bump --version-files-only` on a branch, merge the pull request, then tag `main`.

### Bad way

- Tagging the release branch before a squash merge: the tag points to a commit that is not on `main`.
- Installing the npm `commitizen` package for releases. It is a [commit prompt](./configuring-czg.md), not this tool.

---

## Examples

`pyproject.toml` of a Node.js project with plugin manifests:

```toml
[tool.commitizen]
name = 'cz_conventional_commits'
version_provider = 'npm'
version_scheme = 'semver2'
tag_format = 'v$version'
major_version_zero = true
update_changelog_on_bump = true
changelog_incremental = true
version_files = ['plugin.json:"version"']
```

```bash
uv run cz bump --dry-run --yes
uv run cz bump --version-files-only --yes
```

---

## Verification

```bash
uv run cz bump --dry-run --yes
```

It proposes the expected version, and lists the changes since the last tag.

## Troubleshooting

| Problem                                      | Solution                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| The whole history is in the next release     | `tag_format` does not match the existing tags. Fix it, or tag the last release. |
| `No commits found` or no version change      | Only `feat`, `fix`, `refactor`, `perf`, and `!` change the version.             |
| A breaking change releases `1.0.0` too early | Set `major_version_zero = true`.                                                |
| `cz` opens a commit prompt                   | That is the npm `commitizen`. Run `uv run cz`.                                  |

## Related

- [Versions and changelogs](./versioning-releases.md): Choose version numbers and write changelogs that tell people if an update is safe.
- [Changesets](./versioning-with-changesets.md): Write release notes in each pull request, and let Changesets update the versions.
