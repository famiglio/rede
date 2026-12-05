---
id: update-dependencies
description: 'Update dependencies in small, regular steps.'
labels: [workflow, dependencies, security]
---

# Dependency updates

> Update dependencies in small, regular steps.

---

## Purpose

Small updates are easier to check than one large update after a year.

## Prerequisites

- CI runs on every pull request.

## Dependencies

- Git 2.40 or later
- The project's package manager
- Optional: [Renovate](./configure-renovate.md), which opens the pull requests

---

## Decide what to merge

### Correct way

| Update                        | What to do                                                       |
| ----------------------------- | ---------------------------------------------------------------- |
| High or critical security fix | Merge it as soon as it is verified                               |
| Patch or minor                | Review these together, once a week                               |
| Major                         | Give each one its own pull request, and read the migration guide |

### Bad way

One pull request with several major updates. When it fails, you do not know which one is the cause.

## Review an update

### Correct way

- Wait a few days after a release, except for security fixes.
- Look through the lock file for packages and install scripts you do not expect.
- If you hold a package back, write down why.

### Bad way

Merging because CI is green, without opening the lock file.

---

## Examples

```bash
git diff --stat -- package.json pnpm-lock.yaml
pnpm install --frozen-lockfile
pnpm audit --audit-level=high
```

Python packages installed by pnpm, which Renovate cannot update:

```bash
pnpm outdated
pnpm update --latest pypi:commitizen
```

See [Python with pnpm](./managing-python-dependencies-with-pnpm.md).

---

## Verification

Run the checks and the tests. `pnpm audit` must not report new problems.

## Troubleshooting

| Problem                                                     | Solution                                                                         |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| An update breaks the build                                  | Read the release notes, and fix the code in the same pull request.               |
| Two packages need different versions of the same dependency | Wait for an update of the older one, and write down why you hold the other back. |

## Related

- [Renovate](./configure-renovate.md): Get a pull request when one of your dependencies has an update.
- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages.
