---
name: bootstrap-python-project
description: Create a Python project with uv, or bring a young one up to the python-projects standard - uv init with the src layout, .python-version, uv.lock, a release delay, Ruff for lint and format, mypy and pytest in strict mode, Lefthook hooks and commitizen releases. Use when the user creates a Python library, app or command-line tool, runs uv init, adds the missing checks to a Python project, configures pyproject.toml, Ruff, mypy or pytest, or moves a project from pip, requirements.txt or Poetry to uv.
license: MIT
compatibility: Requires uv 0.9 or later and Git. Commitlint in the commit-msg hook needs Node.js.
metadata:
  author: famiglio
  standard: python-projects
---

# Bootstrap Python Project

Set up a Python project with uv and the same checks as every Famiglio project, from the first commit, as the python-projects standard says. A new repository starts with the `bootstrap-repository` skill, which calls this one.

<!-- famiglio:requirements:start python-projects -->
<!-- Copied from the python-projects standard by `pnpm sync:skills`. Do not edit. -->

- **PY-1** (must) Manage the project with uv. Never mix it with `requirements.txt`, Poetry or pip installs in the same project.
- **PY-2** (must) Pin the interpreter in `.python-version`, and set `requires-python` to the oldest version that the code supports.
- **PY-3** (must) Commit `uv.lock`, ignore `.venv/`, and install in CI with `uv sync --locked` (DP-2).
- **PY-4** (must) Add and remove dependencies with `uv add` and `uv remove`, never by editing the lock file.
- **PY-5** (must) Wait before installing new releases, with `exclude-newer = '3 days'` in `[tool.uv]` (DP-7).
- **PY-6** (must) Pin a Git source to a full commit SHA in `[tool.uv.sources]`, never to a branch.
- **PY-7** (should) Use the src layout, with a `py.typed` marker, for a library or a tool published to PyPI.
- **PY-8** (must) Lint and format with Ruff, pinned in the dev group, and never run Black or isort next to it.
- **PY-9** (must) Select the Ruff rule families explicitly, at least `E`, `W`, `F`, `I`, `B`, `UP`, `SIM`, `PGH` and `RUF`. Never select `ALL`.
- **PY-10** (must not) Write a bare `# noqa`. Name the rule and the reason, or use `per-file-ignores` (QC-9).
- **PY-11** (must) Type-check with mypy in strict mode, and test with pytest in strict mode (TT-9), with the tests in `tests/` named `test_*.py`.
- **PY-12** (must) Run Ruff on the staged files before each commit, and every check on every file in CI (QC-11, QC-13).

<!-- famiglio:requirements:end -->

## Steps

1. **Ask the user** for the name and the kind of project: a library or a tool published to PyPI, or an app. Check that uv is installed with `uv --version`; if it is not, ask the user to install it. In an existing project, read `pyproject.toml`, `uv.lock` and `.python-version`, and list what uses pip, `requirements.txt` or Poetry: uv replaces them (PY-1).
2. **Create the project** with uv (PY-1, PY-2, PY-7):

   For a library:

   ```sh
   uv init --lib my-package
   cd my-package
   uv python pin 3.14
   ```

   For an app:

   ```sh
   uv init --app my-app
   cd my-app
   uv python pin 3.14
   ```

   Use `--lib` for a library or a published tool: it creates the src layout, `src/my_package/` with a `py.typed` marker. In uv 0.12 and later, `--app` also creates `src/my_app/`; pass `--no-package` (or use earlier uv) when you specifically want a flat `main.py` layout. Set `requires-python` to the oldest version that the code supports.

3. **Configure uv** with [references/uv.md](references/uv.md): the release delay (PY-5), dependencies through `uv add` (PY-4), Git sources pinned to a commit (PY-6), and the lock file in Git (PY-3).
4. **Add the checks** to the dev group, and configure them in `pyproject.toml` (PY-8, PY-11):

   ```sh
   uv add --dev ruff mypy pytest pytest-cov lefthook commitizen
   ```

   ```toml
   [tool.mypy]
   strict = true
   
   [tool.pytest]
   testpaths = ['tests']
   strict = true
   addopts = ['--cov', '--cov-branch']
   ```

   Configure Ruff with [references/ruff.md](references/ruff.md) (PY-8, PY-9, PY-10).

5. **Write the first test** in `tests/`, named `test_*.py`, with the `add-tests` skill (PY-11, TT-8, TT-9).
6. **Add the Git hooks** with the `configure-lefthook` skill (PY-12, QC-11): Ruff on the staged files before each commit, and Commitlint on the message (CM-9), with the `spellbook-commitlint-config` skill:

   ```yaml
   pre-commit:
     jobs:
       - name: ruff
         glob: '*.py'
         run: uv run ruff check --fix {staged_files} && uv run ruff format {staged_files}
         stage_fixed: true
   ```

7. **Set up releases** with the `prepare-release` skill: commitizen with `version_provider = 'uv'` and `version_scheme = 'pep440'`.
8. **Check** every file, as CI does (PY-12, QC-13):

   ```sh
   uv lock --check
   uv sync --locked
   uv run ruff check .
   uv run ruff format --check .
   ```

   Then run mypy for the project's layout:

   - For `--lib`, or `--app` in uv 0.12 and later (`src/` layout):

     ```sh
     uv run mypy src tests
     ```

   - For `--no-package`, or `--app` before uv 0.12 (flat `main.py` layout):

     ```sh
     uv run mypy main.py tests
     ```

   Finally, run the test suite:

   ```sh
   uv run pytest
   ```

   Every command passes, and a commit with the message `bad message` is rejected by the `commit-msg` hook. Add these commands to CI as separate steps with the `create-github-workflow` skill, and commit each step with the `commit-change` skill.

## References

| File                          | Read it to                                               |
| ----------------------------- | -------------------------------------------------------- |
| [uv.md](references/uv.md)     | Pin Python, add dependencies, and install in CI with uv. |
| [ruff.md](references/ruff.md) | Configure Ruff, silence one rule, and set up VS Code.    |
