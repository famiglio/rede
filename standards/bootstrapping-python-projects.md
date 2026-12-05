---
id: bootstrapping-python-projects
description: 'Start every Python project with the same tools and checks.'
labels: [python, tooling, quality]
---

# New Python projects

> Start every Python project with the same tools and checks.

---

## Purpose

When every project uses uv, Ruff, mypy, pytest, and the same hooks, people and agents can move between projects without learning a new setup. The checks also catch problems from the first commit, when they are cheap to fix.

## Prerequisites

- [uv](./configuring-uv.md) is installed.

## Dependencies

- uv
- Ruff, mypy, pytest, Lefthook, and commitizen, in the dev group

---

## Lay out the code

### Correct way

Create the project with `uv init --lib` or `uv init --app`, keep the code in `src/<package>/` and the tests in `tests/`, and pin Python in `.python-version`.

### Bad way

A package folder at the root next to `setup.py` and `requirements.txt`: the tests import the folder instead of the installed package.

## Check the code

### Correct way

Run `ruff check`, `ruff format --check`, `mypy` in strict mode, and `pytest`, in the pre-commit hook for the staged files and in CI for all files.

### Bad way

Adding the linter or the type checker after a year, when it reports hundreds of problems at once.

---

## Examples

```bash
uv init --lib my-package
cd my-package
uv python pin 3.14
uv add --dev ruff mypy pytest lefthook commitizen
uv run lefthook install
```

`pyproject.toml`:

```toml
[tool.ruff.lint]
select = ['E', 'F', 'I', 'B', 'UP', 'SIM', 'RUF']

[tool.mypy]
strict = true
```

---

## Verification

```bash
uv run ruff check . && uv run ruff format --check . && uv run mypy src tests && uv run pytest
```

Every check passes.

## Troubleshooting

| Problem                              | Solution                                                     |
| ------------------------------------ | ------------------------------------------------------------ |
| Tests cannot import the package      | Use the src layout, and run them with `uv run pytest`.       |
| mypy reports `missing library stubs` | Add the `types-*` package for that library to the dev group. |
| The hook does not run                | Run `uv run lefthook install` after cloning.                 |

## Related

- [New Node.js projects](./bootstrapping-node-projects.md): Start every Node.js project with the same tools and checks.
- [uv](./configuring-uv.md): Install the same Python and the same packages on every computer and in CI.
- [commitizen](./versioning-with-commitizen.md): Let the commit messages decide the next version, and update every file that holds it.
