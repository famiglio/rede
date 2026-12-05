---
id: configuring-ruff
description: 'Find likely bugs in Python code, and format it the same way everywhere.'
labels: [python, quality, formatting]
---

# Ruff

> Find likely bugs in Python code, and format it the same way everywhere.

---

## Purpose

[Ruff](https://docs.astral.sh/ruff/) lints and formats Python in one fast tool. One configuration in `pyproject.toml` gives the same results in the editor, in the Git hook, and in CI.

## Prerequisites

- The project uses [uv](./configuring-uv.md).

## Dependencies

- `ruff`, pinned in the dev group

---

## Choose the rules

### Correct way

Select a list of rule families, such as `E`, `W`, `F`, `I`, `B`, `UP`, `SIM`, `PGH`, and `RUF`, and add families on purpose.

### Bad way

- `select = ['ALL']`, which adds every new rule of every Ruff update.
- A bare `# noqa`, which hides every error on the line, including future ones.

## Format the code

### Correct way

Run `ruff format` with its defaults, in the hook and in the editor, and check with `ruff format --check` in CI.

### Bad way

Running Black and isort next to Ruff. They disagree on small details, and the files change on each run.

---

## Examples

`pyproject.toml`:

```toml
[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ['E', 'W', 'F', 'I', 'B', 'UP', 'SIM', 'PGH', 'RUF']

[tool.ruff.lint.per-file-ignores]
'__init__.py' = ['F401']
```

```python
import readline  # noqa: F401 - imported for its side effect on input()
```

---

## Verification

```bash
uv run ruff check .
uv run ruff format --check .
```

Both pass.

## Troubleshooting

| Problem                                   | Solution                                                                     |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| `PGH004 Use specific rule codes`          | Replace the bare `# noqa` with the code of the rule, such as `# noqa: E501`. |
| `RUF100 Unused noqa directive`            | Remove the comment: the line no longer breaks the rule.                      |
| VS Code formats differently from the hook | Set `charliermarsh.ruff` as the Python formatter, and remove Black.          |

## Related

- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.
- [New Python projects](./bootstrapping-python-projects.md): Start every Python project with the same tools and checks.
