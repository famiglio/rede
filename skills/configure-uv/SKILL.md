---
name: configure-uv
description: Manage a Python project with uv - pyproject.toml, dependency groups, uv.lock with --locked and --frozen, .python-version, git sources pinned to a commit, a release delay with exclude-newer, uvx for one-off tools, and astral-sh/setup-uv in CI. Use when adding uv to a project, adding or updating Python dependencies, or when an install differs between computers and CI.
license: MIT
compatibility: Requires uv 0.9 or later. Tested with 0.13.
metadata:
  author: famiglio
  category: tooling
---

# Configure uv

[uv](https://docs.astral.sh/uv/) installs Python, resolves the dependencies of `pyproject.toml` into `uv.lock`, and runs commands in the project's `.venv`. The same lock file gives the same packages on every computer and in CI.

## Prerequisites

- uv is installed: `uv --version`. If it is not, ask the person to install it from the [uv documentation](https://docs.astral.sh/uv/getting-started/installation/).
- Read `pyproject.toml`, `uv.lock`, and `.python-version` if they exist. Never mix uv with `requirements.txt`, Poetry, or pip installs in the same project. In a Node.js repository that needs only a few Python tools, pnpm can install them instead: see the `managing-python-dependencies-with-pnpm` skill.

## Procedure

1. **Create the project** with the `bootstrap-python-project` skill. For a repository that only needs Python tools, such as a Node.js project with a Python linter, write a `pyproject.toml` with no package:

   ```toml
   [project]
   name = 'my-repo'
   version = '0.0.0'
   requires-python = '>=3.11'
   dependencies = []
   
   [tool.uv]
   package = false
   ```

2. **Pin the Python version** in `.python-version`. uv installs it when needed:

   ```bash
   uv python pin 3.14
   ```

   Keep `requires-python` as the oldest version that the code supports.

3. **Add dependencies with uv, never by editing the lock file:**

   ```bash
   uv add httpx               # runtime dependency
   uv add --dev pytest ruff   # the dev group
   uv add --group docs mkdocs # another group
   uv remove httpx
   ```

   Pin a tool to an exact version, such as `'ruff==0.17.6'`, when its output must not change between computers.

4. **Install a tool that is not on PyPI from its repository,** pinned to a commit, never a branch:

   ```toml
   [tool.uv.sources]
   my-tool = { git = 'https://github.com/owner/repo', subdirectory = 'my-tool', rev = '<full commit SHA>' }
   ```

   Check that a package on PyPI comes from the repository you expect before you add it. A package with the right name can come from another author.

5. **Wait before installing new releases.** A malicious release is usually found and removed within days:

   ```toml
   [tool.uv]
   exclude-newer = '3 days'
   ```

6. **Keep `uv.lock` in Git, and keep `.venv/` out of it.** In CI and in scripts, use the lock file without changing it:

   | Command             | Use                                                        |
   | ------------------- | ---------------------------------------------------------- |
   | `uv sync --locked`  | Install, and fail if `uv.lock` does not match the project. |
   | `uv run --frozen x` | Run `x` with the locked packages, without checking again.  |
   | `uv lock --upgrade` | Update every package, in a separate pull request.          |
   | `uvx tool`          | Run a tool once, outside the project.                      |

7. **Set up uv in CI** with the action pinned by commit, as in the `secure-github-actions` skill. It installs the Python version of `.python-version`:

   ```yaml
   - name: Setup uv
     uses: astral-sh/setup-uv@<commit SHA> # vX.Y.Z
   - name: Install dependencies
     run: uv sync --locked
   ```

## Verification

```bash
uv lock --check
uv sync --locked
uv run python --version
```

The lock file is current, the install changes nothing, and Python has the version of `.python-version`.
