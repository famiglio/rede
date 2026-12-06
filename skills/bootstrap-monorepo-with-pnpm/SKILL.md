---
name: bootstrap-monorepo-with-pnpm
description: Lay out a pnpm monorepo that stays easy to change - apps/ and packages/, one pnpm-workspace.yaml with a catalog, internal packages with workspace:*, a private root that holds only the shared tools, the same scripts in every package, per-package TypeScript and tests, Turborepo tasks, and versioning several packages. Use when creating a monorepo, adding or moving a package, or turning a single-package repository into a monorepo.
license: MIT
compatibility: Requires pnpm 10 or later and Node.js. Tested with pnpm 12 and Turborepo 2.
metadata:
  author: famiglio
  category: architecture
---

# Bootstrap Monorepo with pnpm

A monorepo keeps several packages in one repository, so a change that touches them all is one pull request. It stays easy to work in when every package has the same shape, and when the root holds only what all packages share.

## Prerequisites

- Read `pnpm-workspace.yaml`, the root `package.json`, and `turbo.json` if they exist.
- Know each package: what it does, who uses it, and whether it is published.

## Procedure

1. **Put each package in one of two folders:**

   ```text
   apps/       deployed or run, never installed by others: web, api, cli
   packages/   installed by apps or published: ui, config, utils
   ```

   Name each folder after its package without the scope: `packages/ui` holds `@acme/ui`. Avoid deep nesting, and a `shared` or `common` package that collects unrelated code.

2. **List the folders in `pnpm-workspace.yaml`,** with one catalog for the versions every package shares (see the `managing-dependencies-with-pnpm` skill):

   ```yaml
   packages:
     - apps/*
     - packages/*

   catalog:
     typescript: ^6.0.2
     vitest: ^4.1.0
   ```

3. **Keep the root private,** with only the tools that run on the whole repository: ESLint, Prettier, CSpell, Commitlint, Lefthook, and Turborepo. Install them with `pnpm add -D -w`. Each package declares its own dependencies with `pnpm --filter @acme/web add`, never by relying on the root.

4. **Link internal packages with `workspace:*`:**

   ```json
   "dependencies": { "@acme/ui": "workspace:*" }
   ```

   An app may depend on packages, and a package on other packages. Never let a package depend on an app, and never create a cycle.

5. **Give every package the same scripts:** `build`, `lint:types`, and `test`, with the `naming-scripts` skill. Root scripts run them in every package through Turborepo, set up with the `configure-turborepo` skill:

   ```json
   "scripts": {
     "build": "turbo run build",
     "lint:types": "turbo run lint:types",
     "test": "turbo run test"
   }
   ```

6. **Give every package its own `tsconfig.json`** that extends a preset (see the `configure-typescript` skill), its own `tests/`, and its own `README.md`. Export each package from `exports` in its `package.json`, and import other packages by name, never by a relative path such as `../../packages/ui/src`.

7. **Version the published packages together or apart:**

   - Changesets, with `fixed` for packages that always share a version and `linked` for packages that move together: see the `version-with-changesets` skill.
   - Use the package names as commit scopes, so the history shows which package changed (see the `writing-commit-messages` skill).

## Verification

```bash
pnpm install --frozen-lockfile
pnpm -r ls --depth -1
pnpm build && pnpm lint:types && pnpm test
```

Every package is listed, the install needs no change, and the tasks pass from the root.
