---
name: configuring-ruff
description: Lint and format Python with Ruff - [tool.ruff] in pyproject.toml, a rule selection to start from, per-file ignores, noqa comments with a rule code, the formatter, a pre-commit hook for staged files, CI, and the VS Code extension. Use when adding Ruff to a project, changing its rules, or fixing a Ruff error.
license: MIT
compatibility: Requires Ruff 0.9 or later, installed with uv. Tested with 0.17.
metadata:
  author: famiglio
  category: tooling
---

# Configuring Ruff

[Ruff](https://docs.astral.sh/ruff/) is the linter and the formatter of a Python project. It replaces Flake8, isort, pyupgrade, and Black, and checks a whole project in a fraction of a second.

## Prerequisites

- The project uses uv (see the `configuring-uv` skill). Read `[tool.ruff]` in `pyproject.toml`, or `ruff.toml`, if it exists, and keep one of them.

## Procedure

1. **Install Ruff** in the dev group, pinned, so every computer reports the same errors:

   ```bash
   uv add --dev 'ruff==0.17.6'
   ```

2. **Configure it** in `pyproject.toml`. Ruff reads the Python version from `requires-python`:

   ```toml
   [tool.ruff]
   line-length = 100
   
   [tool.ruff.lint]
   select = ['E', 'W', 'F', 'I', 'B', 'UP', 'SIM', 'PGH', 'RUF']
   
   [tool.ruff.lint.per-file-ignores]
   '__init__.py' = ['F401']
   ```

   | Code | Checks                                                  |
   | ---- | ------------------------------------------------------- |
   | E, W | pycodestyle errors and warnings                         |
   | F    | Pyflakes: unused imports and names, undefined names     |
   | I    | Sorted imports                                          |
   | B    | Bugbear: likely bugs, such as mutable default arguments |
   | UP   | Syntax that the supported Python versions can modernize |
   | SIM  | Code that can be simpler                                |
   | PGH  | `noqa` comments without a rule code                     |
   | RUF  | Ruff's own rules, such as unused `noqa` comments        |

   Add a family when the project needs it, such as `S` (security) or `D` (docstrings). Never select `ALL`: a new Ruff version then adds rules without a review.

3. **Fix the code, not the configuration.** When a line must break a rule, silence that rule on that line, with the reason:

   ```python
   import readline  # noqa: F401 - imported for its side effect on input()
   ```

   Never write a bare `# noqa`. Use `per-file-ignores` for a rule that does not apply to a group of files.

4. **Format with Ruff.** Keep its defaults, which match Black. Never run Black or isort next to it.

5. **Run Ruff before each commit on the staged files,** with Lefthook (see the `configuring-lefthook` skill):

   ```yaml
   pre-commit:
     jobs:
       - name: ruff
         glob: '*.py'
         run: uv run ruff check --fix {staged_files} && uv run ruff format {staged_files}
         stage_fixed: true
   ```

6. **Check every file in CI,** without fixing:

   ```bash
   uv run ruff check .
   uv run ruff format --check .
   ```

7. **Set up VS Code** with the `charliermarsh.ruff` extension. In `.vscode/settings.json`:

   ```json
   "[python]": {
     "editor.defaultFormatter": "charliermarsh.ruff",
     "editor.formatOnSave": true,
     "editor.codeActionsOnSave": {
       "source.fixAll.ruff": "explicit",
       "source.organizeImports.ruff": "explicit"
     }
   }
   ```

## Verification

```bash
uv run ruff check .
uv run ruff format --check .
```

Both pass. `uv run ruff check . --statistics` lists the remaining errors by rule when they do not.
