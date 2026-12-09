# Releasing

How rede is released, as the [releases](../standards/releases.md) standard says. Rede is a plugin, not an npm package: a release is a tag on `main`, which Claude Code and Antigravity install from GitHub.

## The version

[Changesets](https://github.com/changesets/changesets) changes the version and writes `CHANGELOG.md` (RL-5). The version of `package.json` is the version of rede, and the three plugin manifests, `plugin.json`, `.claude-plugin/plugin.json` and `.antigravity-plugin/plugin.json`, carry the same one. `pnpm lint:versions`, part of `pnpm lint:check`, fails when they differ.

Before 1.0, a breaking change, such as a renamed or removed skill, is `minor`, and a fix is `patch` (RL-2).

## In each pull request

A pull request that changes the plugin for its users adds a changeset in `.changeset/`, written by hand with the `prepare-release` skill (RL-8). Changes to tests, CI or internal documentation need none.

```markdown
---
'@famiglio/rede': minor
---

Rename the `commit-change` skill to `commit-changes`. Call `/rede:commit-changes` instead.
```

## Release a version

1. On a branch from an up-to-date `main`, bump the version and write the changelog:

   ```sh
   GITHUB_TOKEN=$(gh auth token) pnpm release:version
   ```

   It runs `changeset version`, which needs the token to link each entry to its pull request, then copies the new version into the manifests.

2. Read the result, and open a pull request, such as `chore: 🔖 release 0.4.0`. A person merges it.

3. A person tags the merge commit of that pull request, never the moving tip of `main` (RL-9, RL-15):

   ```sh
   git fetch origin
   merge_sha=$(gh pr view mergeCommit --jq .mergeCommit.oid < number > --json)
   git tag -a v0.4.0 "$merge_sha" -m "rede 0.4.0"
   git push origin v0.4.0
   gh release create v0.4.0 --title "rede 0.4.0" --notes "See CHANGELOG.md."
   ```

   `claude plugin tag --dry-run` checks first that the manifests and the marketplace entry agree. Tags use the `v` prefix that RL-9 requires: the standards that projects adopt link to `https://github.com/famiglio/rede/blob/v<version>/`.

The releases before 0.4.0, tagged `rede--v0.2.0` and `rede--v0.3.0`, are in [famiglio/rede-legacy](https://github.com/famiglio/rede-legacy).
