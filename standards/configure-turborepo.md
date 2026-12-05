---
id: configure-turborepo
description: 'Run scripts across a monorepo in the right order, and skip work that is already done.'
labels: [tooling, monorepo]
---

# Turborepo

> Run scripts across a monorepo in the right order, and skip work that is already done.

---

## Purpose

[Turborepo](https://turborepo.dev/) saves the result of each task, so you do not build the same code twice.

## Prerequisites

- The repository contains several packages.
- The packages use the same script names.

## Dependencies

- `turbo` 2

---

## Describe the tasks

### Correct way

- Use `^build` to build the packages you depend on first.
- List the files a task creates in `outputs`, so Turborepo can restore them.

### Bad way

A `build` task without `outputs`. Turborepo skips the build, but the files are missing.

## Use the cache

### Correct way

- Set `cache` to `false` for tasks that change your source files.
- Keep `node_modules`, `.turbo`, and the build folders in `.gitignore`.

### Bad way

Running with `--force` every time. If that fixes a result, the task has missing `inputs` or `outputs`.

---

## Examples

`turbo.json`:

```json
{
  "$schema": "https://turborepo.dev/schema.json",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "test": { "dependsOn": ["^build"], "outputs": [] },
    "lint:fix": { "cache": false }
  }
}
```

```bash
pnpm exec turbo run build
pnpm exec turbo run build --filter=my-package...
```

The second command builds one package and everything it depends on.

---

## Verification

```bash
pnpm exec turbo run build
pnpm exec turbo run build
```

The second run takes all the results from the cache.

## Troubleshooting

| Problem                                | Solution                                                             |
| -------------------------------------- | -------------------------------------------------------------------- |
| Nothing is ever cached                 | Add `node_modules`, `.turbo`, and the build folders to `.gitignore`. |
| A result is out of date                | Add the missing files to `inputs`.                                   |
| Files are missing after a cached build | Add them to `outputs`.                                               |

## Related

- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages.
- [TypeScript](./configure-typescript.md): Use strict settings, and separate checking, building, and testing.
