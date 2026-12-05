---
id: versioning-releases
description: 'Choose version numbers and write changelogs that tell people if an update is safe.'
labels: [release, npm]
---

# Versions and changelogs

> Choose version numbers and write changelogs that tell people if an update is safe.

---

## Purpose

The version number shows the risk of an update. The changelog shows what people gain and what they must change.

## Prerequisites

- The package publishes releases. A private package without releases does not need this.

## Dependencies

- None. [Changesets](./versioning-with-changesets.md) can do most of this for you.

---

## Choose the version

### Correct way

| Change                            | From `1.4.2` | From `0.4.2` |
| --------------------------------- | ------------ | ------------ |
| A breaking change                 | `2.0.0`      | `0.5.0`      |
| A new feature that breaks nothing | `1.5.0`      | `0.5.0`      |
| A bug fix                         | `1.4.3`      | `0.4.3`      |

Start Git tags with `v`, as in `v1.4.0`.

### Bad way

- Removing an option, or raising the minimum Node.js version, in a minor release.
- A `major` changeset on a `0.x` package, which releases `1.0.0` by mistake.
- Publishing `1.5.0-alpha.1` under the `latest` tag.
- Moving a tag after you publish it.

## Write the changelog

### Correct way

Put the newest version first, with its date. Say what changes for the reader and how to migrate.

### Bad way

A list of commit messages, such as "fix tests" and "wip".

---

## Examples

```markdown
## 2.0.0 - 2026-03-14

### Removed

- The `--legacy` flag. Use `--format=v1` instead.

### Added

- A `--dry-run` flag that shows the result without changing files.
```

---

## Verification

```bash
git tag --sort=-v:refname | head -n 5
```

The new version is higher than the latest tag.

## Troubleshooting

| Problem                                 | Solution                                                         |
| --------------------------------------- | ---------------------------------------------------------------- |
| You released a breaking change as minor | Release a patch that restores the old behavior, then a major.    |
| A `0.x` package jumped to `1.0.0`       | The changeset said `major`. Before `1.0.0`, use `minor` instead. |

## Related

- [Changesets](./versioning-with-changesets.md): Write release notes in each pull request, and let Changesets update the versions.
- [Releasing to npm](./publishing-to-npm.md): Check an npm package before you publish it, and publish it safely.
