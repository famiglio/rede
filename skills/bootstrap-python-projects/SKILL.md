---
name: bootstrap-python-projects
description: Start a Python project with uv and the same checks as every famiglio project - uv init, the src layout, .python-version, Ruff for lint and format, mypy in strict mode, pytest, Lefthook hooks with cz check, commitizen releases, and a CI workflow. Use when creating a Python library, app, or command-line tool, or when adding the missing checks to a young Python project.
license: MIT
compatibility: Requires uv 0.9 or later and Git. Tested with uv 0.13 and Python 3.14.
metadata:
  author: famiglio
  category: tooling
---

# Bootstrap Python Projects

A new Python project starts with a lock file, a pinned Python version, and the checks that run before each commit and in CI. Add the tools on the first day: adding them later means fixing hundreds of files at once.

## Prerequisites

- uv is installed (see the `configure-uv` skill).
- The person has chosen the name and the kind of project: a library that others install, or an app or command-line tool.

## Procedure

1. **Create the project** in an empty Git repository:

   ```bash
   uv init --lib my-package # a library, or a tool published to PyPI
   uv init --app my-app     # an app that is not installed by others
   uv python pin 3.14
   ```

   `--lib` creates the src layout, `src/my_package/` with a `py.typed` marker, and a build backend. Keep the src layout: tests then run against the installed package, not the folder.

2. **Edit `pyproject.toml`.** Set `description`, `license`, `readme`, and `requires-python` to the oldest Python that you support. Add a release delay (see the `configure-uv` skill):

   ```toml
   [tool.uv]
   exclude-newer = '3 days'
   ```

3. **Add the development tools:**

   ```bash
   uv add --dev ruff mypy pytest lefthook commitizen
   ```

   Configure them in `pyproject.toml`:

   ```toml
   [tool.ruff]
   line-length = 100
   
   [tool.ruff.lint]
   select = ['E', 'F', 'I', 'B', 'UP', 'SIM', 'RUF']
   
   [tool.mypy]
   strict = true
   
   [tool.pytest.ini_options]
   testpaths = ['tests']
   ```

4. **Write the first test** in `tests/`, named `test_*.py`, and run every check:

   ```bash
   uv run ruff check .
   uv run ruff format --check .
   uv run mypy src tests
   uv run pytest
   ```

5. **Add the Git hooks** in `lefthook.yml`, and install them with `uv run lefthook install`:

   ```yaml
   pre-commit:
     jobs:
       - name: ruff
         glob: '*.py'
         run: uv run ruff check --fix {staged_files} && uv run ruff format {staged_files}
         stage_fixed: true
   commit-msg:
     jobs:
       - name: commitizen
         run: uv run cz check --commit-msg-file {1}
   ```

   See the `configure-lefthook` skill for the options.

6. **Add the shared files** with their skills: `.gitignore` (`.venv/`, `__pycache__/`, `dist/`) with `write-gitignore`, `.gitattributes` with `write-gitattributes`, `.editorconfig` with `configure-editorconfig`, and the README and license with `audit-repositories`.

7. **Set up releases** with the `version-with-commitizen` skill, with `version_provider = 'uv'` and `version_scheme = 'pep440'`.

8. **Add CI** with the `write-github-workflows` skill: one job that runs `uv sync --locked` and then each check of step 4 as its own step.

9. **Protect the default branch** with the `configure-branch-rulesets` skill, after the first push and the first pull request with passing checks.

## Verification

```bash
uv lock --check
uv run ruff check . && uv run ruff format --check . && uv run mypy src tests && uv run pytest
```

Every command passes, and a commit with a message such as `bad message` is rejected by the hook.
