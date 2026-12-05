# Releasing

rede is released with [commitizen](https://commitizen-tools.github.io/commitizen/), configured in `[tool.commitizen]` of `pyproject.toml`. The version is the same in four files: `package.json`, `plugin.json`, `.claude-plugin/plugin.json`, and `.antigravity-plugin/plugin.json`. commitizen writes all four, and `pnpm lint:versions`, part of `pnpm lint:check`, fails when they differ.

## In each pull request

Write the pull request title in the Conventional Commits format: the squash merge makes it the commit on `main`, and commitizen reads it.

| Title                          | Release before `1.0.0` | Release after `1.0.0` |
| ------------------------------ | ---------------------- | --------------------- |
| `fix: ...`                     | patch                  | patch                 |
| `feat: ...`                    | minor                  | minor                 |
| `feat!: ...`, `refactor!: ...` | minor                  | major                 |

Renaming a skill or a rule is a breaking change: add `!`. The `feat`, `fix`, and `refactor` titles become the entries of `CHANGELOG.md`.

## Release a version

1. On a branch from an up-to-date `main`, bump the versions and write the changelog:

   ```bash
   pnpm exec cz bump --version-files-only --dry-run
   pnpm release:version
   ```

   `--dry-run` shows the new version and the changelog. `release:version` writes them in the four files and in `CHANGELOG.md`, without a commit or a tag.

2. Open a pull request with the result, such as `chore: ♻️ release 0.2.0`. A person merges it.

3. After the merge, tag the release from an up-to-date `main`:

   ```bash
   claude plugin tag --dry-run
   claude plugin tag --push
   ```

   It creates the tag `rede--v<version>`, after checking that the manifests and the marketplace entry agree. commitizen finds the last release from this tag. Do not let commitizen tag the release branch: the squash merge gives `main` another commit.
