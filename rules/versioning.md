---
description: Choose SemVer release levels, tag releases safely, and write changelogs for the people who use the package.
trigger: glob
globs: '**/package.json, **/pyproject.toml, **/CHANGELOG.md, **/.changeset/**'
---

# Versions and Changelogs

Apply these rules only to packages that publish releases. Never invent a version or a changelog for a private package without releases.

## Rules

1. From `1.0.0`: `major` for a breaking change, `minor` for a compatible feature or a deprecation, `patch` for a compatible fix.
2. Before `1.0.0`: `minor` for a breaking change or a feature, `patch` for a fix. With Changesets, a `major` changeset on `0.x` releases `1.0.0`. With commitizen, set `major_version_zero = true`.
3. A breaking change includes removing an option or an export, changing a schema or a CLI output that tools read, and raising the minimum Node.js version.
4. Publish a prerelease, such as `1.2.0-alpha.1`, under its own npm tag, never `latest`.
5. Start Git tags with `v`, as in `v1.4.0`. Never move or delete a published tag.
6. Keep `CHANGELOG.md` newest first, with ISO dates. Say what changes for the reader and how to migrate. Never paste raw commit messages.

Use `skills/versioning-releases/SKILL.md` for the checks, and `skills/versioning-with-commitizen/SKILL.md` when the project releases with commitizen.
