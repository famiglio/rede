---
id: publishing-to-pypi
description: 'Check a Python package before you publish it, and publish it from CI without tokens.'
labels: [release, python, security]
---

# Releasing to PyPI

> Check a Python package before you publish it, and publish it from CI without tokens.

---

## Purpose

A version on PyPI can never be uploaded again, and a leaked token lets anyone publish in your name. Checking the built files and publishing with trusted publishing avoids both problems.

## Prerequisites

- The project uses [uv](./configuring-uv.md).
- The project has a trusted publisher on PyPI.

## Dependencies

- uv
- A GitHub Actions environment, such as `pypi`, with required reviewers

---

## Check the package

### Correct way

Run `uv build`, list the files of the wheel and the sdist, and upload to TestPyPI first when the package is new.

### Bad way

Publishing without reading the sdist, which can contain local files or secrets.

## Publish

### Correct way

Publish from a workflow with `id-token: write`, an environment, and `uv publish`, which uses trusted publishing.

### Bad way

- A PyPI API token in a repository secret, or on a computer.
- Running `uv publish` from a computer for a real release.

---

## Examples

```bash
rm -rf dist
uv build
python3 -m zipfile -l dist/*.whl
tar tzf dist/*.tar.gz
uv publish --index testpypi --dry-run
```

---

## Verification

```bash
uvx --from my-package== -c 'import my_package' < version > python
```

The new version installs from PyPI and imports.

## Troubleshooting

| Problem                               | Solution                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| `File already exists`                 | The version is used up. Release a new version.                                |
| `invalid-publisher` in GitHub Actions | The repository, workflow file, or environment differs from the PyPI settings. |
| The README does not show on PyPI      | Set `readme` in `[project]`.                                                  |

## Related

- [Releasing to npm](./publishing-to-npm.md): Check an npm package before you publish it, and publish it safely.
- [GitHub Actions security](./securing-github-actions.md): Give workflows only the access they need.
