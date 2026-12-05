# Releasing

rede is released with [Changesets](https://github.com/changesets/changesets). The version is the same in four files: `package.json`, `plugin.json`, `.claude-plugin/plugin.json`, and `.antigravity-plugin/plugin.json`. `pnpm lint:versions`, part of `pnpm lint:check`, fails when they differ.

## In each pull request

Add a changeset when users notice the change: a new, changed, renamed, or removed skill, rule, or standard. Skip it for CI, scripts, and internal docs. Follow the `versioning-with-changesets` skill:

```markdown
---
'@famiglio/rede': minor
---

Add the `writing-docs` skill, which documents a project in `docs/`.
```

Choose the level with the `versioning-releases` skill. Renaming a skill or a rule is a breaking change: before `1.0.0`, write it as `minor`.

## Release a version

1. On a branch from an up-to-date `main`, bump the versions and write the changelog:

   ```bash
   GITHUB_TOKEN=$(gh auth token) pnpm release:version
   ```

   It runs `changeset version`, which updates `package.json` and `CHANGELOG.md` and deletes the changesets, then copies the version into the three manifests.

2. Open a pull request with the result, such as `chore: ♻️ release 0.2.0`. A person merges it.

3. After the merge, tag the release from an up-to-date `main`:

   ```bash
   claude plugin tag --dry-run
   claude plugin tag --push
   ```

   It creates the tag `rede--v<version>`, after checking that the manifests and the marketplace entry agree. Changesets creates no tag, because `@famiglio/rede` is private.
