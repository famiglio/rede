---
name: testing-with-pytest
description: Write and run isolated Python tests with pytest and coverage - tests in tests/, strict configuration in [tool.pytest], fixtures and conftest.py, tmp_path and monkeypatch instead of real files and environment, parametrize, markers, and pytest-cov with a minimum. Use when configuring pytest, writing or fixing Python tests, or measuring coverage.
license: MIT
compatibility: Requires pytest 9 and uv. Tested with pytest 9.2 and pytest-cov 7.
metadata:
  author: famiglio
  category: testing
---

# Testing with pytest

[pytest](https://docs.pytest.org/) finds the `test_*` functions in `tests/`, runs them, and shows why an `assert` failed. Each test must pass alone, in any order, without touching real files, the network, or the environment of the computer.

## Prerequisites

- The project uses uv and the src layout (see the `bootstrapping-python-projects` skill). Read `[tool.pytest]` or `[tool.pytest.ini_options]` in `pyproject.toml`, and `conftest.py`, if they exist.

## Procedure

1. **Install pytest and pytest-cov** in the dev group:

   ```bash
   uv add --dev pytest pytest-cov
   ```

2. **Configure it** in `pyproject.toml`. `strict = true` fails on unknown markers, typos in the configuration, and `xfail` tests that pass:

   ```toml
   [tool.pytest]
   testpaths = ['tests']
   strict = true
   addopts = ['-ra']
   markers = ['slow: takes more than a second']
   
   [tool.coverage.run]
   source = ['my_package']
   branch = true
   
   [tool.coverage.report]
   fail_under = 90
   show_missing = true
   ```

   pytest before 9 reads only `[tool.pytest.ini_options]`, with `--strict-markers` and `--strict-config` in `addopts`.

3. **Write tests in `tests/`,** named `test_<module>.py`, with type hints. Import the package by name: with the src layout, uv installs it.

   ```python
   import pytest

   from my_package import slugify


   @pytest.mark.parametrize(('text', 'expected'), [('Hello World', 'hello-world'), ('  a  ', 'a')])
   def test_slugify(text: str, expected: str) -> None:
       assert slugify(text) == expected


   def test_slugify_rejects_empty_text() -> None:
       with pytest.raises(ValueError, match='empty'):
           slugify('')
   ```

4. **Isolate each test with the built-in fixtures,** never with real paths or variables:

   | Need                         | Fixture                                     |
   | ---------------------------- | ------------------------------------------- |
   | A folder to write files      | `tmp_path`, a new `Path` for each test      |
   | An environment variable      | `monkeypatch.setenv('APP_MODE', 'test')`    |
   | Replace a function           | `monkeypatch.setattr(module, 'name', fake)` |
   | Check printed output or logs | `capsys`, `caplog`                          |

   `monkeypatch` undoes every change after the test. Put fixtures that several files share in `tests/conftest.py`. Never call the network: replace the client with a fake.

5. **Mark slow tests** with a marker listed in `markers`, and skip them locally with `-m 'not slow'`. CI runs them all.

6. **Run the tests:**

   ```bash
   uv run pytest # all tests
   uv run pytest tests/test_x.py -k slugify
   uv run pytest --cov # with coverage and the minimum
   ```

   In CI, run `uv run pytest --cov` as its own step after `uv sync --locked`.

## Verification

```bash
uv run pytest --cov
```

Every test passes, and the coverage reaches `fail_under`. Each new test also passes alone with `uv run pytest <file>::<test>`.
