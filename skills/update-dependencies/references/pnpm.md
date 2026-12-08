# Managing Dependencies with pnpm

Read this to add, remove, or organize Node.js dependencies with pnpm.

Install packages fast, and keep the versions of a project, or of every package of a monorepo, consistent.

## Before you start

- `package.json` pins pnpm in `packageManager`, such as `"packageManager": "pnpm@12.26.0"`. Use that version. Node.js 25 and later do not ship corepack, so install it: `npm install --global pnpm@12.26.0`.
- Read `pnpm-workspace.yaml` if it exists. It holds the settings, the workspace packages, and the catalog.

## Steps

1. **Add a dependency to the package that uses it** (DP-4), never to the root of a monorepo unless only the root uses it:

   ```bash
   pnpm --filter @acme/web add -D vitest
   ```

2. **Keep shared versions in the catalog** of `pnpm-workspace.yaml`, and reference them with `catalog:`. A single-package project can use a catalog too:

   ```yaml
   catalog:
     typescript: ^5.9.0
   ```

   ```json
   "devDependencies": { "typescript": "catalog:" }
   ```

   Reference other packages of the workspace with `workspace:*`.

3. **Use `peerDependencies` for packages that the host provides** (DP-5), such as `eslint` for an ESLint plugin or `react` for a UI library.

4. **Approve build scripts one by one** (DP-3). pnpm does not run the install scripts of dependencies unless they are listed in `allowBuilds`:

   ```yaml
   allowBuilds:
     lefthook: true
   ```

   Check what a package's script does before you add it. Never approve an unknown package just because the install failed.

5. **Hoist only what tools must find.** pnpm does not expose the dependencies of your dependencies. For example, Prettier plugins need `publicHoistPattern` (see the spellbook Prettier skill).

6. **Commit `pnpm-lock.yaml` with every change to a `package.json`** (DP-2), and install with `--frozen-lockfile` in CI.

7. **Publish with `pnpm publish`**, never `npm publish`: pnpm replaces `catalog:` and `workspace:` with real versions.

## Verification

```bash
pnpm install --frozen-lockfile
```

It finishes without errors, and without changing `pnpm-lock.yaml`.
