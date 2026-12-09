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

The [Release Plugin](../.github/workflows/release-plugin.yml) workflow runs on every push to `main`:

1. **Version.** When changesets are on `main`, it runs `pnpm release:version` and opens or updates the release pull request, `chore: ♻️ release rede`, with the new version in `package.json` and the manifests, and the new section of `CHANGELOG.md`.
2. **A person reviews and merges** the release pull request, after its checks pass.
3. **Tag.** The version of `package.json` now has no `v<version>` tag, so the Tag release job waits for a person to approve it in the `release` environment (RL-15). Then it tags the merge commit, with the `v` prefix that RL-9 requires, and creates the GitHub release with the section of `CHANGELOG.md`.

The tag is the release: the standards that projects adopt link to `https://github.com/famiglio/rede/blob/v<version>/`.

### Set up, once, by a person

The workflow needs two settings that an agent never changes (AG-10):

- **`RELEASE_PR_TOKEN`**, a repository secret: a fine-grained personal access token for `famiglio/rede` only, with read and write access to contents and pull requests, and an expiry date. A pull request opened with `GITHUB_TOKEN` never starts the required checks, so it could never merge. Replace the token before it expires.

  ```sh
  gh secret set RELEASE_PR_TOKEN --repo famiglio/rede
  ```

- **The `release` environment**, with required reviewers and only protected branches. Create it before the workflow first runs: GitHub creates a missing environment without protection, and the tag would then need no approval.

  ```sh
  gh api --method PUT repos/famiglio/rede/environments/release \
    -F "reviewers[][type]=User" -F "reviewers[][id]=$(gh api user --jq .id)" \
    -F "deployment_branch_policy[protected_branches]=true" \
    -F "deployment_branch_policy[custom_branch_policies]=false"
  ```

### By hand

Without the workflow, run `GITHUB_TOKEN=$(gh auth token) pnpm release:version` on a branch, open the pull request, and after the merge, tag the merge commit, never the moving tip of `main`:

```sh
merge_sha=$(gh pr view <number> --json mergeCommit --jq .mergeCommit.oid)
gh release create v<version> --target "$merge_sha" --title "rede <version>" --notes-file <notes>
```

The releases before 0.4.0, tagged `rede--v0.2.0` and `rede--v0.3.0`, are in [famiglio/rede-legacy](https://github.com/famiglio/rede-legacy).
