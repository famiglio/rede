---
id: testing-with-pytest
description: 'Run fast, isolated tests for your Python code.'
labels: [testing, python, quality]
---

# pytest

> Run fast, isolated tests for your Python code.

---

## Purpose

[pytest](https://docs.pytest.org/) runs plain functions with `assert` as tests, and its fixtures give each test a clean folder and environment. Tests that pass alone and in any order can be trusted when they fail.

## Prerequisites

- The project uses [uv](./configuring-uv.md).

## Dependencies

- `pytest` 9
- `pytest-cov`, for coverage

---

## Isolate the tests

### Correct way

Use `tmp_path` for files and `monkeypatch` for environment variables and replaced functions. Share fixtures in `tests/conftest.py`.

### Bad way

- Tests that write in the repository, read the real `HOME`, or call the network.
- Tests that pass only after another test has run.

## Configure pytest

### Correct way

Set `strict = true` in `[tool.pytest]`, list every marker, and set a coverage minimum with `fail_under`.

### Bad way

A marker with a typo, which pytest without strict mode accepts, so the test never runs where you expect.

---

## Examples

`pyproject.toml`:

```toml
[tool.pytest]
testpaths = ['tests']
strict = true
markers = ['slow: takes more than a second']

[tool.coverage.report]
fail_under = 90
```

`tests/test_config.py`:

```python
from pathlib import Path

import pytest

from my_package import load_config


def test_load_config(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv('APP_MODE', 'test')
    file = tmp_path / 'config.toml'
    file.write_text("name = 'demo'")
    assert load_config(file).name == 'demo'
```

---

## Verification

```bash
uv run pytest --cov
```

Every test passes, and the coverage reaches the minimum.

## Troubleshooting

| Problem                               | Solution                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `ModuleNotFoundError` for the package | Use the src layout, and run `uv run pytest`, which installs the package. |
| `'slow' not found in markers`         | Add the marker to `markers` in `[tool.pytest]`.                          |
| A test fails only with the others     | It shares state. Use `tmp_path` and `monkeypatch`, or a fixture.         |

## Related

- [Vitest](./testing-with-vitest.md): Run fast tests for your TypeScript code.
- [New Python projects](./bootstrapping-python-projects.md): Start every Python project with the same tools and checks.
