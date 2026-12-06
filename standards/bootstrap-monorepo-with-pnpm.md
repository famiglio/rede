---
id: bootstrap-monorepo-with-pnpm
description: 'Give every package of a monorepo the same shape, and keep the root for shared tools.'
labels: [monorepo, tooling, dependencies]
---

# Monorepo structure

> Give every package of a monorepo the same shape, and keep the root for shared tools.

---

## Purpose

A monorepo lets one pull request change an app and the packages it uses together. When every package has the same folders, scripts, and configuration, people and agents can work in any of them, and the tools can run them all from the root.

## Prerequisites

- The repository uses [pnpm](./managing-dependencies-with-pnpm.md).

## Dependencies

- pnpm workspaces
- [Turborepo](./configure-turborepo.md), to run the tasks of every package

---

## Lay out the packages

### Correct way

Put deployed code in `apps/` and installable code in `packages/`. Name each folder after its package, and link packages with `workspace:*`.

### Bad way

- A `shared` package that collects unrelated code, so every app depends on everything.
- Imports through relative paths into another package's `src/`.

## Keep the root small

### Correct way

Keep the root `package.json` private, with the tools that run on the whole repository and scripts that call Turborepo. Each package declares its own dependencies.

### Bad way

Installing a library at the root because several packages use it. The packages then work only inside this repository.

---

## Examples

```text
apps/
  web/        @acme/web
  api/        @acme/api
packages/
  ui/         @acme/ui
  config/     @acme/config
package.json  private, shared tools
pnpm-workspace.yaml
turbo.json
```

`pnpm-workspace.yaml`:

```yaml
packages:
  - apps/*
  - packages/*
```

---

## Verification

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm lint:types && pnpm test
```

Every task passes from the root.

## Troubleshooting

| Problem                                    | Solution                                                     |
| ------------------------------------------ | ------------------------------------------------------------ |
| A package works only inside the monorepo   | Add its missing dependencies to its own `package.json`.      |
| `pnpm install` reports a cycle             | Move the shared code into a new package that both depend on. |
| Turborepo builds packages in a wrong order | Add `"dependsOn": ["^build"]` to the task in `turbo.json`.   |

## Related

- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages.
- [Turborepo](./configure-turborepo.md): Run scripts across a monorepo in the right order, and skip work that is already done.
- [New Node.js projects](./bootstrap-node-project.md): Start every Node.js project with the same tools and checks.
