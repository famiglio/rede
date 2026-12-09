---
name: bootstrap-monorepo
description: Create a pnpm workspace monorepo, or bring one up to the monorepos standard, or add a package to one - apps/ and packages/ folders, pnpm-workspace.yaml with one catalog, a private root with only the repository-wide tools, workspace:* links through exports, the same scripts in every package, Turborepo tasks with outputs and ^build, and Changesets for published packages. Use when the user creates a monorepo or workspace, adds an app or a package to one, edits pnpm-workspace.yaml or turbo.json, imports another package by a relative path, or gets a wrong result from the Turborepo cache.
license: MIT
compatibility: Requires Node.js 24 or later, pnpm 12, Git and Turborepo 2.
metadata:
  author: famiglio
  standard: monorepos
---

# Bootstrap Monorepo

Set up a pnpm workspace where every package looks the same and the boundaries are clear, as the monorepos standard says. Each package is a Node.js project: the `bootstrap-node-project` skill sets up the tools.

<!-- famiglio:requirements:start monorepos -->
<!-- Copied from the monorepos standard by `pnpm sync:skills`. Do not edit. -->

- **MR-1** (must) Put deployed or run code in `apps/` and installable or published code in `packages/`, and name each folder after its package without the scope.
- **MR-2** (must) List the folders in `pnpm-workspace.yaml`, with one catalog for the versions that every package shares (DP-4).
- **MR-3** (must) Keep the root `package.json` private, with only the tools that run on the whole repository, installed with `pnpm add -D -w`.
- **MR-4** (must) Declare the dependencies of each package in its own `package.json`, never by relying on the root.
- **MR-5** (must) Link internal packages with `workspace:*`, and import them by name through their `exports`, never by a relative path into their source.
- **MR-6** (must not) Let a package depend on an app, or create a dependency cycle.
- **MR-7** (must) Give every package the same scripts, such as `build`, `lint:types` and `test`, and its own `tsconfig.json`, tests and README.
- **MR-8** (must) Run the package scripts from the root through Turborepo, with `^build` for tasks that need their dependencies built.
- **MR-9** (must) List the files that each Turborepo task writes in `outputs`, use `[]` for a task that writes nothing, and turn off the cache for tasks that change source files.
- **MR-10** (must not) Fix a wrong cached result with `--force`. Fix the `inputs` or `outputs` of the task instead.
- **MR-11** (should) Version published packages with Changesets, with `fixed` for packages that always share a version, and the package names as commit scopes (CM-3).

<!-- famiglio:requirements:end -->

## Steps

1. **Read the workspace and ask the user about each package:** what it does, who uses it, and whether it is published. Read `pnpm-workspace.yaml`, the root `package.json` and `turbo.json` when they exist. A repository with one package is not a monorepo: use the `bootstrap-node-project` skill.
2. **Put each package in its folder** (MR-1): deployed or run code in `apps/`, installable or published code in `packages/`, each folder named after its package without the scope, so `packages/ui` holds `@acme/ui`. Avoid a `shared` or `common` package that collects unrelated code. Move existing folders with `git mv` (NM-6).
3. **List the folders in `pnpm-workspace.yaml`,** with one catalog for the shared versions (MR-2, DP-4):

   ```yaml
   packages:
     - apps/*
     - packages/*

   catalog:
     typescript: npm:@typescript/typescript6@^6.0.2
     vitest: ^4.1.0
   ```

   Each package uses `"vitest": "catalog:"`.

4. **Set up the root** as a Node.js project. Follow the `bootstrap-node-project` skill's root setup entry point (steps 2, 3, 4, 7, and 8, skipping package-level steps 5 and 6, then stopping after step 8 instead of redirecting back here), then keep the root private with only the tools that run on the whole repository, such as ESLint, Prettier, CSpell, Commitlint, Lefthook and Turborepo (MR-3):

   ```sh
   pnpm add -D -w turbo
   ```

5. **Run the package scripts through Turborepo** with [references/turborepo.md](references/turborepo.md) (MR-8, MR-9, MR-10).
6. **Add each package** with the steps of [Add a Package](#add-a-package).
7. **Version the published packages with Changesets,** with `fixed` for packages that always share a version, using the `prepare-release` skill (MR-11). The package names are the commit scopes of `@famiglio/commitlint-config` (CM-3).
8. **Check** the workspace from the root:

   ```sh
   pnpm install --frozen-lockfile
   pnpm -r ls --depth -1
   pnpm build
   pnpm lint+fmt:check
   pnpm test
   ```

   Every package is listed, the install changes nothing, and every task passes. Run `pnpm build` again: Turborepo reports every task as cached.

## Add a Package

1. **Create the folder** in `apps/` or `packages/` (MR-1), and set it up with the `bootstrap-node-project` skill, from step 3. Skip the tools that the root already runs, such as ESLint and Lefthook.
2. **Declare its own dependencies** in its `package.json`, never by relying on the root (MR-4). Take the shared versions from the catalog, then install:

   ```json
   "devDependencies": { "vitest": "catalog:" }
   ```

   ```sh
   pnpm install
   ```

3. **Link internal packages with `workspace:*`,** and import them by name through their `exports`, never by a relative path into their source (MR-5):

   ```json
   "dependencies": { "@acme/ui": "workspace:*" }
   ```

   A package never depends on an app, and no dependency forms a cycle (MR-6).

4. **Give it the same scripts as the others,** such as `build`, `lint:types` and `test`, its own `tsconfig.json`, its `tests/` and its `README.md` (MR-7).
5. **Check** it from the root, with its dependencies:

   ```sh
   pnpm exec turbo run build lint:types test --filter=@acme/web...
   ```

## References

| File                                    | Read it to                                                  |
| --------------------------------------- | ----------------------------------------------------------- |
| [turborepo.md](references/turborepo.md) | Configure `turbo.json`, add a task, or fix a cached result. |
