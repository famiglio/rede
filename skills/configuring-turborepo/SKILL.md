---
name: configuring-turborepo
description: Run and cache the tasks of a monorepo with Turborepo - turbo.json task graphs with ^build, accurate outputs, no cache for tasks that change files, root tasks, and filters. Use when creating or changing turbo.json, adding a task, or when a cached result is wrong or nothing is cached.
license: MIT
compatibility: Requires turbo 2. Tested with 2.11.
metadata:
  author: famiglio
  category: tooling
---

# Configuring Turborepo

Run the scripts of every package in the right order, and skip work whose inputs did not change.

## Prerequisites

- The repository is a workspace with several packages, such as a pnpm workspace.
- The packages use the same script names: `build`, `test`, `lint:types`.

## Procedure

1. **Install** at the root: `pnpm add -D -w turbo`.

2. **Describe the tasks** in `turbo.json` at the root:

   ```json
   {
     "$schema": "https://turborepo.dev/schema.json",
     "ui": "stream",
     "tasks": {
       "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
       "lint:types": { "dependsOn": ["^build"] },
       "test": { "dependsOn": ["^build"], "outputs": [] },
       "test:coverage": { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
       "lint:fix": { "cache": false },
       "//#lint:spelling": {}
     }
   }
   ```

   - `^build` builds the packages a package depends on first.
   - `outputs` lists the files a task writes, so a cached run restores them. Use `[]` for a task that writes nothing.
   - `"cache": false` for every task that changes source files, such as `lint:fix` and `format:fix`.
   - `//#<script>` is a script of the root `package.json`, such as a spelling check of the whole repository.
   - `"ui": "stream"` keeps the logs readable in CI and in an agent's output.

3. **Keep generated folders in `.gitignore`**, at least `node_modules`, `.turbo`, and the `outputs`. Turborepo hashes the files that Git does not ignore, so these folders would change the hash at every run.

4. **Run tasks through turbo:**

   ```bash
   pnpm exec turbo run build
   pnpm exec turbo run build --filter=@acme/web...
   ```

   `--filter=<package>...` runs the task for that package and everything it depends on.

5. **Never fix a wrong result with `--force`.** If `--force` changes the result, a task misses an `inputs` or `outputs` entry: fix `turbo.json`.

## Verification

```bash
pnpm exec turbo run build --dry-run=json > /dev/null
pnpm exec turbo run build
pnpm exec turbo run build
```

The dry run finds no cycle and no missing script, and the second build reports every task as cached.
