# Configure Ruff

Read this to configure Ruff, or when it reports errors.

[Ruff](https://docs.astral.sh/ruff/) lints and formats Python. It replaces Flake8, isort, pyupgrade and Black, and checks a project in a fraction of a second.

## Steps

1. **Install Ruff** in the dev group, pinned, so every computer reports the same errors (PY-8):

   ```sh
   uv add --dev 'ruff==0.17.6'
   ```

   Keep one configuration: `[tool.ruff]` in `pyproject.toml`, or `ruff.toml`.

2. **Select the rule families explicitly** (PY-9). Ruff reads the Python version from `requires-python`:

   ```toml
   [tool.ruff]
   line-length = 100
   
   [tool.ruff.lint]
   select = ['E', 'W', 'F', 'I', 'B', 'UP', 'SIM', 'PGH', 'RUF']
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

   Add a family when the project needs it, such as `S` for security or `D` for docstrings. Never select `ALL`: a new version of Ruff then adds rules without a review.

3. **Fix the code, not the configuration.** When a line must break a rule, name the rule and the reason (PY-10):

   ```python
   import readline  # noqa: F401 - imported for its side effect on input()
   ```

   Never write a bare `# noqa`. Use `[tool.ruff.lint.per-file-ignores]` for a rule that does not apply to a group of files.

4. **Format with Ruff,** with its defaults. Never run Black or isort next to it (PY-8).
5. **Set up VS Code** with the `charliermarsh.ruff` extension, in `.vscode/settings.json`:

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

```sh
uv run ruff check .
uv run ruff format --check .
```

Both pass. When they do not, `uv run ruff check . --statistics` lists the errors by rule.
