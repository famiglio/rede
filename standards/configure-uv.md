---
id: configure-uv
description: 'Install the same Python and the same packages on every computer and in CI.'
labels: [tooling, python, dependencies]
---

# uv

> Install the same Python and the same packages on every computer and in CI.

---

## Purpose

[uv](https://docs.astral.sh/uv/) replaces pip, virtualenv, pyenv, and pipx with one fast tool. It writes every package version in `uv.lock`, so an install gives the same result everywhere.

## Prerequisites

- uv is installed.

## Dependencies

- uv 0.9 or later

---

## Manage dependencies

### Correct way

Add packages with `uv add`, and development tools with `uv add --dev`. Commit `pyproject.toml` and `uv.lock` together. Pin tools from Git repositories to a commit SHA.

### Bad way

- Running `pip install` in the project, or editing `uv.lock` by hand.
- A `requirements.txt` next to `uv.lock`, which soon lists other versions.

## Install in CI

### Correct way

Run `uv sync --locked`, which fails when the lock file is out of date, and `uv run --frozen` for each check.

### Bad way

Running `uv sync` in CI, which updates the lock file instead of failing.

---

## Examples

`pyproject.toml` of a repository that only needs Python tools:

```toml
[project]
name = 'my-repo'
version = '0.0.0'
requires-python = '>=3.11'
dependencies = []

[dependency-groups]
dev = ['ruff==0.17.6']

[tool.uv]
package = false
exclude-newer = '3 days'
```

```bash
uv python pin 3.14
uv add --dev pytest
uv run --frozen pytest
```

---

## Verification

```bash
uv lock --check
uv sync --locked
```

Both pass without changing files.

## Troubleshooting

| Problem                            | Solution                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `The lockfile needs to be updated` | Run `uv lock`, and commit `uv.lock` with `pyproject.toml`.                |
| `Failed to spawn` a command        | The package installs a command with another name. Check its entry points. |
| A new release is not installed     | `exclude-newer` holds it back. Wait, or update the date for that package. |

## Related

- [Python with pnpm](./managing-python-dependencies-with-pnpm.md): Install the Python tools of a Node.js repository with the same pnpm install.
- [New Python projects](./bootstrap-python-project.md): Start every Python project with the same tools and checks.
- [Supply chain security](./secure-dependencies.md): Reduce the risk that comes from the packages you install.
