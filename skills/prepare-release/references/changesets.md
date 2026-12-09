# Version with Changesets

Read this when the project releases with Changesets, as pnpm workspaces do.

Each pull request that changes a published package adds a small file with the version level and a note for users. At release time, Changesets bumps the versions and writes the changelogs from those files.

## Set up

- Changesets and its GitHub changelog are installed (add `-w` at a pnpm workspace root):

  ```bash
  # Single-package project
  pnpm add -D @changesets/cli @changesets/changelog-github
  
  # pnpm workspace root
  pnpm add -D -w @changesets/cli @changesets/changelog-github
  ```

- The repository has `.changeset/config.json`. `changeset init` asks questions in version 3, so an agent writes the file itself:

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

  `@changesets/changelog-github` links each entry to its pull request and its author. Set `repo` to the GitHub repository.

- The [changeset-bot](https://github.com/apps/changeset-bot) app is installed, so a pull request without a changeset gets a comment (RL-16). Ask the user to install it. Ignore its comment on a pull request that changes only tests, CI or internal documentation (RL-8).

- `changeset version` needs a `GITHUB_TOKEN` with the `read:user` and `repo:status` permissions, or it fails. In GitHub Actions, pass `${{ secrets.GITHUB_TOKEN }}`. On a computer, a person can run `GITHUB_TOKEN=$(gh auth token) pnpm exec changeset version`.

## Steps

1. **Add a changeset only when a published package changes for its users** (RL-8). Skip it for changes to tests, CI, or internal documentation.

2. **Choose the level** as `SKILL.md` says (RL-1, RL-2): `major` for a breaking change, `minor` for a new feature, `patch` for a fix. Before `1.0.0`, write `minor` for a breaking change: a `major` changeset on `0.4.2` releases `1.0.0`.

3. **Write the file yourself**, never with the interactive prompt. Name it `.changeset/<kebab-case-summary>.md`:

   ```markdown
   ---
   'my-package': minor
   ---

   Add a `--dry-run` flag that shows the result without changing files.
   ```

   Write for the people who use the package, in the imperative. Add the migration steps for a `major` change.

4. **In a monorepo**, list each changed package in the same file. Put packages that must always share one version in `fixed`.

5. **Before a release, check the plan:**

   ```bash
   pnpm exec changeset status
   ```

6. **Release only when the user asks.** `changeset version` bumps the versions, writes `CHANGELOG.md`, and deletes the changeset files: show the user the result and open a release pull request (RL-5). After a person merges it, that person tags the release commit on `main` (RL-9) and approves the CI publishing workflow, which publishes the workspace with `pnpm publish` and provenance (RL-11, RL-13, RL-15; see the `publish-package` skill).

## Verification

```bash
pnpm exec changeset status
```

It lists the right packages with the right levels.
