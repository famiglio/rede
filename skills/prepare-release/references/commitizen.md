# Version with commitizen

Read this when the project releases with commitizen, from the Conventional Commits since the last tag.

[commitizen](https://commitizen-tools.github.io/commitizen/) works out the next version from the Conventional Commits since the last tag, writes it in every file that holds the version, and adds the release to `CHANGELOG.md`. It works for Python and Node.js projects.

The npm package also named `commitizen` is a different tool, a commit prompt: see the commit-messages standard. Both install a `cz` command, so run this one with `uv run cz`.

## Set up

- The commits on `main` follow Conventional Commits (see the commit-messages standard). With squash merges, the pull request titles become those commits, so check the titles in CI.
- uv manages the Python tools (see the python-projects standard).

## Steps

1. **Install commitizen** in the dev group, pinned:

   ```bash
   uv add --dev 'commitizen==4.20.1'
   ```

2. **Configure it** in `pyproject.toml`. Choose the version provider from the file that owns the version:

   | Project                     | `version_provider` | `version_scheme` |
   | --------------------------- | ------------------ | ---------------- |
   | Python, `[project].version` | `pep621` or `uv`   | `pep440`         |
   | Node.js, `package.json`     | `npm`              | `semver2`        |
   | Stored in `pyproject.toml`  | `commitizen`       | `semver2`        |

   Do not use `version_provider = 'scm'` with the `--version-files-only` procedure below: the `scm` provider reads Git tags and its `set_version` is a no-op, so it leaves the project version at the old tag until a new tag is created. Use a writable provider from the table above when bumping in a release pull request, or for tag-only repositories update `CHANGELOG.md` in the pull request (for example with `uv run cz changelog`), verify the planned version with `uv run cz bump --dry-run --yes`, and let a person create the release tag on the merged commit on `main`.

   ```toml
   [tool.commitizen]
   name = 'cz_conventional_commits'
   version_provider = 'npm'
   version_scheme = 'semver2'
   tag_format = 'v$version'
   major_version_zero = true
   update_changelog_on_bump = true
   changelog_incremental = true
   version_files = [
     'src/my_package/__init__.py:__version__',
     'plugin.json:"version"',
   ]
   ```

   - `version_files` lists the other files that hold the version, as `path:regex`. commitizen replaces the version only on the lines that match the regex.
   - `tag_format` must match the existing tags, or commitizen reads the whole history as unreleased.
   - `major_version_zero = true` keeps a breaking change at a minor release before `1.0.0`. Remove it to release `1.0.0`.
   - `changelog_incremental = true` adds each release to `CHANGELOG.md` and keeps the edits made by hand.

3. **Preview the release:**

   ```bash
   increment=<MAJOR|MINOR|PATCH>
   uv run cz bump --dry-run --increment "$increment" --yes
   ```

   It prints the new version, the tag, and the changelog. Check that the level matches the changes, as in the main procedure. Force a level with `--increment MINOR`.

4. **Bump on a branch without committing or tagging** (RL-5):

   ```bash
   increment=<MAJOR|MINOR|PATCH>
   uv run cz bump --increment "$increment" --version-files-only --yes
   ```

   Open a pull request with the result, even if `main` is not protected. After a person merges it, tag the release pull request's merge commit on `main` (RL-9). A tag made on the branch points to a commit that the squash merge leaves out of `main`.

5. **Release only when the user asks.** Never push a tag or publish a package without a person's approval (RL-15).

## Verification

```bash
uv run cz bump --dry-run --yes
uv run cz version --project
```

The first command proposes the expected version. After the bump, the second prints it, and every file in `version_files` has it.
