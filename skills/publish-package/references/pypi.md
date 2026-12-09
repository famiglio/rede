# Publish to PyPI

Read this to publish a Python package to PyPI.

A release on PyPI cannot be replaced: a version number, once uploaded, is used up even if you delete the files. Check the package before it leaves the computer, and publish from CI, where no long-lived token can leak.

## Before you start

- The project uses uv and a build backend, such as the src layout of `uv init --lib` (see the `bootstrap-python-project` skill).
- The version is set for this release (see the `prepare-release` skill).
- **Publish only when the user asks.** Never upload from an agent without approval.

## Steps

1. **Complete `[project]`** in `pyproject.toml`. PyPI shows these fields:

   ```toml
   [project]
   name = 'my-package'
   description = 'One sentence about what it does.'
   readme = 'README.md'
   license = 'MIT'
   requires-python = '>=3.11'
   authors = [{ name = 'Name' }]
   classifiers = ['Programming Language :: Python :: 3', 'Typing :: Typed']
   
   [project.urls]
   Repository = 'https://github.com/owner/repo'
   Changelog = 'https://github.com/owner/repo/blob/main/CHANGELOG.md'
   ```

   Check on PyPI that the name is free, and that it is not too close to a popular package.

2. **Build and read the contents:**

   ```bash
   rm -rf dist
   uv build
   python3 -m zipfile -l dist/*.whl
   tar tzf dist/*.tar.gz
   ```

   The wheel holds only the package and its `dist-info`. The sdist holds the source, `pyproject.toml`, `README.md`, and the license, but no `.env`, local files, or build leftovers.

3. **Upload to TestPyPI first** when the package or the workflow is new (RL-14). Add the index to `pyproject.toml` for local dry-runs:

   ```toml
   [[tool.uv.index]]
   name = 'testpypi'
   url = 'https://test.pypi.org/simple/'
   publish-url = 'https://test.pypi.org/legacy/'
   explicit = true
   ```

   Run `uv publish --index testpypi --dry-run` locally to check the built files, then test the actual upload path and trusted publisher in CI against TestPyPI (without `--dry-run`) before publishing to production PyPI: register a TestPyPI trusted publisher for the `testpypi` GitHub environment, and run the `publish-testpypi` job in step 4 first.

4. **Publish from GitHub Actions with trusted publishing and provenance,** never with an API token in a secret (RL-11). On PyPI (and TestPyPI for step 3), add a trusted publisher with the repository, the workflow file name (`.github/workflows/publish-pypi.yml`), and the environment (`testpypi` or `pypi`). Build with `uv build` and upload with `pypa/gh-action-pypi-publish` so PEP 740 provenance attestations are generated and uploaded automatically (`uv publish` uploads existing attestations but does not generate them on its own). Following the continuous-integration standard (CI-2, CI-7, CI-8, CI-9, CI-10, CI-13, CI-14):

   ```yaml
   name: Publish to PyPI

   on:
     push:
       tags: ['v*']

   permissions: {}

   jobs:
     publish-testpypi:
       name: Publish to TestPyPI
       runs-on: ubuntu-latest
       timeout-minutes: 10
       environment: testpypi
       permissions:
         contents: read
         id-token: write
       steps:
         - uses: actions/checkout@<commit SHA> # vX.Y.Z
           with:
             persist-credentials: false
         - uses: astral-sh/setup-uv@<commit SHA> # vX.Y.Z
         - run: uv build
         - uses: pypa/gh-action-pypi-publish@<commit SHA> # vX.Y.Z
           with:
             repository-url: https://test.pypi.org/legacy/

     publish:
       name: Publish to PyPI
       needs: publish-testpypi
       runs-on: ubuntu-latest
       timeout-minutes: 10
       environment: pypi
       permissions:
         contents: read
         id-token: write
       steps:
         - uses: actions/checkout@<commit SHA> # vX.Y.Z
           with:
             persist-credentials: false
         - uses: astral-sh/setup-uv@<commit SHA> # vX.Y.Z
         - run: uv build
         - uses: pypa/gh-action-pypi-publish@<commit SHA> # vX.Y.Z
   ```

   Protect the `testpypi` and `pypi` environments with required reviewers, so a person approves each release (RL-15). Once the package and workflow are verified on TestPyPI, you can make `publish-testpypi` optional or keep it as a staging gate.

5. **Check the release** on PyPI: install it in a clean environment and import it.

## Verification

```bash
uvx --from "my-package==<version>" python -c 'import my_package; print(my_package.__name__)'
```

It installs the new version from PyPI and prints the package name. Before the release, `uv publish --dry-run` passes.
