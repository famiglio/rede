---
name: publishing-to-pypi
description: Check, build, and publish a Python package to PyPI safely - [project] metadata, uv build, the contents of the wheel and the sdist, TestPyPI first, and trusted publishing from GitHub Actions with an environment instead of API tokens. Use when preparing or reviewing a PyPI release, or setting up the publish workflow.
license: MIT
compatibility: Requires uv 0.9 or later, and a PyPI account with trusted publishing. Tested with uv 0.13.
metadata:
  author: famiglio
  category: release
---

# Publishing to PyPI

A release on PyPI cannot be replaced: a version number, once uploaded, is used up even if you delete the files. Check the package before it leaves the computer, and publish from CI, where no long-lived token can leak.

## Prerequisites

- The project uses uv and a build backend, such as the src layout of `uv init --lib` (see the `bootstrapping-python-projects` skill).
- The version is set for this release (see the `versioning-with-commitizen` skill).
- **Publish only when the user asks.** Never upload from an agent without approval.

## Procedure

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

3. **Upload to TestPyPI first** when the package or the workflow is new. Add the index to `pyproject.toml`:

   ```toml
   [[tool.uv.index]]
   name = 'testpypi'
   url = 'https://test.pypi.org/simple/'
   publish-url = 'https://test.pypi.org/legacy/'
   explicit = true
   ```

   `uv publish --index testpypi --dry-run` checks the files without uploading them.

4. **Publish from GitHub Actions with trusted publishing,** never with an API token in a secret. On PyPI, add a trusted publisher with the repository, the workflow file name, and the environment `pypi`. Then, following the `securing-github-actions` skill:

   ```yaml
   on:
     push:
       tags: ['v*']

   jobs:
     publish:
       runs-on: ubuntu-latest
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
         - run: uv publish
   ```

   `uv publish` finds the trusted publisher by itself in GitHub Actions. Protect the `pypi` environment with required reviewers, so a person approves each release.

5. **Check the release** on PyPI: install it in a clean environment and import it.

## Verification

```bash
uvx --from my-package== -c 'import my_package; print(my_package.__name__)' < version > python
```

It installs the new version from PyPI and prints the package name. Before the release, `uv publish --dry-run` passes.
