---
id: managing-dependencies-with-pnpm
description: 'Install JavaScript packages, and manage projects that contain several packages.'
labels: [tooling, dependencies, monorepo]
---

# pnpm

> Install JavaScript packages, and manage projects that contain several packages.

---

## Purpose

[pnpm](https://pnpm.io/) is fast, keeps the versions in a monorepo consistent, and does not run the install scripts of a package unless you allow it.

## Prerequisites

- `package.json` sets the pnpm version in `packageManager`.

## Dependencies

- pnpm 10 or later

---

## Manage versions

### Correct way

- Add each dependency to the package that uses it.
- Put shared versions in the `catalog` section of `pnpm-workspace.yaml`, and use `catalog:` in `package.json`.
- Publish with `pnpm publish`, which replaces `catalog:` and `workspace:` with real versions.

### Bad way

- Every dependency in the root `package.json`.
- A different version of the same tool in each package.

## Allow build scripts

### Correct way

If a package needs its install script, check the package first. Then add it under `allowBuilds`.

### Bad way

Allowing a package you do not know because the install failed.

---

## Examples

`pnpm-workspace.yaml`:

```yaml
packages:
  - 'packages/*'
catalog:
  typescript: ^5.9.0
allowBuilds:
  lefthook: true
```

`packages/app/package.json`:

```json
{
  "dependencies": { "@acme/ui": "workspace:*" },
  "devDependencies": { "typescript": "catalog:" }
}
```

```bash
pnpm install
pnpm --filter @acme/app build
```

---

## Verification

```bash
pnpm install --frozen-lockfile
```

It finishes without an error and without changing the lockfile.

## Troubleshooting

| Problem                                    | Solution                                                          |
| ------------------------------------------ | ----------------------------------------------------------------- |
| pnpm ignored a build script                | Check the package, then add it under `allowBuilds`.               |
| A package cannot find its dependency       | Add the dependency to the `package.json` of that package.         |
| A tool cannot find a plugin                | Add the plugin's name to `publicHoistPattern`.                    |
| CI fails with `ERR_PNPM_OUTDATED_LOCKFILE` | Run `pnpm install` on your computer, and commit `pnpm-lock.yaml`. |

## Related

- [Prettier](./configure-prettier.md): Format your files automatically.
