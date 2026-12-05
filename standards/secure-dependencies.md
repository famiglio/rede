---
id: secure-dependencies
description: 'Reduce the risk that comes from the packages you install.'
labels: [security, dependencies]
---

# Supply chain security

> Reduce the risk that comes from the packages you install.

---

## Purpose

Your project runs code from hundreds of packages, so one compromised package can affect you.

## Prerequisites

- The lock file is in Git.

## Dependencies

- A package manager with a lock file, such as pnpm

---

## Install packages

### Correct way

- In CI, install exactly what the lock file says: `pnpm install --frozen-lockfile`, or `uv sync --locked`.
- Allow install scripts only for packages you have checked.
- Wait a few days before you use a new release: `minimumReleaseAge` in pnpm, `exclude-newer` in uv.

### Bad way

- `pnpm install --no-frozen-lockfile` or `uv sync` in CI.
- Adding a package because its name matches the project, without checking who publishes it.
- Allowing every install script to make a warning disappear.

## Keep the risk low

### Correct way

Check for known problems regularly, and remove packages you do not use. Publish your own packages with provenance, so people can verify where they were built.

### Bad way

Adding a package for something that the language already offers.

---

## Examples

```bash
pnpm install --frozen-lockfile
pnpm audit --audit-level=high
```

`pnpm-workspace.yaml`:

```yaml
allowBuilds:
  lefthook: true
```

For the weekly routine, see [Dependency updates](./update-dependencies.md).

---

## Verification

```bash
pnpm install --frozen-lockfile
pnpm audit --audit-level=high
uv sync --locked
uv audit --locked
```

Every command finishes without an error. Run the uv commands in projects with `uv.lock`.

## Troubleshooting

| Problem                                                     | Solution                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| The installation fails because the lock file is out of date | Run `pnpm install` on your machine, and commit the lock file. |
| A problem has no fix yet                                    | Check if it affects you, and write down your decision.        |

## Related

- [Dependency updates](./update-dependencies.md): Update dependencies in small, regular steps.
- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages.
- [GitHub Actions security](./secure-github-actions.md): Give workflows only the access they need.
- [Python with pnpm](./managing-python-dependencies-with-pnpm.md): Install the Python tools of a Node.js repository with the same pnpm install.
- [uv](./configure-uv.md): Install the same Python and the same packages on every computer and in CI.
