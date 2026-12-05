---
id: managing-python-dependencies-with-pnpm
description: 'Install the Python tools of a Node.js repository with the same pnpm install.'
labels: [python, dependencies, tooling]
---

# Python with pnpm

> Install the Python tools of a Node.js repository with the same pnpm install.

---

## Purpose

When a Node.js repository needs a few Python tools, pnpm 12 can install them with the npm packages: one command, one store, one list of approved builds, and one lock policy in CI.

## Prerequisites

- The repository uses [pnpm](./managing-dependencies-with-pnpm.md) 12.5 or later.
- The Python dependencies are in `pyproject.toml`.

## Dependencies

- pnpm 12.5 or later, with `python.enabled`

---

## Add Python packages

### Correct way

Run `pnpm add -D pypi:<name>@<version>`, which pins the exact version, and approve each build backend or git source in `allowBuilds` with a `pkg:pypi/` key.

### Bad way

- A Python package without a pin. pnpm has no release delay for Python, so it installs whatever was published last.
- Letting Renovate update `pyproject.toml`. It cannot update `pylock.toml`, and the frozen install fails.

## Update Python packages

### Correct way

Run `pnpm outdated`, check that each new version is at least 3 days old on PyPI, then run `pnpm update --latest pypi:<name>`.

### Bad way

Editing the pin in `pyproject.toml` by hand, without updating `pylock.toml`.

## Keep the files clean

### Correct way

Commit `pylock.toml`, ignore `.venv` without a trailing slash, and keep `pylock.toml` out of the formatters.

### Bad way

Ignoring `.venv/`, which does not match the link that pnpm creates, so Git lists it.

---

## Examples

`pnpm-workspace.yaml`:

```yaml
allowBuilds:
  'pkg:pypi/hatchling': true

python:
  enabled: true
```

```bash
pnpm add -D pypi:ruff@0.17.6
pnpm exec ruff check .
```

---

## Verification

```bash
pnpm install --frozen-lockfile
pnpm exec python --version
```

Both pass, with the Python version of `.python-version`.

## Troubleshooting

| Problem                                        | Solution                                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------------ |
| `requires approval of pkg:pypi/<name>`         | Read what the build does, then add the key to `allowBuilds`.             |
| pnpm skips the project and warns about `.venv` | Another tool made that `.venv`. Delete it, and run `pnpm install` again. |
| Git lists `.venv`                              | Ignore `.venv` without a trailing slash.                                 |

## Related

- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages.
- [uv](./configure-uv.md): Install the same Python and the same packages on every computer and in CI.
- [Supply chain security](./secure-dependencies.md): Reduce the risk that comes from the packages you install.
