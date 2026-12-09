# Configure uv

Read this to pin Python, add dependencies, or install in CI with uv.

[uv](https://docs.astral.sh/uv/) installs Python, resolves the dependencies of `pyproject.toml` into `uv.lock`, and runs commands in the project's `.venv`. The same lock file gives the same packages on every computer and in CI.

## Steps

1. **Pin the Python version** in `.python-version` (PY-2). uv installs it when needed:

   ```sh
   uv python pin 3.14
   ```

   Keep `requires-python` as the oldest version that the code supports.

2. **Wait before installing new releases** (PY-5, DP-7). A malicious release is usually found and removed within days:

   ```toml
   [tool.uv]
   exclude-newer = '3 days'
   ```

3. **Add and remove dependencies with uv,** never by editing the lock file (PY-4):

   ```sh
   uv add httpx
   uv add --dev pytest
   uv add --group docs mkdocs
   uv remove httpx
   ```

   Check that a package comes from the repository you expect before adding it: a package with the right name can come from another author (DP-1).

4. **Pin a Git source to a full commit SHA,** never a branch (PY-6):

   ```toml
   [tool.uv.sources]
   my-tool = { git = 'https://github.com/owner/repo', rev = '<full commit SHA>' }
   ```

5. **Commit `uv.lock`, and ignore `.venv/`** (PY-3, RB-6). In CI and in scripts, use the lock file without changing it, with the commands of the table of the python-projects standard: `uv sync --locked` to install, `uv run --frozen` to run.
6. **Set up uv in CI** with the action pinned to a commit (CI-9). It installs the Python version of `.python-version`:

   ```yaml
   - name: Setup uv
     uses: astral-sh/setup-uv@<full commit SHA> # vX.Y.Z
   - name: Install dependencies
     run: uv sync --locked
   ```

A repository that only needs Python tools, such as a Node.js project with a Python linter, sets `package = false` in `[tool.uv]`, or installs the tools with pnpm, as the exceptions of the python-projects standard say.

## Verification

```sh
uv lock --check
uv sync --locked
uv run python --version
```

The lock file is current, the install changes nothing, and Python has the version of `.python-version`.
